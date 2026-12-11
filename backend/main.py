from __future__ import annotations

import json
import base64
import hashlib
import hmac
import os
import re
import secrets
import sqlite3
import urllib.error
import urllib.request
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from io import BytesIO
from pathlib import Path
from typing import Iterator, Literal
from uuid import uuid4
from zipfile import BadZipFile

from docx import Document
from docx.opc.exceptions import PackageNotFoundError
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator
from pypdf import PdfReader
from pypdf.errors import PdfReadError


BACKEND_DIR = Path(__file__).resolve().parent
FRONTEND_DIST_DIR = BACKEND_DIR.parent / "dist"
load_dotenv(BACKEND_DIR / ".env")

MAX_RESUME_SIZE = 10 * 1024 * 1024
MAX_JOB_DESCRIPTION_LENGTH = 5000
PASSWORD_HASH_ITERATIONS = 600_000
SESSION_LIFETIME = timedelta(days=30)
DATABASE_PATH = Path(os.getenv("DATABASE_PATH", str(BACKEND_DIR / "resumeai.sqlite3")))
if not DATABASE_PATH.is_absolute():
    DATABASE_PATH = (Path.cwd() / DATABASE_PATH).resolve()


def to_camel(value: str) -> str:
    first, *rest = value.split("_")
    return first + "".join(part.capitalize() for part in rest)


class ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class AccountInput(ApiModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=8, max_length=256)

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: str) -> str:
        normalized = " ".join(value.split())
        if len(normalized) < 2:
            raise ValueError("Enter your full name.")
        return normalized

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        normalized = value.strip().casefold()
        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", normalized):
            raise ValueError("Enter a valid email address.")
        return normalized

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if not re.search(r"[A-Za-z]", value) or not re.search(r"\d", value):
            raise ValueError("Password must contain a letter and a number.")
        return value


class LoginInput(ApiModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=256)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return AccountInput.normalize_email(value)


class UserProfile(ApiModel):
    id: str
    name: str
    email: str
    created_at: str


class ProfileUpdate(ApiModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=3, max_length=254)

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: str) -> str:
        normalized = " ".join(value.split())
        if len(normalized) < 2:
            raise ValueError("Enter your full name.")
        return normalized

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return AccountInput.normalize_email(value)


class AuthResponse(ApiModel):
    user: UserProfile
    token: str


class ScoreBreakdownItem(ApiModel):
    label: str
    score: int = Field(ge=0, le=100)
    detail: str


class EducationEntry(ApiModel):
    degree: str
    institution: str
    period: str
    score: str | None = None


class ResumeSkill(ApiModel):
    name: str
    category: Literal["language", "framework", "database", "tool", "concept", "cloud"]
    required: bool


class ProjectEntry(ApiModel):
    name: str
    tech: str
    bullets: list[str]
    improved_description: str | None = None


class ExperienceEntry(ApiModel):
    role: str
    organization: str
    period: str
    bullets: list[str]


class ExtractedResumeContent(ApiModel):
    name: str
    email: str
    phone: str
    location: str
    linkedin: str | None = None
    github: str | None = None
    education: list[EducationEntry]
    skills: list[ResumeSkill]
    projects: list[ProjectEntry]
    experience: list[ExperienceEntry]
    certifications: list[str]


class SkillGap(ApiModel):
    name: str
    demand: Literal["high", "medium", "low"]


class AtsChecklistItem(ApiModel):
    label: str
    passed: bool
    detail: str


class Recommendation(ApiModel):
    title: str
    priority: Literal["high", "medium", "low"]
    detail: str


class AnalysisReport(ApiModel):
    id: str
    file_name: str
    analyzed_at: str
    target_role: str
    file_size_kb: int
    score: int = Field(ge=0, le=100)
    breakdown: list[ScoreBreakdownItem]
    extracted: ExtractedResumeContent
    matched_skills: list[str]
    missing_skills: list[SkillGap]
    strengths: list[str]
    improvements: list[str]
    ats_checklist: list[AtsChecklistItem]
    recommendations: list[Recommendation]


