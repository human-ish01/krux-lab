"""Every event goes into one small SQLite file. This is the factory's data feed."""
import json
import sqlite3
import threading
import time
from datetime import datetime


class Store:
    def __init__(self, path):
        self.lock = threading.Lock()
        self.db = sqlite3.connect(path, check_same_thread=False)
        self.db.execute(
            "CREATE TABLE IF NOT EXISTS events ("
            " id INTEGER PRIMARY KEY AUTOINCREMENT,"
            " ts REAL, time TEXT, station TEXT, type TEXT, data TEXT)")
        self.db.commit()

    def add(self, station, type_, data=None, ts=None):
        ts = ts or time.time()
        row = (ts, datetime.fromtimestamp(ts).isoformat(timespec="seconds"),
               station, type_, json.dumps(data or {}))
        with self.lock:
            cur = self.db.execute(
                "INSERT INTO events (ts, time, station, type, data) VALUES (?,?,?,?,?)", row)
            self.db.commit()
            return cur.lastrowid

    def update_data(self, event_id, data):
        with self.lock:
            self.db.execute("UPDATE events SET data=? WHERE id=?", (json.dumps(data), event_id))
            self.db.commit()

    def list(self, since_id=0, type_=None, limit=200):
        q = "SELECT id, ts, time, station, type, data FROM events WHERE id > ?"
        args = [since_id]
        if type_:
            q += " AND type = ?"
            args.append(type_)
        q += " ORDER BY id DESC LIMIT ?"
        args.append(limit)
        with self.lock:
            rows = self.db.execute(q, args).fetchall()
        return [{"id": r[0], "ts": r[1], "time": r[2], "station": r[3],
                 "type": r[4], "data": json.loads(r[5])} for r in rows]
