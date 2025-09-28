Court Transcription Tool – Monorepo README

A small MVP for a Kenyan courts transcription workflow.

Frontend: React + TypeScript + Tailwind + React Query

Backend: FastAPI + PostgreSQL + SQLAlchemy + Alembic

Contents

Frontend README

Prerequisites

Install & Run (Windows)

Environment Variables

Folder Structure (FE)

Troubleshooting (FE)

Quality-of-Life Scripts

Backend README

Prerequisites

Install & Run (Windows)

Environment Variables

Database Migrations

Seed Users

API Endpoints

Folder Structure (BE)

Troubleshooting (BE)

Deployment Guide (MVP)

Backend Deployment

Frontend Deployment

Reverse Proxy & HTTPS

Environment & Secrets

Monitoring & Logs

Roadmap / Next Steps

Frontend README

Path: court-transcription-ui/ (adjust if yours differs)

<a id="frontend-prerequisites"></a>Prerequisites

Windows

Node.js 18 LTS or 20 LTS: https://nodejs.org/en/download/

Git (optional): https://git-scm.com/download/win

Linux/macOS: Use your package manager or nvm to install Node 18/20.

# Linux/macOS example
nvm install 20
nvm use 20
node -v

<a id="frontend-install--run-windows"></a>Install & Run (Windows)

Open PowerShell in court-transcription-ui/:

# 1) Install dependencies
npm install

# If Tailwind throws "use @tailwindcss/postcss", ensure this is installed:
npm install -D @tailwindcss/postcss postcss autoprefixer

# If using React Query devtools:
npm install @tanstack/react-query @tanstack/react-query-devtools

# 2) Start the dev server
# FE expects backend at http://127.0.0.1:8000 by default (see .env below)
npm start


Linux/macOS:

npm install
npm run start

<a id="frontend-env"></a>Environment Variables

Create court-transcription-ui/.env:

# API base for axios. Works with CRA dev proxy or direct calls.
REACT_APP_API_URL=http://127.0.0.1:8000
# Show React Query devtools only in development (handled in code):
# NODE_ENV=development  # (CRA sets this automatically)


If you mounted the backend under a prefix (e.g., /api behind NGINX), set:

REACT_APP_API_URL=/api

<a id="frontend-structure"></a>Folder Structure (FE)
src/
  components/
  constants/
  contexts/
  hooks/
  pages/
  services/
    api.client.ts
    auth.service.ts
    session.service.ts
    transcript.service.ts
  types/
  utils/
  App.tsx
  index.css
  index.tsx
tailwind.config.js
postcss.config.js


Tailwind/PostCSS minimal config

postcss.config.js:

module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
};


tailwind.config.js:

module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {} },
  plugins: [],
};


src/index.css (ensure Tailwind directives are present):

@tailwind base;
@tailwind components;
@tailwind utilities;

<a id="frontend-troubleshooting"></a>Troubleshooting (FE)

Login returns 401
Make sure the backend accepts JSON { username, password } on /auth/login.
Our backend does (JSON and form). Seed users first (see backend section).

422 on login
Content-Type must be application/json and payload must be:

{ "username": "email@court.ke", "password": "secret" }


Tailwind error:

“It looks like you're trying to use tailwindcss directly as a PostCSS plugin”
You must install and use @tailwindcss/postcss in postcss.config.js (see above) and run:

npm install -D @tailwindcss/postcss postcss autoprefixer


React Query Devtools missing:

npm install @tanstack/react-query @tanstack/react-query-devtools


CORS errors in the browser console:
Enable CORS in the backend (see backend section), or use a dev proxy in CRA.

<a id="frontend-qol"></a>Quality-of-Life Scripts

In package.json you can add:

{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "lint": "eslint \"src/**/*.{ts,tsx}\" --max-warnings=0",
    "preview": "serve -s build -l 3000"
  }
}

Backend README

Path: project root (where app/ and migrations/ live)

<a id="backend-prerequisites"></a>Prerequisites

Windows

Python 3.11+ (3.12/3.13 OK), add to PATH