class JobMatchRequest(ApiModel):
    resume_id: str
    job_title: str = Field(min_length=2, max_length=120)
    company: str | None = Field(default=None, max_length=120)
    job_description: str = Field(min_length=80, max_length=MAX_JOB_DESCRIPTION_LENGTH)


class InterviewRequest(ApiModel):
    role: str = Field(min_length=2, max_length=120)
    difficulty: Literal["Beginner", "Intermediate", "Advanced"]
    category: Literal["Technical", "HR", "Project-Based", "Scenario-Based"]
    question_count: int = Field(ge=1, le=20)


class InterviewQuestion(ApiModel):
    id: str
    category: Literal["Technical", "HR", "Project-Based", "Scenario-Based"]
    difficulty: Literal["Beginner", "Intermediate", "Advanced"]
    question: str
    hint: str
    sample_answer: str


SKILL_CATALOG: dict[str, str] = {
    "Python": "language", "Java": "language", "JavaScript": "language",
    "TypeScript": "language", "C++": "language", "C#": "language", "Go": "language",
    "React": "framework", "Angular": "framework", "Vue": "framework",
    "Django": "framework", "FastAPI": "framework", "Flask": "framework",
    "Node.js": "framework", "Spring": "framework", "REST APIs": "concept",
    "GraphQL": "concept", "Microservices": "concept", "System Design": "concept",
    "Data Structures": "concept", "Algorithms": "concept", "Unit Testing": "concept",
    "PostgreSQL": "database", "MySQL": "database", "MongoDB": "database",
    "Redis": "database", "SQL": "database", "Docker": "tool", "Kubernetes": "tool",
    "Git": "tool", "Linux": "tool", "CI/CD": "tool", "AWS": "cloud", "Azure": "cloud",
    "Google Cloud": "cloud", "Machine Learning": "concept", "TensorFlow": "framework",
    "PyTorch": "framework", "Pandas": "tool", "Excel": "tool", "Statistics": "concept",
}


@contextmanager
def database_connection() -> Iterator[sqlite3.Connection]:
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DATABASE_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    try:
        with connection:
            yield connection
    finally:
        connection.close()


