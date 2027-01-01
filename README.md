# VulnTrack

A vulnerability management dashboard. Import a Nessus CSV scan, see what is most urgent, and track each finding until it is fixed.

![VulnTrack dashboard with made-up sample findings](docs/dashboard.png)

**Stack:** React, Tailwind CSS, Flask, Postgres (Neon) or SQLite

## Features

- **Nessus CSV import.** Importing the same scan twice does not create duplicates. A finding marked Fixed is reopened if a new scan still contains it.
- **Due dates.** Each finding gets a deadline from its severity, and late ones are marked Overdue.
- **Overview charts.** See fix progress, upcoming due dates, the most affected hosts and the status of all findings.
- **Filters.** Narrow the list by severity, status, host or overdue.
- **Live updates.** Changes made by one person reach everyone else within about 5 seconds.
- **Two roles.** Analysts view findings and update their status. Admins can also import scans.

VulnTrack does not scan anything itself. It works with results exported from Nessus.

![VulnTrack home page](docs/home.png)

## Run it

You need Python 3.10+ and Node.js 22+.

### 1. Backend (first terminal)

    cd backend
    python -m venv .venv
    .venv\Scripts\activate           # Windows (Mac/Linux: source .venv/bin/activate)
    pip install -r requirements.txt
    copy .env.example .env           # Windows (Mac/Linux: cp .env.example .env)

Open `.env` and fill it in. Git ignores this file, so never put these values anywhere else.

- `VULNTRACK_SECRET`: long random text that signs login tokens. To make one, run `python -c "import secrets; print(secrets.token_hex(32))"`.
- `DATABASE_URL`: your connection string from [Neon](https://neon.com) (open your project and click Connect). Leave it empty to use a local SQLite file instead. The two databases are separate, so create your users again after switching.

Create an admin (it asks for a password), then start the API:

    flask add-user yourname admin
    flask run

The tables are created automatically.

### 2. Frontend (second terminal)

    cd frontend
    npm install
    npm run dev

Open the address it prints, sign in as the admin, and import `sample_scan.csv`. It contains made-up findings.

Other people can create their own account from the home page. Those accounts are always analysts; admins are created with `flask add-user`.

## Due dates

The clock starts on the day a finding is first imported. A finding reopened by a scan gets a new due date.

| Severity | Days to fix |
|---|---|
| Critical | 7 |
| High | 30 |
| Medium | 90 |
| Low | 180 |

To use your own deadlines, change `DAYS_TO_FIX` in `backend/app.py`.

## Test it

    cd backend
    python -m unittest

This uses SQLite. To run the same tests on Postgres too, set `TEST_DATABASE_URL` first. With Neon, use the direct (not pooled) connection string. The tests work in temporary schemas and remove them afterwards.

## Where things are

| Path | What it does |
|---|---|
| `backend/app.py` | REST API, database and login |
| `backend/test_app.py` | Backend tests |
| `frontend/src/Landing.jsx` | Home page |
| `frontend/src/Login.jsx` | Sign in and sign up |
| `frontend/src/Dashboard.jsx` | Import, filters and the findings table |
| `frontend/src/Overview.jsx` | Charts |

## Security

- Passwords are stored hashed, and login tokens expire after 8 hours.
- Only scan systems you own or have permission to test.
- Real scan results are sensitive, so keep them off GitHub.
- **Not ready for the public internet yet.** Anyone who can open the site can create an account and see every finding, and failed logins are not limited.

## Ideas to add next

- Limiting repeated logins and sign-ups
- Admin approval for new accounts
- Assigning findings to an analyst
- A chart of open and fixed findings over time
