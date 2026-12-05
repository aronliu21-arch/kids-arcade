"""Per-player device credentials and parent-approved, deduplicated rewards."""
import hashlib, secrets, hmac, re
from contextlib import closing
from datetime import datetime, timezone
from baba_wallet import KIDS

def eligible_game(game):
    return isinstance(game, str) and game != 'unknown' and re.fullmatch(r'[A-Za-z0-9_.-]{1,80}', game) is not None

class Devices:
    def __init__(self,wallet):
        self.wallet=wallet
        with closing(wallet.connect()) as db:
            db.execute('CREATE TABLE IF NOT EXISTS devices(tokenhash TEXT PRIMARY KEY,kid TEXT NOT NULL)')
    @staticmethod
    def digest(token): return hashlib.sha256(token.encode()).hexdigest()
    def pair(self,kid):
        if kid not in KIDS: raise ValueError('Invalid player')
        token=secrets.token_urlsafe(32)
        with closing(self.wallet.connect()) as db:
            db.execute('INSERT INTO devices VALUES(?,?)',(self.digest(token),kid))
        return token
    def authorized(self,kid,token):
        if kid not in KIDS or not isinstance(token,str) or not 20<=len(token)<=150: return False
        with closing(self.wallet.connect()) as db:
            row=db.execute('SELECT kid FROM devices WHERE tokenhash=?',(self.digest(token),)).fetchone()
            return bool(row and hmac.compare_digest(row['kid'],kid))
    def reward(self,row):
        if not isinstance(row,dict): raise ValueError('Invalid reward')
        kid=row.get('kid'); game=row.get('game'); rid=row.get('id'); ts=row.get('ts')
        if kid not in KIDS or kid=='tester' or not eligible_game(game) or row.get('correct') is not True or not isinstance(rid,str) or not re.fullmatch(r'[A-Za-z0-9_.:-]{1,120}',rid): raise ValueError('Invalid reward')
        try:
            d=datetime.fromisoformat(ts.replace('Z','+00:00'))
            if d.tzinfo is None or d>datetime.now(timezone.utc): raise ValueError()
        except (AttributeError,TypeError,ValueError): raise ValueError('Invalid timestamp')
        with closing(self.wallet.connect()) as db:
            opening=db.execute("SELECT created FROM ledger WHERE kid=? AND kind='opening'",(kid,)).fetchone()
        if not opening or d.timestamp()<=opening[0]: raise ValueError('Reward predates migration')
        return self.wallet.change(kid,'earn',1,game,'reward:'+rid)