PostgreSQL 14/15/16 (Windows installer): https://www.postgresql.org/download/windows/

Create DB user and database (see below)

Linux/macOS: Use your package manager (apt/yum/brew). Ensure psql works.

<a id="backend-install--run-windows"></a>Install & Run (Windows)
# 1) Create and activate venv
python -m venv venv
.\venv\Scripts\Activate.ps1

# 2) Install requirements
pip install --upgrade pip
pip install -r requirements.txt

# If bcrypt warning or crash on Windows:
pip install "bcrypt==4.0.1" "passlib[bcrypt]==1.7.4"

# 3) Create PostgreSQL DB & user (via pgAdmin or psql), e.g.:
#   DB: court
#   USER: courtuser
#   PASS: secret

# 4) Configure DB URL in alembic.ini and app/database.py (already set in your code):
# postgresql+psycopg2://courtuser:secret@localhost:5432/court

# 5) Run migrations
alembic upgrade head

# 6) (Optional) seed a judge or clerk (see "Seed Users")

# 7) Run server (auto-reload)
uvicorn app.main:app --reload
# Server: http://127.0.0.1:8000


Linux/macOS:

python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

<a id="backend-env"></a>Environment Variables

Create .env (optional if you prefer not to hardcode in files):

DATABASE_URL=postgresql+psycopg2://courtuser:secret@localhost:5432/court
# Future (JWT):
# SECRET_KEY=change-me
# ACCESS_TOKEN_EXPIRE_MINUTES=60
# ALGORITHM=HS256

# CORS (comma separated origins)
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000


Add CORS to your FastAPI app (if not already):

# app/main.py
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, transcription

app = FastAPI(title="Transcription API")

origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(transcription.router, prefix="/transcriptions", tags=["transcriptions"])

<a id="backend-migrations"></a>Database Migrations
# Generate a new revision after changing models:
alembic revision -m "describe change" --autogenerate

# Apply changes:
alembic upgrade head

# Rollback (if needed):
alembic downgrade -1

<a id="backend-seed"></a>Seed Users

We added a simple seeder that supports roles & passwords.

# Ensure scripts package
ni scripts\__init__.py -Force | Out-Null

# scripts/seed_user.py (already provided in our earlier messages)
python -m scripts.seed_user --email judge.smith@court.ke --password secret --role judge
python -m scripts.seed_user --email clerk.jane@court.ke  --password secret --role clerk


Test login (PowerShell):

