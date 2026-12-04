"""HTTP-server adapter: call only for same-origin POST /api/baba-wallet.
The caller must reject cross-origin requests and cap body size, rate-limit attempts,
and serve admin.html only on a trusted network. Never expose this through public Pages.
"""
import hmac
from baba_wallet import KIDS

def admin_request(wallet, body, password):
    if not password or not isinstance(body,dict) or not isinstance(body.get("pin"),str):
        return 403, {"ok":False,"error":"Unauthorized"}
    if not hmac.compare_digest(body["pin"].encode(),password.encode()):
        return 403, {"ok":False,"error":"Unauthorized"}
    try:
        if body.get("action")=="adjust":
            mode=body.get("mode")
            if mode not in ("add","deduct","set"): raise ValueError("Invalid adjustment")
            wallet.change(body.get("kid"),mode,body.get("amount"),body.get("reason"),body.get("id"))
        elif body.get("action")!="read": raise ValueError("Unknown action")
        return 200, {"ok":True,"wallets":[wallet.snapshot(k) for k in KIDS]}
    except ValueError as exc:
        return 400, {"ok":False,"error":str(exc)}