def initialize_database() -> None:
    with database_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at TEXT NOT NULL
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS resumes (
                id TEXT PRIMARY KEY,
                user_id TEXT REFERENCES users(id),
                file_name TEXT NOT NULL,
                analyzed_at TEXT NOT NULL,
                score INTEGER NOT NULL,
                target_role TEXT NOT NULL,
                file_size_kb INTEGER NOT NULL,
                report_json TEXT NOT NULL
            )
            """
        )
        resume_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(resumes)")
        }
        if "user_id" not in resume_columns:
            connection.execute("ALTER TABLE resumes ADD COLUMN user_id TEXT REFERENCES users(id)")


def hash_password(password: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    derived = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, PASSWORD_HASH_ITERATIONS
    )
    return f"{salt.hex()}:{derived.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt_hex, expected_hex = stored_hash.split(":", 1)
        actual = hash_password(password, bytes.fromhex(salt_hex)).split(":", 1)[1]
    except (ValueError, TypeError):
        return False
    return hmac.compare_digest(actual, expected_hex)


def issue_session(connection: sqlite3.Connection, user_id: str) -> str:
    token = secrets.token_urlsafe(32)
    expires_at = (datetime.now(timezone.utc) + SESSION_LIFETIME).isoformat()
    token_hash = hashlib.sha256(token.encode("ascii")).hexdigest()
    connection.execute(
        "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
        (token_hash, user_id, expires_at),
    )
    return token


def user_profile(row: sqlite3.Row) -> UserProfile:
    return UserProfile(
        id=row["id"],
        name=row["name"],
        email=row["email"],
        createdAt=row["created_at"],
    )


def get_current_user(authorization: str | None = Header(default=None)) -> UserProfile:
    scheme, separator, token = (authorization or "").partition(" ")
    if not separator or scheme.casefold() != "bearer" or not token.strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sign in to continue.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token_hash = hashlib.sha256(token.strip().encode("ascii", errors="ignore")).hexdigest()
    now = datetime.now(timezone.utc).isoformat()
    with database_connection() as connection:
        row = connection.execute(
            """
            SELECT users.id, users.name, users.email, users.created_at
            FROM sessions JOIN users ON users.id = sessions.user_id
            WHERE sessions.token_hash = ? AND sessions.expires_at > ?
            """,
            (token_hash, now),
        ).fetchone()
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your session has expired. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user_profile(row)


def generate_with_gemini(prompt: str, image: tuple[str, bytes] | None = None) -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Gemini is not configured. Set GEMINI_API_KEY in backend/.env.",
        )

    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    parts: list[dict[str, object]] = [{"text": prompt}]
    if image is not None:
        mime_type, image_content = image
        parts.append(
            {
                "inline_data": {
                    "mime_type": mime_type,
                    "data": base64.b64encode(image_content).decode("ascii"),
                }
            }
        )
    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {
            "responseMimeType": "text/plain" if image is not None else "application/json",
            "temperature": 0.2,
        },
    }
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            result = json.loads(response.read())
    except urllib.error.HTTPError as error:
        error.read()
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini could not complete the request. Check the server key, model, and quota.",
        ) from error
    except (urllib.error.URLError, TimeoutError) as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not reach Gemini. Please try again.",
        ) from error
    except (json.JSONDecodeError, UnicodeDecodeError, KeyError, IndexError, TypeError) as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini returned an invalid response.",
        ) from error

    try:
        return result["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError, TypeError) as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini returned no generated content.",
        ) from error


def extract_resume_text(filename: str, content: bytes) -> str:
    suffix = Path(filename).suffix.lower()
    try:
        if suffix == ".pdf":
            reader = PdfReader(BytesIO(content))
            if reader.is_encrypted:
                raise HTTPException(status_code=422, detail="Password-protected PDFs are not supported.")
            text = "\n".join(page.extract_text() or "" for page in reader.pages)
        else:
            document = Document(BytesIO(content))
            paragraphs = [paragraph.text for paragraph in document.paragraphs]
            paragraphs.extend(
                cell.text
                for table in document.tables
                for row in table.rows
                for cell in row.cells
            )
            text = "\n".join(paragraphs)
    except HTTPException:
        raise
    except (PdfReadError, BadZipFile, PackageNotFoundError, OSError, ValueError) as error:
        raise HTTPException(status_code=422, detail="The uploaded document could not be parsed.") from error

    text = text.strip()
    if len(text) < 40:
        # Try OCR for scanned PDFs using Gemini Vision
        if suffix == ".pdf":
            try:
                # Convert first page to image using PyPDF and extract with OCR
                from pypdf import PdfReader as PDFImageReader
                import io
                
                # For scanned PDFs, try to extract as image and use OCR
                # Note: This is a fallback - users should ideally upload as image
                raise HTTPException(
                    status_code=422,
                    detail="This appears to be a scanned PDF. Please convert it to JPG or PNG format for OCR analysis.",
                )
            except Exception:
                raise HTTPException(
                    status_code=422,
                    detail="This appears to be a scanned PDF. Please convert it to JPG or PNG format for OCR analysis.",
                )
        raise HTTPException(
            status_code=422,
            detail="No readable resume text was found. Scanned PDFs need OCR before analysis.",
        )
    return text[:40_000]


def extract_image_resume_text(filename: str, content: bytes) -> str:
    suffix = Path(filename).suffix.lower()
    if suffix == ".png":
        mime_type = "image/png"
        is_valid_image = content.startswith(b"\x89PNG\r\n\x1a\n")
    else:
        mime_type = "image/jpeg"
        is_valid_image = content.startswith(b"\xff\xd8\xff")

    if not is_valid_image:
        raise HTTPException(status_code=422, detail="The uploaded image is not a valid JPG or PNG file.")

    text = generate_with_gemini(
        "Extract the resume text from this image as faithfully as possible. Preserve headings, "
        "dates, contact details, skills, and bullet points. Do not infer missing or unreadable "
        "text; mark it as [unreadable]. Return only the extracted text.",
        image=(mime_type, content),
    ).strip()
    if len(text) < 40:
        raise HTTPException(
            status_code=422,
            detail="No readable resume text was found in the image. Upload a clearer image and try again.",
        )
    return text[:40_000]


def report_prompt(text: str, target_role: str, job_description: str) -> str:
    return f"""Evaluate the resume for the target role. Return one JSON object only, matching this exact shape:
{{
  "score": 0,
  "breakdown": [{{"label":"Content Quality & Impact","score":0,"detail":""}},{{"label":"Technical Skills Alignment","score":0,"detail":""}},{{"label":"ATS Parse Rate & Format","score":0,"detail":""}},{{"label":"Experience & Projects Depth","score":0,"detail":""}}],
  "extracted": {{
    "name":"","email":"","phone":"","location":"","linkedin":null,"github":null,
    "education":[{{"degree":"","institution":"","period":"","score":null}}],
    "skills":[{{"name":"","category":"language","required":false}}],
    "projects":[{{"name":"","tech":"","bullets":[],"improvedDescription":null}}],
    "experience":[{{"role":"","organization":"","period":"","bullets":[]}}],
    "certifications":[]
  }},
  "matchedSkills": [],
  "missingSkills": [{{"name":"","demand":"medium"}}],
  "strengths": [],
  "improvements": [],
  "atsChecklist": [{{"label":"","passed":false,"detail":""}}],
  "recommendations": [{{"title":"","priority":"medium","detail":""}}]
}}

