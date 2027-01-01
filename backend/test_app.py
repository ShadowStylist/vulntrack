import io
import os
import sqlite3
import tempfile
import unittest
import uuid
from contextlib import closing
from datetime import date, timedelta

import psycopg

from app import create_app

HERE = os.path.dirname(os.path.abspath(__file__))


class ApiTest(unittest.TestCase):
    def setUp(self):
        self.database = self.make_database()
        app = create_app(self.database, secret="test-only")
        for name, role in (("asha", "admin"), ("ravi", "analyst")):
            result = app.test_cli_runner().invoke(args=["add-user", name, role, "--password", "pw-" + name])
            self.assertEqual(result.exit_code, 0, result.output)
        self.client = app.test_client()
        self.admin, self.analyst = self.login("asha"), self.login("ravi")
        with open(os.path.join(HERE, "..", "sample_scan.csv"), "rb") as f:
            self.sample = f.read()

    def make_database(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        return os.path.join(folder.name, "test.db")

    @staticmethod
    def run_sql(database, sql):
        with closing(sqlite3.connect(database)) as conn:
            conn.execute(sql)
            conn.commit()

    def login(self, name):
        r = self.client.post("/api/login", json={"username": name, "password": "pw-" + name})
        return {"Authorization": "Bearer " + r.json["token"]}

    def upload(self, headers, data=None):
        return self.client.post("/api/import", headers=headers,
                                data={"file": (io.BytesIO(data or self.sample), "scan.csv")})

    def rows(self, query=""):
        return self.client.get("/api/vulnerabilities" + query, headers=self.analyst).json

    def test_login_is_required(self):
        self.assertEqual(self.client.get("/api/vulnerabilities").status_code, 401)
        bad = self.client.post("/api/login", json={"username": "asha", "password": "wrong"})
        self.assertEqual(bad.status_code, 401)

    def test_only_admin_can_import(self):
        self.assertEqual(self.upload(self.analyst).status_code, 403)
        self.assertEqual(self.upload(self.admin).status_code, 200)

    def test_import_skips_info_rows_and_duplicates(self):
        self.upload(self.admin)
        self.upload(self.admin)
        self.assertEqual(len(self.rows()), 5)
        self.assertEqual(self.rows()[0]["severity"], "Critical")

    def test_filters(self):
        self.upload(self.admin)
        self.assertEqual(len(self.rows("?severity=High")), 2)
        self.assertEqual(len(self.rows("?host=192.0.2.10&status=Open")), 3)

    def test_fixed_finding_reopens_when_seen_again(self):
        self.upload(self.admin)
        url = f"/api/vulnerabilities/{self.rows()[0]['id']}"
        self.assertEqual(self.client.patch(url, headers=self.analyst, json={"status": "Fixed"}).status_code, 200)
        self.assertEqual(self.rows()[0]["status"], "Fixed")
        self.upload(self.admin)
        self.assertEqual(self.rows()[0]["status"], "Open")

    def test_due_dates(self):
        self.upload(self.admin)
        for row in self.rows():
            days = {"Critical": 7, "High": 30, "Medium": 90, "Low": 180}[row["severity"]]
            self.assertEqual(row["due_date"], (date.today() + timedelta(days=days)).isoformat())
            self.assertFalse(row["overdue"])
        # A finding is still on time on its due date, and late the day after.
        for age, overdue in ((7, False), (8, True)):
            opened = date.today() - timedelta(days=age)
            self.run_sql(self.database, f"UPDATE vulnerabilities SET opened_on = '{opened}'")
            self.assertEqual(self.rows("?severity=Critical")[0]["overdue"], overdue)
        # Importing again keeps the old date, unless the finding had been fixed.
        self.upload(self.admin)
        first = self.rows()[0]
        self.assertTrue(first["overdue"])
        self.client.patch(f"/api/vulnerabilities/{first['id']}", headers=self.analyst, json={"status": "Fixed"})
        self.assertFalse(self.rows()[0]["overdue"])
        self.upload(self.admin)
        self.assertEqual(self.rows()[0]["opened_on"], date.today().isoformat())

    def test_older_database_gets_due_dates(self):
        self.upload(self.admin)
        self.run_sql(self.database, "ALTER TABLE vulnerabilities DROP COLUMN opened_on")
        create_app(self.database, secret="test-only")
        self.assertEqual([r["opened_on"] for r in self.rows()], [date.today().isoformat()] * 5)

    def test_bad_input(self):
        self.assertEqual(self.upload(self.admin, b"a,b\n1,2\n").status_code, 400)
        r = self.client.patch("/api/vulnerabilities/1", headers=self.analyst, json={"status": "Nope"})
        self.assertEqual(r.status_code, 400)

    def test_duplicate_username_is_refused(self):
        result = self.client.application.test_cli_runner().invoke(
            args=["add-user", "asha", "admin", "--password", "x"])
        self.assertIn("already exists", result.output)

    def test_signup_creates_an_analyst(self):
        new = {"username": "meera", "password": "long-enough", "role": "admin"}
        r = self.client.post("/api/signup", json=new)
        self.assertEqual((r.status_code, r.json["role"]), (200, "analyst"))
        headers = {"Authorization": "Bearer " + r.json["token"]}
        self.assertEqual(self.client.get("/api/vulnerabilities", headers=headers).status_code, 200)
        self.assertEqual(self.upload(headers).status_code, 403)
        self.assertEqual(self.client.post("/api/login", json=new).status_code, 200)

    def test_signup_accepts_full_names_and_emails(self):
        for username in ("Meera Shah", " meera+work@example.com "):
            new = {"username": username, "password": "long-enough"}
            self.assertEqual(self.client.post("/api/signup", json=new).status_code, 200, username)
            self.assertEqual(self.client.post("/api/login", json=new).status_code, 200, username)

    def test_signup_refuses_bad_details(self):
        for username, password, code in (("Asha", "long-enough", 409), ("meera", "short", 400),
                                         ("a<b>c", "long-enough", 400), ("", "", 400)):
            r = self.client.post("/api/signup", json={"username": username, "password": password})
            self.assertEqual(r.status_code, code, username)

    def test_nul_characters_do_not_crash(self):
        self.assertEqual(self.upload(self.admin, self.sample.replace(b"192.0.2.10", b"192.0.2.10\0")).status_code, 200)
        r = self.client.post("/api/login", json={"username": "no\0body", "password": "x"})
        self.assertEqual(r.status_code, 401)


@unittest.skipUnless(os.environ.get("TEST_DATABASE_URL"), "TEST_DATABASE_URL is not set")
class PostgresApiTest(ApiTest):
    """The same tests on Postgres. Each one uses its own temporary schema, never your real tables."""

    def make_database(self):
        url = os.environ["TEST_DATABASE_URL"]
        schema = "test_" + uuid.uuid4().hex
        self.run_sql(url, f"CREATE SCHEMA {schema}")
        self.addCleanup(self.run_sql, url, f"DROP SCHEMA {schema} CASCADE")
        return url + ("&" if "?" in url else "?") + f"options=-csearch_path%3D{schema}"

    @staticmethod
    def run_sql(url, sql):
        with psycopg.connect(url) as conn:
            conn.execute(sql)


if __name__ == "__main__":
    unittest.main()
