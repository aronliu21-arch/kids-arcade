/* Kids Arcade: remote sign-out for the Baba code.
   The family's Apps Script keeps one time, signoutAt. It moves forward when the parent presses
   "Sign out all devices" or changes the code. Each device compares it with its own copy; when the
   server's is newer it forgets the saved code hash and fires "ka-signout" on window.
   The code itself is only ever checked on the server. It is never written in this file. */
(function () {
  "use strict";
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbwrTV9-YyjNl4MhkiAaOho-kIm30yp65u2ea_cO44sm8pr1_bEqYYzsSf6FSqs3O5z6/exec";
  var AT = "ka-signout-at", HASH = "ka-owner-pin", n = 0;
  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function call(view, pin, cb) {
    var name = "_kaSess" + Date.now() + "_" + (++n), s = document.createElement("script"), done = false;
    function end(d) { if (done) return; done = true; window[name] = function () {}; s.remove(); cb(d); }
    window[name] = end;
    s.onerror = function () { end({ ok: false, error: "net" }); };
    s.onload = function () { end({ ok: false, error: "old" }); }; // script on Google not updated yet
    setTimeout(function () { end({ ok: false, error: "slow" }); }, 25000);
    s.src = ENDPOINT + "?view=" + view + (pin ? "&pin=" + encodeURIComponent(pin) : "") + "&callback=" + name + "&t=" + Date.now();
    document.head.appendChild(s);
  }
  function apply(at) {
    at = Number(at) || 0;
    if (!at || at <= (Number(get(AT)) || 0)) return false;
    set(AT, String(at)); set(HASH, null);
    window.dispatchEvent(new Event("ka-signout"));
    return true;
  }
  function check() { if (!document.hidden && navigator.onLine !== false) call("session", "", function (d) { if (d && d.ok) apply(d.signoutAt); }); }
  window.KASession = { call: call, apply: apply, check: check };
  check();
  setInterval(check, 60000);
  document.addEventListener("visibilitychange", check);
})();
