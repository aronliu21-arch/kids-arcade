import tempfile, unittest, time
from pathlib import Path
from datetime import datetime, timezone
from baba_wallet import Wallet
from device_api import Devices
class DeviceTests(unittest.TestCase):
    def test_two_devices_and_rewards(self):
        with tempfile.TemporaryDirectory() as d:
            w=Wallet(Path(d)/'db.sqlite')
            w.change('nora','opening',10,'approved','open')
            a=Devices(w); t=a.pair('nora'); u=a.pair('nora')
            self.assertTrue(a.authorized('nora',t) and a.authorized('nora',u))
            self.assertFalse(a.authorized('lucas',t))
            time.sleep(1.01)
            row=dict(kid='nora',game='zhuyin',correct=True,id='dev1-1',ts=datetime.now(timezone.utc).isoformat())
            self.assertEqual(a.reward(row)['balance'],11)
            self.assertTrue(a.reward(row)['duplicate'])
            self.assertEqual(a.reward(dict(row,id='dev2-1'))['balance'],12)
            with self.assertRaises(ValueError): a.reward(dict(row,id='historical',ts='2000-01-01T00:00:00Z'))
            self.assertFalse(Devices(w).authorized('milo',u))
            for i,game in enumerate(('lumi-chatgpt','piano','mini4wd','dino-world','future-game')):
                self.assertEqual(a.reward(dict(row,id='all-'+str(i),game=game))['balance'],13+i)
            for invalid in ('unknown','', '../private',None):
                with self.assertRaises(ValueError): a.reward(dict(row,id='invalid',game=invalid))
            with self.assertRaises(ValueError): a.reward(dict(row,id='wrong',correct=False))

