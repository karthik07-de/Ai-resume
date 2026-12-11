import json
import base64
import os
import tempfile
import unittest
from io import BytesIO
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient
from docx import Document

from backend import main


class ResumeApiTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.database_path_patch = patch.object(
            main, "DATABASE_PATH", Path(self.temporary_directory.name) / "test.sqlite3"
        )
        self.database_path_patch.start()
        self.api_key_patch = patch.dict(os.environ, {"GEMINI_API_KEY": ""})
        self.api_key_patch.start()
        main.initialize_database()
        self.client = TestClient(main.app)
        self.client.__enter__()
        response = self.client.post(
            "/api/auth/register",
            json={"name": "Primary User", "email": "primary@example.com", "password": "securepass1"},
        )
        self.assertEqual(response.status_code, 201)
        self.user = response.json()["user"]
        self.headers = {"Authorization": f"Bearer {response.json()['token']}"}

    def tearDown(self) -> None:
        self.client.__exit__(None, None, None)
        self.api_key_patch.stop()
        self.database_path_patch.stop()
        self.temporary_directory.cleanup()

    def seed_resume(self, user_id: str | None = None) -> str:
        owner_id = user_id or self.user["id"]
        report = main.AnalysisReport(
            id="resume-test-1",
            fileName="resume.docx",
            analyzedAt="2026-12-01T10:00:00+00:00",
            targetRole="Backend Developer",
            fileSizeKb=2,
            score=76,
            breakdown=[],
            extracted=main.ExtractedResumeContent(
                name="Example Candidate",
                email="candidate@example.com",
                phone="",
                location="",
                education=[],
                skills=[
                    main.ResumeSkill(name="Python", category="language", required=True),
                    main.ResumeSkill(name="PostgreSQL", category="database", required=True),
                ],
                projects=[],
                experience=[],
                certifications=[],
            ),
            matchedSkills=["Python", "PostgreSQL"],
            missingSkills=[],
            strengths=[],
            improvements=[],
            atsChecklist=[],
            recommendations=[],
        )
        with main.database_connection() as connection:
            connection.execute(
                """
                INSERT INTO resumes
                    (id, user_id, file_name, analyzed_at, score, target_role, file_size_kb, report_json)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    report.id,
                    owner_id,
                    report.file_name,
                    report.analyzed_at,
                    report.score,
                    report.target_role,
                    report.file_size_kb,
                    report.model_dump_json(by_alias=True),
                ),
            )
        return report.id

    def test_health(self) -> None:
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_frontend_serves_spa_routes_when_enabled(self) -> None:
        frontend_directory = Path(self.temporary_directory.name) / "dist"
        frontend_directory.mkdir()
        (frontend_directory / "index.html").write_text("<main>ResumeAI</main>", encoding="utf-8")

        with (
            patch.object(main, "FRONTEND_DIST_DIR", frontend_directory),
            patch.dict(os.environ, {"SERVE_FRONTEND": "true"}),
        ):
            response = self.client.get("/job-matcher")

        self.assertEqual(response.status_code, 200)
        self.assertIn("ResumeAI", response.text)

    def test_cors_allows_vite_fallback_port(self) -> None:
        response = self.client.options(
            "/api/auth/register",
            headers={
                "Origin": "http://localhost:5174",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["access-control-allow-origin"],
            "http://localhost:5174",
        )

    def test_registration_login_and_profile_use_the_account_details(self) -> None:
        registered = self.client.post(
            "/api/auth/register",
            json={"name": "  Sam   Student ", "email": "Sam@Example.com", "password": "longpass1"},
        )
        self.assertEqual(registered.status_code, 201)
        self.assertEqual(registered.json()["user"]["name"], "Sam Student")
        self.assertEqual(registered.json()["user"]["email"], "sam@example.com")
        with main.database_connection() as connection:
            password_hash = connection.execute(
                "SELECT password_hash FROM users WHERE email = ?",
                ("sam@example.com",),
            ).fetchone()["password_hash"]
        self.assertNotEqual(password_hash, "longpass1")
        self.assertTrue(main.verify_password("longpass1", password_hash))

        logged_in = self.client.post(
            "/api/auth/login",
            json={"email": "SAM@example.com", "password": "longpass1"},
        )
        self.assertEqual(logged_in.status_code, 200)
        self.assertEqual(logged_in.json()["user"], registered.json()["user"])
        profile = self.client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {logged_in.json()['token']}"},
        )
        self.assertEqual(profile.json(), registered.json()["user"])

        rejected = self.client.post(
            "/api/auth/login",
            json={"email": "sam@example.com", "password": "wrongpass1"},
        )
        self.assertEqual(rejected.status_code, 401)

    def test_profile_update_logout_and_account_deletion_are_real(self) -> None:
        updated = self.client.patch(
            "/api/auth/profile",
            json={"name": "Primary User Updated", "email": "updated@example.com"},
            headers=self.headers,
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.json()["name"], "Primary User Updated")
        self.assertEqual(updated.json()["email"], "updated@example.com")

        self.seed_resume()
        deleted = self.client.delete("/api/auth/account", headers=self.headers)
        self.assertEqual(deleted.status_code, 204)
        self.assertEqual(self.client.get("/api/auth/me", headers=self.headers).status_code, 401)
        with main.database_connection() as connection:
            self.assertEqual(connection.execute("SELECT COUNT(*) FROM users").fetchone()[0], 0)
            self.assertEqual(connection.execute("SELECT COUNT(*) FROM resumes").fetchone()[0], 0)

    def test_logout_revokes_the_session_and_duplicate_email_is_rejected(self) -> None:
        duplicate = self.client.post(
            "/api/auth/register",
            json={"name": "Duplicate User", "email": "PRIMARY@example.com", "password": "securepass1"},
        )
        self.assertEqual(duplicate.status_code, 409)

        logged_out = self.client.post("/api/auth/logout", headers=self.headers)
        self.assertEqual(logged_out.status_code, 204)
        self.assertEqual(self.client.get("/api/auth/me", headers=self.headers).status_code, 401)

    def test_resume_api_requires_auth_and_isolates_account_data(self) -> None:
        self.seed_resume()
        another = self.client.post(
            "/api/auth/register",
            json={"name": "Other Person", "email": "other@example.com", "password": "otherpass1"},
        ).json()
        other_headers = {"Authorization": f"Bearer {another['token']}"}

        self.assertEqual(self.client.get("/api/resumes").status_code, 401)
        self.assertEqual(self.client.get("/api/resumes", headers=other_headers).json(), [])
        self.assertEqual(
            self.client.get("/api/resumes/resume-test-1", headers=other_headers).status_code,
            404,
        )
        self.assertEqual(
            self.client.post(
                "/api/jobs/match",
                json={
                    "resumeId": "resume-test-1",
                    "jobTitle": "Backend Developer",
                    "jobDescription": "Build robust Python APIs and deploy reliable backend services for customers at scale with automated tests.",
                },
                headers=other_headers,
            ).status_code,
            404,
        )
        self.assertEqual(
            self.client.post(
                "/api/interviews/generate",
                json={
                    "role": "Backend Developer",
                    "difficulty": "Beginner",
                    "category": "Technical",
                    "questionCount": 1,
                },
            ).status_code,
            401,
        )

    def test_resume_list_detail_matching_and_delete(self) -> None:
        resume_id = self.seed_resume()

        listed = self.client.get("/api/resumes", headers=self.headers)
        self.assertEqual(listed.status_code, 200)
        self.assertEqual(listed.json()[0]["id"], resume_id)
        self.assertEqual(listed.json()[0]["fileName"], "resume.docx")

        detail = self.client.get(f"/api/resumes/{resume_id}", headers=self.headers)
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.json()["extracted"]["skills"][0]["name"], "Python")

        matched = self.client.post(
            "/api/jobs/match",
            json={
                "resumeId": resume_id,
                "jobTitle": "Backend Developer",
                "company": "Example",
                "jobDescription": (
                    "Build Python services with PostgreSQL, Docker, monitoring, "
                    "and reliable API deployment experience."
                ),
            },
            headers=self.headers,
        )
        self.assertEqual(matched.status_code, 200)
        self.assertEqual(matched.json()["matchedSkills"], ["Python", "PostgreSQL"])
        self.assertIn("Docker", matched.json()["missingSkills"])

        deleted = self.client.delete(f"/api/resumes/{resume_id}", headers=self.headers)
        self.assertEqual(deleted.status_code, 204)
        self.assertEqual(self.client.get(f"/api/resumes/{resume_id}", headers=self.headers).status_code, 404)

    def test_resume_upload_rejects_unsupported_file_before_ai_call(self) -> None:
        response = self.client.post(
            "/api/resumes/analyze",
            data={"targetRole": "Backend Developer"},
            files={"file": ("resume.txt", b"not a resume", "text/plain")},
            headers=self.headers,
        )

        self.assertEqual(response.status_code, 415)
        self.assertIn("PDF, DOCX, JPG, JPEG, or PNG", response.json()["detail"])

    def test_resume_upload_enforces_ten_megabyte_limit(self) -> None:
        response = self.client.post(
            "/api/resumes/analyze",
            data={"targetRole": "Backend Developer"},
            files={"file": ("resume.docx", b"x" * (10 * 1024 * 1024 + 1), "application/octet-stream")},
            headers=self.headers,
        )

        self.assertEqual(response.status_code, 413)

    def test_analysis_reports_missing_gemini_configuration(self) -> None:
        document = Document()
        document.add_paragraph(
            "Backend engineer with Python, PostgreSQL, Docker, and API development experience."
        )
        content = BytesIO()
        document.save(content)
        response = self.client.post(
            "/api/resumes/analyze",
            data={"targetRole": "Backend Developer"},
            files={
                "file": (
                    "resume.docx",
                    content.getvalue(),
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                )
            },
            headers=self.headers,
        )

        self.assertEqual(response.status_code, 503)
        self.assertIn("GEMINI_API_KEY", response.json()["detail"])

    def test_analysis_parses_docx_and_persists_gemini_report(self) -> None:
        document = Document()
        document.add_paragraph(
            "Backend engineer with Python, PostgreSQL, Docker, and API development experience."
        )
        content = BytesIO()
        document.save(content)
        generated = {
            "score": 72,
            "breakdown": [],
            "extracted": {
                "name": "Example Candidate",
                "email": "candidate@example.com",
                "phone": "",
                "location": "",
                "education": [],
                "skills": [{"name": "Python", "category": "language", "required": True}],
                "projects": [],
                "experience": [],
                "certifications": [],
            },
            "matchedSkills": ["Python"],
            "missingSkills": [],
            "strengths": [],
            "improvements": [],
            "atsChecklist": [],
            "recommendations": [],
        }

        with patch.object(main, "generate_with_gemini", return_value=json.dumps(generated)):
            response = self.client.post(
                "/api/resumes/analyze",
                data={"targetRole": "Backend Developer"},
                files={
                    "file": (
                        "resume.docx",
                        content.getvalue(),
                        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                    )
                },
                headers=self.headers,
            )

        self.assertEqual(response.status_code, 200)
        report = response.json()
        self.assertEqual(report["fileName"], "resume.docx")
        self.assertEqual(report["score"], 72)
        self.assertEqual(self.client.get("/api/resumes", headers=self.headers).json()[0]["id"], report["id"])
        self.assertEqual(
            self.client.get(f"/api/resumes/{report['id']}", headers=self.headers).json()["extracted"]["name"],
            "Example Candidate",
        )

    def test_analysis_extracts_resume_text_from_png_before_generating_report(self) -> None:
        generated = {
            "score": 72,
            "breakdown": [],
            "extracted": {
                "name": "Example Candidate",
                "email": "candidate@example.com",
                "phone": "",
                "location": "",
                "education": [],
                "skills": [{"name": "Python", "category": "language", "required": True}],
                "projects": [],
                "experience": [],
                "certifications": [],
            },
            "matchedSkills": ["Python"],
            "missingSkills": [],
            "strengths": [],
            "improvements": [],
            "atsChecklist": [],
            "recommendations": [],
        }
        image_content = base64.b64decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/"
            "lN8AAAAASUVORK5CYII="
        )
        extracted_text = "Example Candidate, Python developer with backend API experience."

        with patch.object(
            main,
            "generate_with_gemini",
            side_effect=[extracted_text, json.dumps(generated)],
        ) as generate:
            response = self.client.post(
                "/api/resumes/analyze",
                data={"targetRole": "Backend Developer"},
                files={"file": ("resume.png", image_content, "image/png")},
                headers=self.headers,
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["fileName"], "resume.png")
        self.assertEqual(generate.call_count, 2)
        self.assertEqual(generate.call_args_list[0].kwargs["image"], ("image/png", image_content))
        self.assertIn(extracted_text, generate.call_args_list[1].args[0])

    def test_interview_questions_use_frontend_response_shape(self) -> None:
        generated = json.dumps(
            [
                {
                    "category": "Technical",
                    "difficulty": "Intermediate",
                    "question": "How do you design a rate limiter?",
                    "hint": "Consider shared state.",
                    "sampleAnswer": "Use a token bucket with shared storage.",
                },
                {
                    "category": "Technical",
                    "difficulty": "Intermediate",
                    "question": "How do you make an API idempotent?",
                    "hint": "Think about retries.",
                    "sampleAnswer": "Use an idempotency key and persist its result.",
                },
            ]
        )

        with patch.object(main, "generate_with_gemini", return_value=generated):
            response = self.client.post(
                "/api/interviews/generate",
                json={
                    "role": "Backend Developer",
                    "difficulty": "Intermediate",
                    "category": "Technical",
                    "questionCount": 2,
                },
                headers=self.headers,
            )

        self.assertEqual(response.status_code, 200)
        questions = response.json()
        self.assertEqual(len(questions), 2)
        self.assertTrue(questions[0]["id"])
        self.assertEqual(questions[0]["sampleAnswer"], "Use a token bucket with shared storage.")


if __name__ == "__main__":
    unittest.main()
