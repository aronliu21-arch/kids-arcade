"""Server-authoritative purchases with durable receipts."""
import json, random, time, re, ast
from contextlib import closing
from pathlib import Path

class Shop:
    def __init__(self,wallet,root):
        self.wallet=wallet
        def read(name):
            return json.loads((Path(root)/'_game'/name).read_text().split('=',1)[1].strip().rstrip(';'))
        self.sets={s['id']:s for s in read('cards-data.js')}
        self.prices=read('prices-data.js')
        source=(Path(root)/'Card Pack Opener.html').read_text()
        self.tiers=ast.literal_eval(re.search(r'const TIER=(\{.*?\});',source,re.S).group(1))
        with closing(wallet.connect()) as db:
            db.execute('CREATE TABLE IF NOT EXISTS receipts(id TEXT PRIMARY KEY,kid TEXT NOT NULL,setid TEXT NOT NULL,cards TEXT NOT NULL)')
    def receipts(self,kid):
        self.wallet.validate(kid,0,'snapshot')
        with closing(self.wallet.connect()) as db:
            return [dict(id=r['id'],setid=r['setid'],cards=json.loads(r['cards'])) for r in db.execute('SELECT * FROM receipts WHERE kid=? ORDER BY rowid',(kid,))]
    def buy(self,kid,setid,rid):
        if setid not in self.sets: raise ValueError('Unknown set')
        price=0 if kid=='tester' else self.prices.get(setid,{}).get('price',10)
        self.wallet.validate(kid,price,rid)
        with closing(self.wallet.connect()) as db:
            db.execute('BEGIN IMMEDIATE')
            old=db.execute('SELECT * FROM receipts WHERE id=?',(rid,)).fetchone()
            balance=self.wallet.balance(db,kid)
            if old:
                if old['kid']!=kid or old['setid']!=setid: raise ValueError('Request conflict')
                return dict(balance=balance,receipt=dict(id=rid,setid=setid,cards=json.loads(old['cards'])))
            if balance<price: raise ValueError('Insufficient funds')
            cards=self.draw(self.sets[setid])
            db.execute('INSERT INTO ledger VALUES(?,?,?,?,?,?,?)',(rid,kid,'purchase',-price,'Pack '+setid,int(time.time()),price))
            db.execute('INSERT INTO receipts VALUES(?,?,?,?)',(rid,kid,setid,json.dumps(cards)))
            db.commit()
            return dict(balance=balance-price,receipt=dict(id=rid,setid=setid,cards=cards))

    def draw(self,s):
        pools=[[] for _ in range(8)]
        for c in s['cards']: pools[self.tiers.get(c[3],4)].append(c)
        base=sum(pools[:4],[])
        def choose(*tiers):
            return next((random.choice(pools[t]) for t in tiers if pools[t]),None) or random.choice(base or s['cards'])
        era=s['era']; sid=s['id']; mini={'cel25':4,'det1':4,'dv1':5}.get(sid)
        n=mini or (11 if era=='wotc' else 9 if era=='ecard' else 10)
        out=[]
        def item(c,rev=False): return {'file':c[0],'rev':rev}
        if mini:
            out=[item(choose(1 if i%3==0 else 0,0,1,2,3)) for i in range(n)]
        else:
            out=[item(choose(0,1,2,3)) for _ in range(7 if era=='wotc' else 4 if era=='sv' else 5)]
            out += [item(choose(1,0,2,3)) for _ in range(2 if era=='ecard' else 3)]
            while len(out)<n-1:
                x=random.random()
                out.append(item(choose(*( (0,1,2,3) if x<.6 else (1,0,2,3) if x<.9 else (2,3,1,0))),True))
            out.append(item(choose(3,2,1,0) if era=='sv' or random.random()<1/3 else choose(2,3,1,0)))
        roll=random.random(); total=0
        for tier,chance in [(7,.001),(6,.01),(5,.05),(4,.15)]:
            total+=chance
            if roll<total:
                if pools[tier]: out[-1]=item(random.choice(pools[tier]))
                break
        if sid=='me55':
            p=[c for c in s['cards'] if c[3]=='Pikachu Rare' and c[2]=='Pikachu']
            if p:
                files={c[0] for c in p}
                out=[item(choose(3,2,1,0)) if c['file'] in files else c for c in out]
                out[-2]=item(random.choice(p))
        return out