Use only evidence explicitly present in the resume. Never invent employers, metrics, qualifications, contact details, or skills. Use empty strings/lists/null for unknown information. Skill categories must be language, framework, database, tool, concept, or cloud. Demand/priority must be high, medium, or low. Scores are indicative (0-100), not hiring predictions or official ATS scores. Keep recommendations practical, truthful, and specific. Include up to 20 skills, 8 projects, 8 experience entries, 8 improvements, and 6 recommendations.

Target role: {target_role}
Job description (optional): {job_description or "Not provided"}
Resume text:
{text}
"""


app = FastAPI(title="ResumeAI API", version="1.0.0")
origins = [
    item.strip()
    for item in os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if item.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=os.getenv(
        "CORS_ORIGIN_REGEX", r"https?://(localhost|127\.0\.0\.1)(:\d+)?"
    ),
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.on_event("startup")
def startup() -> None:
    initialize_database()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/auth/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register_account(request: AccountInput) -> AuthResponse:
    user_id = str(uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    with database_connection() as connection:
        try:
            connection.execute(
                """
                INSERT INTO users (id, name, email, password_hash, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (user_id, request.name, request.email, hash_password(request.password), created_at),
            )
        except sqlite3.IntegrityError as error:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists.",
            ) from error
        token = issue_session(connection, user_id)
    return AuthResponse(
        user=UserProfile(id=user_id, name=request.name, email=request.email, createdAt=created_at),
        token=token,
    )


