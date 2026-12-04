"""Shared virtual-credit ledger. Integrate on the MacBook card shop, not GitHub Pages."""
import sqlite3, time
from contextlib import closing

KIDS = ("nora", "lucas", "milo", "tester")
MAX = 10**9

class Wallet:
    def __init__(self, path):
        self.path = path
        with closing(self.connect()) as db:
            db.executescript("""
            CREATE TABLE IF NOT EXISTS ledger(
              id TEXT PRIMARY KEY, kid TEXT NOT NULL, kind TEXT NOT NULL,
              delta INTEGER NOT NULL, reason TEXT NOT NULL, created INTEGER NOT NULL, amount INTEGER NOT NULL);
            CREATE INDEX IF NOT EXISTS ledger_kid ON ledger(kid,created);
            """)
    def connect(self):
        db = sqlite3.connect(self.path, timeout=15, isolation_level=None)
        db.row_factory = sqlite3.Row
        return db
    @staticmethod
    def validate(kid, amount, request_id):
        if kid not in KIDS or type(amount) is not int or not 0 <= amount <= MAX:
            raise ValueError("Invalid kid or amount")
        if not isinstance(request_id,str) or not 1 <= len(request_id) <= 150:
            raise ValueError("Invalid request ID")
    @staticmethod
    def balance(db, kid):
        return db.execute("SELECT COALESCE(SUM(delta),0) FROM ledger WHERE kid=?", (kid,)).fetchone()[0]
    def change(self, kid, mode, amount, reason, request_id):
        self.validate(kid, amount, request_id)
        if mode not in ("earn","purchase","add","deduct","set","opening"):
            raise ValueError("Invalid mode")
        if not isinstance(reason,str) or not reason.strip() or len(reason)>200:
            raise ValueError("Reason required")
        with closing(self.connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            previous=db.execute("SELECT * FROM ledger WHERE id=?", (request_id,)).fetchone()
            before=self.balance(db,kid)
            if previous:
                if previous["kid"]!=kid or previous["kind"]!=mode or previous["reason"]!=reason or previous["amount"]!=amount:
                    raise ValueError("Request ID conflict")
                db.commit()
                return {"balance":before,"duplicate":True}
            if mode=="opening":
                if db.execute("SELECT 1 FROM ledger WHERE kid=? LIMIT 1",(kid,)).fetchone():
                    raise ValueError("Already initialized")
            delta = amount-before if mode=="set" else -amount if mode in ("purchase","deduct") else amount
            after=before+delta
            if not 0<=after<=MAX:
                raise ValueError("Balance outside allowed range")
            db.execute("INSERT INTO ledger VALUES(?,?,?,?,?,?,?)",(request_id,kid,mode,delta,reason,int(time.time()),amount))
            db.commit()
            return {"balance":after,"duplicate":False}
    def snapshot(self,kid):
        if kid not in KIDS: raise ValueError("Invalid kid")
        with closing(self.connect()) as db:
            db.execute("BEGIN")
            items=[dict(r) for r in db.execute("SELECT * FROM ledger WHERE kid=? ORDER BY created DESC,rowid DESC",(kid,))]
            return {"kid":kid,"balance":sum(r["delta"] for r in items),
                    "earned":sum(r["delta"] for r in items if r["kind"]=="earn"),
                    "spent":-sum(r["delta"] for r in items if r["kind"]=="purchase"),
                    "adjustments":sum(r["delta"] for r in items if r["kind"] in ("add","deduct","set")),
                    "transactions":items[:200]}
