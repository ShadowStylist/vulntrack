# VulnTrack

A vulnerability management dashboard. Import a Nessus CSV scan, filter the findings, and track each one until it is fixed.

**Stack:** React.js, Tailwind CSS, Flask, Postgres (Neon) or SQLite

## Run it

You need Python 3.10+ and Node.js 22+.

### 1. Backend (first terminal)

    cd backend
    python -m venv .venv
    .venv\Scripts\activate           # Windows (Mac/Linux: source .venv/bin/activate)
    pip install -r requirements.txt

Copy `.env.example` to `.env` and fill it in. Git ignores `.env`, so never put these values anywhere else.

- `VULNTRACK_SECRET`: long random text of your own. It signs login tokens.
- `DATABASE_URL`: your connection string from [Neon](https://neon.com) (open your project and click Connect). Leave it empty to use a local SQLite file instead. The two databases are separate, so create your users again after switching.

Create your users (it asks for a password), then start the API:

    flask add-user yourname admin
    flask add-user analyst1 analyst
    flask run

### 2. Frontend (second terminal)

    cd frontend
    npm install
    npm run dev

Open the address it prints, sign in as the admin, and import `sample_scan.csv`.

## Test it

    cd backend
    python -m unittest

This uses SQLite. To run the same tests on Postgres too, set `TEST_DATABASE_URL` first. With Neon, use the direct (not pooled) connection string. The tests work in temporary schemas and remove them afterwards.

## How it works

- `backend/app.py`: REST API. Passwords are hashed, login tokens expire after 8 hours, and only admins can import scans.
- `frontend/src/`: `Landing.jsx` (home page), `Login.jsx`, `Dashboard.jsx` and `Overview.jsx` (charts). The dashboard fetches changes every 5 seconds while its tab is visible.
- New users can create an account on the login page. These accounts are always analysts; create admins with `flask add-user`.
- Importing the same scan twice does not create duplicates. A finding marked Fixed is reopened if a new scan still contains it.
- Findings are due a set number of days after they were first imported: Critical 7, High 30, Medium 90, Low 180. Change `DAYS_TO_FIX` in `app.py` to use your own. A finding reopened by a scan gets a new due date.

Only scan systems you own or have permission to test. Real scan results are sensitive, so keep them off GitHub.

## Ideas to add next

- Assigning findings to an analyst
- A chart of open and fixed findings over time
- Limiting repeated failed logins (do this before putting it online)
