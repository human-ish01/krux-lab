"""Box: SQLite. Parts, reviews and cycles in one file, so nothing dies with the process.

Pattern taken from sentowl/sentowl/store.py: one connection, one lock, shared by the
pipeline thread and the API.
"""
import sqlite3
import threading
import time


SCHEMA = """
CREATE TABLE IF NOT EXISTS cycles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    started REAL, ended REAL, source TEXT, settings TEXT);
CREATE TABLE IF NOT EXISTS parts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cycle_id INTEGER, ts REAL, track_id INTEGER,
    score REAL, verdict TEXT, crop TEXT);
CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    part_id INTEGER UNIQUE, created REAL, answered REAL, label TEXT);
"""


class Store:
    def __init__(self, path):
        self.lock = threading.Lock()
        self.db = sqlite3.connect(path, check_same_thread=False)
        self.db.executescript(SCHEMA)
        self.db.commit()

    def _run(self, sql, args=()):
        with self.lock:
            cur = self.db.execute(sql, args)
            self.db.commit()
            return cur

    def start_cycle(self, source, settings_json):
        return self._run("INSERT INTO cycles (started, source, settings) VALUES (?,?,?)",
                         (time.time(), source, settings_json)).lastrowid

    def end_cycle(self, cycle_id):
        self._run("UPDATE cycles SET ended=? WHERE id=?", (time.time(), cycle_id))

    def add_part(self, cycle_id, track_id, score, verdict, crop=None):
        part_id = self._run(
            "INSERT INTO parts (cycle_id, ts, track_id, score, verdict, crop) VALUES (?,?,?,?,?,?)",
            (cycle_id, time.time(), track_id, score, verdict, crop)).lastrowid
        if verdict == "suspect":
            self._run("INSERT INTO reviews (part_id, created) VALUES (?,?)", (part_id, time.time()))
        return part_id

    def counts(self, cycle_id=None):
        q = "SELECT verdict, COUNT(*) FROM parts"
        args = ()
        if cycle_id is not None:
            q += " WHERE cycle_id=?"
            args = (cycle_id,)
        rows = dict(self._run(q + " GROUP BY verdict", args).fetchall())
        good, suspect = rows.get("good", 0), rows.get("suspect", 0)
        pending = self._run("SELECT COUNT(*) FROM reviews WHERE label IS NULL").fetchone()[0]
        total = good + suspect
        return {"good": good, "suspect": suspect, "total": total,
                "suspect_rate": round(suspect / total, 4) if total else 0.0,
                "reviews_pending": pending}

    def parts_since(self, since_id, limit=50):
        rows = self._run("SELECT id, ts, track_id, score, verdict FROM parts WHERE id > ? "
                         "ORDER BY id LIMIT ?", (since_id, limit)).fetchall()
        return [dict(zip(("id", "ts", "track_id", "score", "verdict"), r)) for r in rows]

    def next_review(self):
        r = self._run("SELECT r.part_id, p.score, p.crop FROM reviews r JOIN parts p "
                      "ON p.id = r.part_id WHERE r.label IS NULL ORDER BY r.part_id LIMIT 1").fetchone()
        return None if r is None else {"id": r[0], "score": r[1], "crop": r[2]}

    def answer_review(self, part_id, label):
        cur = self._run("UPDATE reviews SET label=?, answered=? WHERE part_id=? AND label IS NULL",
                        (label, time.time(), part_id))
        if cur.rowcount == 0:
            return None
        return self._run("SELECT crop FROM parts WHERE id=?", (part_id,)).fetchone()[0]
