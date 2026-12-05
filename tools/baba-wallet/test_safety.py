import tempfile, unittest
from pathlib import Path
from baba_wallet import Wallet
from admin_api import admin_request

class Safety(unittest.TestCase):
    def test_persistence_and_auth(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"bank.sqlite"
            w=Wallet(p)
            for kid,amount in (("nora",12),("lucas",8),("milo",3),("tester",0)):
                w.change(kid,"opening",amount,"approved","opening-"+kid)
            self.assertTrue(w.change("nora","opening",12,"approved","opening-nora")["duplicate"])
            with self.assertRaises(ValueError):
                w.change("nora","opening",99,"approved","different")
            self.assertEqual(admin_request(w,{"action":"read","pin":"wrong"},"private")[0],403)
            self.assertEqual(admin_request(w,{"action":"adjust","pin":"private","kid":"milo","mode":"deduct","amount":4,"reason":"test","id":"bad"},"private")[0],400)
            w2=Wallet(p)
            self.assertEqual([w2.snapshot(k)["balance"] for k in ("nora","lucas","milo","tester")],[12,8,3,0])