Invoke-WebRequest -Uri "http://127.0.0.1:8000/auth/login" `
  -Method POST `
  -Headers @{ "Content-Type" = "application/json" } `
  -Body '{"username":"clerk.jane@court.ke","password":"secret"}'


Get current user:

$token = "dev-1"  # use token from login response
Invoke-WebRequest -Uri "http://127.0.0.1:8000/auth/me" -Headers @{ "Authorization" = "Bearer $token" }

<a id="backend-endpoints"></a>API Endpoints (MVP)

Auth

POST /auth/login — accepts JSON { "username", "password" } or form username=&password=

GET /auth/me — requires Authorization: Bearer dev-<id>

POST /auth/logout — stub

POST /auth/refresh — stub (returns same dev token)

Transcriptions

POST /transcriptions/upload — accepts file upload (multipart/form-data)

Planned (FE already prepared):
GET /transcripts, GET /transcripts/{id}, PUT /transcripts/{id}/segments/{segment_id},
POST /transcripts/{id}/verify, GET /transcripts/{id}/download, GET /transcripts/stats,
GET /transcripts/{id}/audio, GET /sessions, GET /sessions/{id}, etc.

<a id="backend-structure"></a>Folder Structure (BE)
app/
  routers/
    auth.py
    transcription.py
  routes/          # (future expansion: sessions.py, transcripts.py, verify.py)
  database.py
  main.py
  models.py
migrations/
  env.py
  versions/
alembic.ini
requirements.txt
scripts/
  seed_user.py
venv/

<a id="backend-troubleshooting"></a>Troubleshooting (BE)

422 on /auth/login from FE
Make sure FE sends JSON with username and password, not email.

bcrypt AttributeError on Windows

pip install "bcrypt==4.0.1" "passlib[bcrypt]==1.7.4"


Datetime UTC warning
Prefer datetime.now(timezone.utc) when generating dates; models currently store naive UTC.

CORS blocked
Add CORSMiddleware (see above) and include your FE origin.

PostgreSQL connection refused
Ensure service is running, credentials are correct, and psql can connect:

psql -h localhost -U courtuser -d court

Deployment Guide

This is a simple MVP deployment outline. Harden for production.

<a id="deploy-backend"></a>Backend Deployment (Linux VM recommended)

Option A: Uvicorn (systemd)

python3 -m venv /opt/transcription/venv
source /opt/transcription/venv/bin/activate
pip install -r requirements.txt
alembic upgrade head

# run once to verify:
uvicorn app.main:app --host 0.0.0.0 --port 8000


systemd unit /etc/systemd/system/transcription.service:

[Unit]
Description=Court Transcription API
After=network.target

[Service]
User=www-data
WorkingDirectory=/opt/transcription
Environment="DATABASE_URL=postgresql+psycopg2://courtuser:secret@localhost:5432/court"
ExecStart=/opt/transcription/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target

sudo systemctl daemon-reload
sudo systemctl enable --now transcription


Option B: Gunicorn + Uvicorn workers

pip install "uvicorn[standard]" gunicorn
gunicorn -k uvicorn.workers.UvicornWorker -w 2 -b 0.0.0.0:8000 app.main:app

<a id="deploy-frontend"></a>Frontend Deployment

Create a static build:

# on Windows (PowerShell) or Linux/macOS
npm run build
# outputs to: court-transcription-ui/build/


Serve options:

NGINX (recommended): copy build/ to /var/www/transcription-ui/ and point NGINX root there.

S3/CloudFront, Azure Static Web Apps, Vercel, etc.

If API is on a different host:
Set REACT_APP_API_URL at build time (or configure NGINX to reverse-proxy /api to backend).

<a id="deploy-proxy"></a>Reverse Proxy & HTTPS (NGINX)

Example NGINX server block:

server {
  listen 80;
  server_name your.domain.com;

  # Redirect to HTTPS
  return 301 https://$host$request_uri;
}

server {
  listen 443 ssl http2;
  server_name your.domain.com;

  ssl_certificate     /etc/letsencrypt/live/your.domain.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/your.domain.com/privkey.pem;

  # Frontend (static)
  root /var/www/transcription-ui;
  index index.html;

  location / {
    try_files $uri /index.html; # SPA fallback
  }

  # API reverse proxy
  location /api/ {
    proxy_pass         http://127.0.0.1:8000/;
    proxy_set_header   Host $host;
    proxy_set_header   X-Real-IP $remote_addr;
    proxy_set_header   X-Forwarded-Proto $scheme;
  }
}


Then set REACT_APP_API_URL=/api in frontend .env for production.

<a id="deploy-env"></a>Environment & Secrets

Use systemd Environment= or /etc/environment for:

DATABASE_URL

CORS origins

JWT secrets (when implemented)

Never commit real secrets to Git.

<a id="deploy-monitoring"></a>Monitoring & Logs

systemd logs: journalctl -u transcription -f

NGINX logs: /var/log/nginx/access.log, /var/log/nginx/error.log

Consider Sentry or OpenTelemetry for app monitoring later.

Roadmap

Replace dev tokens with real JWT (access & refresh).

Implement full sessions and transcripts endpoints used by the frontend.

Add file storage (S3/MinIO/Azure Blob) for audio instead of DB blobs (better performance).

Add WebSocket at /ws for live updates (transcription progress).

Lock down roles/permissions and add proper audit logging.

CI/CD pipelines for both FE & BE.

Quick Credentials (local)

After seeding:

Judge

Email: judge.smith@court.ke

Password: secret

Clerk

Email: clerk.jane@court.ke

Password: secret

If you need more roles, re-run the seeder with --role.