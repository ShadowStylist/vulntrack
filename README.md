# VulnTrack

A vulnerability management dashboard. Import a Nessus scan, see what is most urgent, and track each finding until it is fixed.

**Built with:** React, Tailwind CSS, Flask, Postgres (Neon) or SQLite

## How it works

1. **Scan.** Run a scan in Nessus and export the results as CSV. VulnTrack does not scan anything itself.
2. **Import.** An admin uploads the CSV. Importing the same scan twice does not create duplicates.
3. **Prioritise.** Each finding gets a due date from its severity, and late ones are marked Overdue. Charts show fix progress, upcoming due dates and the most affected hosts. You can filter by severity, status, host or overdue.
4. **Fix.** The team moves each finding from Open to In Progress to Fixed. Everyone sees changes within about 5 seconds.
5. **Check.** Import a new scan. If it still contains a finding marked Fixed, that finding reopens with a new due date.

| Severity | Days to fix |
|---|---|
| Critical | 7 |
| High | 30 |
| Medium | 90 |
| Low | 180 |

To use your own deadlines, change `DAYS_TO_FIX` in `backend/app.py`.

**Roles:** analysts view findings and update their status. Admins can also import scans. People who sign up on the site are always analysts.

## How to install

You need [Python](https://www.python.org/downloads/) 3.10+, [Node.js](https://nodejs.org/) 22+ and [Git](https://git-scm.com/downloads).

### 1. Get the code

    git clone https://github.com/ShadowStylist/vulntrack.git
    cd vulntrack

### 2. Set up the backend

    cd backend
    python -m venv .venv
    .venv\Scripts\activate           # Windows (Mac/Linux: source .venv/bin/activate)
    pip install -r requirements.txt
    copy .env.example .env           # Windows (Mac/Linux: cp .env.example .env)

Open `.env` and fill in these values. Git ignores this file, so never put them anywhere else.

- `VULNTRACK_SECRET`: long random text that signs login tokens. To make one, run `python -c "import secrets; print(secrets.token_hex(32))"`.
- `DATABASE_URL`: your connection string from [Neon](https://neon.com) (open your project and click Connect). Leave it empty to use a local SQLite file.

Create an admin (it asks for a password), then start the backend:

    flask add-user yourname admin
    flask run

### 3. Start the frontend

Open a second terminal in the `vulntrack` folder:

    cd frontend
    npm install
    npm run dev

### 4. Try it

Open the address it prints, sign in as your admin, and import `sample_scan.csv`. It contains made-up findings.

## Screenshots

### Home page

![VulnTrack home page](docs/home.png)

### Dashboard

![VulnTrack dashboard with made-up sample findings](docs/dashboard.png)

## Run the tests

    cd backend
    python -m unittest

This uses SQLite. To run the same tests on Postgres too, set `TEST_DATABASE_URL` first. With Neon, use the direct (not pooled) connection string. The tests work in temporary schemas and remove them afterwards.

## Security

- Passwords are stored hashed, and login tokens expire after 8 hours.
- Only scan systems you own or have permission to test, and keep real scan results off GitHub.
- **Not ready for the public internet yet.** Anyone who can open the site can create an account and see every finding, and failed logins are not limited.
