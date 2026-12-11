# ResumeAI – AI Resume Analyzer & Intelligent Placement Assistant

B.Tech mini project. React + Vite + TypeScript frontend with a FastAPI backend.

## Getting started

```bash
npm install
npm run dev      # start dev server (http://localhost:5173)
npm run build    # type-check + production build
npm run typecheck
```

## Run with accounts

The app uses real email/password accounts stored in the local SQLite database. Start
the API before using sign-up or sign-in:

1. Install backend dependencies from the repository root:

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r backend\requirements.txt
   Copy-Item backend\.env.example backend\.env
   ```

2. Set `GEMINI_API_KEY` in `backend\.env`. The key stays on the server.
3. Start the API from the repository root:

   ```powershell
   uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
   ```

4. The frontend defaults to `http://localhost:8000` for its API. To use a different
   API address, set it in `.env.local`:

   ```dotenv
   VITE_API_BASE_URL=http://localhost:8000
   ```

The local API accepts frontend requests from `localhost` and `127.0.0.1` on
any port, including Vite's fallback port when 5173 is already in use.

5. Start the frontend with `npm run dev`.
6. Choose **Create one** on the login page, enter your name/email/password, then sign
   in with that same email and password. The dashboard displays the name saved to
   that account; resume analyses are kept separate for each account.

Account endpoints are `POST /api/auth/register`, `POST /api/auth/login`,
`GET /api/auth/me`, `PATCH /api/auth/profile`, `POST /api/auth/logout`, and
`DELETE /api/auth/account`. Passwords are stored as salted PBKDF2 hashes; sessions
expire after 30 days. Resume, job-match, and interview API endpoints require the
signed-in account session. Resume uploads accept PDF, DOCX, JPG, and PNG files;
image files are sent to Gemini for text extraction before analysis. There is no
Google sign-in or password-reset flow yet.

Analysis reports are stored in SQLite at `backend/resumeai.sqlite3`; uploaded files
are parsed in memory and are not retained. Extracted resume details are in the
reports, so treat the database as sensitive data. This local-development setup is
not production-ready: use HTTPS and add deployment-grade rate limiting and
operational controls before exposing it publicly.

Run backend API tests with:

```powershell
python -m unittest discover -s backend\tests
```

## Deploy on Render

The root `render.yaml` deploys the Vite frontend and FastAPI API together as one
Docker web service. In Render, create a new Blueprint from this GitHub repository
and select the `main` branch. Add your Gemini API key privately when Render prompts
for `GEMINI_API_KEY`; do not commit it to the repository.

The Blueprint uses Render's free web-service plan and stores SQLite data in
temporary storage. Accounts and resumes can be lost when the service restarts or
redeploys. The free service can also spin down when idle. The frontend and API
share one public URL.

## Notes

- Resume scores are **indicative assessments** for learning purposes — not
  official ATS scores or predictions of hiring success.
-   Resume text is sent to Google Gemini for analysis when `GEMINI_API_KEY` is
  configured. For JPG/PNG uploads, the image itself is sent to Gemini for text
  extraction; the original uploaded file is not retained.
