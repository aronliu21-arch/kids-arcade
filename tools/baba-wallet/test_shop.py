import tempfile, unittest
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from baba_wallet import Wallet
from shop_api import Shop

class ShopTests(unittest.TestCase):
    def test_receipts_and_rarity(self):
        with tempfile.TemporaryDirectory() as d:
            w=Wallet(Path(d)/'test.sqlite')
            shop=Shop(w,Path(__file__).resolve().parents[2])
            s=shop.sets['me55']
            pikachu={c[0] for c in s['cards'] if c[3]=='Pikachu Rare' and c[2]=='Pikachu'}
            self.assertTrue(pikachu)
            for _ in range(100):
                cards=shop.draw(s)
                self.assertEqual(sum(c['file'] in pikachu for c in cards),1)
            price=shop.prices['me55']['price']
            w.change('nora','opening',price,'test','opening')
            def buy(i):
                try:return shop.buy('nora','me55','buy'+str(i))
                except ValueError:return None
            with ThreadPoolExecutor(2) as pool: results=list(pool.map(buy,range(2)))
            result=next(r for r in results if r)
            self.assertEqual(sum(r is not None for r in results),1)
            self.assertEqual(shop.buy('nora','me55',result['receipt']['id']),result)
            self.assertEqual(shop.receipts('nora'),[result['receipt']])
            self.assertEqual(w.snapshot('nora')['balance'],0)
