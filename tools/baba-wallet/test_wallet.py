import tempfile, unittest
from pathlib import Path
from baba_wallet import Wallet
from concurrent.futures import ThreadPoolExecutor
class TestWallet(unittest.TestCase):
    def test_ledger(self):
        with tempfile.TemporaryDirectory() as d:
            w=Wallet(Path(d)/"wallet.sqlite")
            w.change("nora","opening",20,"migration","opening-nora")
            w.change("nora","earn",1,"answer","answer1")
            w.change("nora","earn",1,"answer","answer1")
            w.change("nora","purchase",5,"pack","buy1")
            w.change("nora","add",10,"chores","gift1")
            w.change("nora","deduct",3,"correction","deduct1")
            w.change("nora","set",12,"correction","set1")
            self.assertEqual(w.snapshot("nora")["balance"],12)
            self.assertEqual(w.snapshot("nora")["spent"],5)
            self.assertEqual(w.snapshot("lucas")["balance"],0)
            with self.assertRaises(ValueError): w.change("nora","purchase",13,"pack","buy2")
            def buy(i):
                try: w.change("nora","purchase",12,"pack","race"+str(i)); return True
                except ValueError: return False
            with ThreadPoolExecutor(2) as pool: self.assertEqual(sum(pool.map(buy,range(2))),1)
            self.assertEqual(w.snapshot("nora")["balance"],0)
if __name__=="__main__": unittest.main()