@app.post("/api/auth/login", response_model=AuthResponse)
def login_account(request: LoginInput) -> AuthResponse:
    with database_connection() as connection:
        row = connection.execute(
            "SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?",
            (request.email,),
        ).fetchone()
        if row is None or not verify_password(request.password, row["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email or password is incorrect.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        token = issue_session(connection, row["id"])
        profile = user_profile(row)
    return AuthResponse(user=profile, token=token)


@app.get("/api/auth/me", response_model=UserProfile)
def get_account_profile(user: UserProfile = Depends(get_current_user)) -> UserProfile:
    return user


@app.patch("/api/auth/profile", response_model=UserProfile)
def update_account_profile(
    request: ProfileUpdate,
    user: UserProfile = Depends(get_current_user),
) -> UserProfile:
    with database_connection() as connection:
        try:
            connection.execute(
                "UPDATE users SET name = ?, email = ? WHERE id = ?",
                (request.name, request.email, user.id),
            )
        except sqlite3.IntegrityError as error:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists.",
            ) from error
        row = connection.execute(
            "SELECT id, name, email, created_at FROM users WHERE id = ?", (user.id,)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Account not found.")
    return user_profile(row)


@app.post("/api/auth/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout_account(
    authorization: str | None = Header(default=None),
    user: UserProfile = Depends(get_current_user),
) -> None:
    _, _, token = (authorization or "").partition(" ")
    token_hash = hashlib.sha256(token.strip().encode("ascii", errors="ignore")).hexdigest()
    with database_connection() as connection:
        connection.execute(
            "DELETE FROM sessions WHERE token_hash = ? AND user_id = ?",
            (token_hash, user.id),
        )


@app.delete("/api/auth/account", status_code=status.HTTP_204_NO_CONTENT)
def delete_account(user: UserProfile = Depends(get_current_user)) -> None:
    with database_connection() as connection:
        connection.execute("DELETE FROM resumes WHERE user_id = ?", (user.id,))
        connection.execute("DELETE FROM sessions WHERE user_id = ?", (user.id,))
        connection.execute("DELETE FROM users WHERE id = ?", (user.id,))


@app.post("/api/resumes/analyze", response_model=AnalysisReport)
async def analyze_resume(
    file: UploadFile = File(...),
    target_role: str = Form(..., alias="targetRole", min_length=2, max_length=120),
    job_description: str = Form(default="", alias="jobDescription", max_length=MAX_JOB_DESCRIPTION_LENGTH),
    user: UserProfile = Depends(get_current_user),
) -> AnalysisReport:
    filename = Path(file.filename or "").name
    suffix = Path(filename).suffix.lower()
    if suffix not in {".pdf", ".docx", ".jpg", ".jpeg", ".png"}:
        raise HTTPException(status_code=415, detail="Upload a PDF, DOCX, JPG, JPEG, or PNG resume.")

    content = await file.read(MAX_RESUME_SIZE + 1)
    if not content:
        raise HTTPException(status_code=422, detail="The selected file is empty.")
    if len(content) > MAX_RESUME_SIZE:
        raise HTTPException(status_code=413, detail="Resume files must be 10 MB or smaller.")

    if suffix in {".jpg", ".jpeg", ".png"}:
        text = extract_image_resume_text(filename, content)
    else:
        text = extract_resume_text(filename, content)
    generated = generate_with_gemini(report_prompt(text, target_role, job_description))
    try:
        result = json.loads(generated)
        report_data = {
            **result,
            "id": str(uuid4()),
            "fileName": filename,
            "analyzedAt": datetime.now(timezone.utc).isoformat(),
            "targetRole": target_role,
            "fileSizeKb": max(1, round(len(content) / 1024)),
        }
        report = AnalysisReport.model_validate(report_data)
    except (json.JSONDecodeError, TypeError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini returned analysis data in an unexpected format. Please retry.",
        ) from error

    with database_connection() as connection:
        connection.execute(
            """
            INSERT INTO resumes (id, user_id, file_name, analyzed_at, score, target_role, file_size_kb, report_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                report.id,
                user.id,
                report.file_name,
                report.analyzed_at,
                report.score,
                report.target_role,
                report.file_size_kb,
                report.model_dump_json(by_alias=True),
            ),
        )
    return report


@app.get("/api/resumes")
def list_resumes(user: UserProfile = Depends(get_current_user)) -> list[dict[str, object]]:
    with database_connection() as connection:
        rows = connection.execute(
            """
            SELECT id, file_name, analyzed_at, score, target_role, file_size_kb
            FROM resumes WHERE user_id = ? ORDER BY analyzed_at DESC
            """,
            (user.id,),
        ).fetchall()
    return [
        {
            "id": row["id"],
            "fileName": row["file_name"],
            "analyzedAt": row["analyzed_at"],
            "score": row["score"],
            "targetRole": row["target_role"],
            "status": "completed",
            "fileSizeKb": row["file_size_kb"],
        }
        for row in rows
    ]


@app.get("/api/resumes/{resume_id}", response_model=AnalysisReport)
def get_resume(resume_id: str, user: UserProfile = Depends(get_current_user)) -> AnalysisReport:
    with database_connection() as connection:
        row = connection.execute(
            "SELECT report_json FROM resumes WHERE id = ? AND user_id = ?", (resume_id, user.id)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Resume analysis not found.")
    return AnalysisReport.model_validate_json(row["report_json"])


@app.delete("/api/resumes/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(resume_id: str, user: UserProfile = Depends(get_current_user)) -> None:
    with database_connection() as connection:
        cursor = connection.execute(
            "DELETE FROM resumes WHERE id = ? AND user_id = ?", (resume_id, user.id)
        )
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Resume analysis not found.")


@app.post("/api/jobs/match")
def match_job(
    request: JobMatchRequest,
    user: UserProfile = Depends(get_current_user),
) -> dict[str, object]:
    with database_connection() as connection:
        row = connection.execute(
            "SELECT report_json FROM resumes WHERE id = ? AND user_id = ?",
            (request.resume_id, user.id),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Resume analysis not found.")

    report = AnalysisReport.model_validate_json(row["report_json"])
    resume_text = " ".join(
        [
            report.extracted.name,
            *(skill.name for skill in report.extracted.skills),
            *(project.name + " " + project.tech + " " + " ".join(project.bullets) for project in report.extracted.projects),
            *(entry.role + " " + entry.organization + " " + " ".join(entry.bullets) for entry in report.extracted.experience),
        ]
    ).casefold()
    jd_text = request.job_description.casefold()

    required_skills = [
        skill for skill in SKILL_CATALOG
        if re.search(rf"(?<![a-z0-9]){re.escape(skill.casefold())}(?![a-z0-9])", jd_text)
    ]
    matched = [
        skill for skill in required_skills
        if re.search(rf"(?<![a-z0-9]){re.escape(skill.casefold())}(?![a-z0-9])", resume_text)
    ]
    missing = [skill for skill in required_skills if skill not in matched]
    requirements = [
        {
            "requirement": skill,
            "met": skill in matched,
            "detail": f"{skill} is {'present' if skill in matched else 'not found'} in the extracted resume text.",
        }
        for skill in required_skills
    ]
    total = len(required_skills)
    percentage = round(len(matched) / total * 100) if total else 0
    suggestions = [
        f"Add evidence of {skill} only if you have genuinely used it." for skill in missing[:4]
    ]
    if not suggestions:
        suggestions.append("Tailor your experience bullets to the role using specific, verifiable outcomes.")

    return {
        "id": str(uuid4()),
        "matchPercentage": percentage,
        "matchedSkills": matched,
        "missingSkills": missing,
        "requirements": requirements,
        "keywords": [
            {"keyword": skill, "inResume": skill in matched, "inJobDescription": True}
            for skill in required_skills
        ],
        "suggestions": suggestions,
    }


@app.post("/api/interviews/generate", response_model=list[InterviewQuestion])
def generate_interview(
    request: InterviewRequest,
    user: UserProfile = Depends(get_current_user),
) -> list[InterviewQuestion]:
    prompt = f"""Create exactly {request.question_count} useful mock interview questions for a candidate targeting {request.role}.
Category: {request.category}. Difficulty: {request.difficulty}.
Return JSON only as an array of objects with these fields: category, difficulty, question, hint, sampleAnswer.
Use category "{request.category}" and difficulty "{request.difficulty}" for every item.
Sample answers should be concise examples, not claims about the candidate. Make questions distinct and role-specific."""
    try:
        data = json.loads(generate_with_gemini(prompt))
        if not isinstance(data, list) or len(data) != request.question_count:
            raise ValueError("Unexpected question count.")
        return [
            InterviewQuestion.model_validate(
                {**item, "id": str(uuid4())}
            )
            for item in data
        ]
    except (json.JSONDecodeError, ValueError, TypeError) as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini returned interview questions in an unexpected format. Please retry.",
        ) from error


@app.get("/{path:path}", include_in_schema=False)
def serve_frontend(path: str) -> FileResponse:
    if os.getenv("SERVE_FRONTEND", "").casefold() != "true":
        raise HTTPException(status_code=404, detail="Not found.")
    if path == "api" or path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Not found.")

    dist_dir = FRONTEND_DIST_DIR.resolve()
    index_file = dist_dir / "index.html"
    if not index_file.is_file():
        raise HTTPException(status_code=503, detail="Frontend assets are unavailable.")

    requested_file = (dist_dir / path).resolve() if path else index_file
    try:
        requested_file.relative_to(dist_dir)
    except ValueError as error:
        raise HTTPException(status_code=404, detail="Not found.") from error

    return FileResponse(requested_file if requested_file.is_file() else index_file)
