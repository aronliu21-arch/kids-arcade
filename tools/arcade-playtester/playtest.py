#!/usr/bin/env python3
"""Kids Arcade local playtester. No microphone input, no report uploads."""
import argparse
import datetime as dt
import json
import re
import time
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

BASE = "https://aronliu21-arch.github.io/kids-arcade/"
SIZES = {"iphone-portrait": (393, 660), "iphone-landscape": (750, 340),
         "ipad-landscape": (1180, 820), "macbook": (1280, 800)}
VERSION = "1.1"
# v2.5 sets a 200ms input guard when the narration finishes; the test API
# reports hold=false immediately, before that guard expires.
INPUT_GUARD_MS = 260

def game_url(value):
    if value.startswith(BASE):
        path = urlsplit(value).path.removeprefix("/kids-arcade/")
    elif "://" in value:
        raise ValueError("Only Kids Arcade GitHub Pages URLs are supported.")
    else:
        path = value.strip("/")
        if "/" not in path:
            path = "games/lab/" + path
    path = path.removesuffix("/index.html").strip("/")
    if not re.fullmatch(r"games/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+", path):
        raise ValueError("Use a game name, games/... folder, or Kids Arcade URL.")
    return BASE + path + "/?kid=tester"

def safe_url(value):
    u = urlsplit(value)
    return urlunsplit((u.scheme, u.netloc, u.path, "", ""))

def state(page):
    return page.evaluate("() => window.__test?.state?.() ?? null") or {}

def check(report, label, status, **detail):
    report["checks"].append({"check": label, "status": status, **detail})
    print(f"  [{status.upper()}] {label}", flush=True)

def wait_for(page, predicate, seconds=20):
    deadline = time.monotonic() + seconds
    s = {}
    while time.monotonic() < deadline:
        s = state(page)
        if predicate(s):
            return s
        page.wait_for_timeout(80)
    raise TimeoutError("Game state did not reach expected condition within %.1fs; last state: %s" % (seconds, json.dumps(s, ensure_ascii=False)))

def ready(s):
    q = s.get("q") or {}
    return q.get("tap") and not q.get("hold") and not q.get("lock")

def indices(s):
    q = s["q"]
    # Level 1 tests only one target, which is identical to the displayed symbol.
    if len(q["left"]) != 1:
        raise ValueError("Expected a single-target question.")
    expected = q["left"][0]
    signs = q["signs"]
    if signs.count(expected) != 1:
        raise ValueError("Cannot map the target to exactly one displayed choice.")
    good = signs.index(expected) + 1
    bad = next((i + 1 for i, v in enumerate(signs) if v != expected), None)
    if bad is None:
        raise ValueError("No distractor.")
    return good, bad

def layout(page, name, report):
    data = page.evaluate("""() => {
      const root = document.documentElement, body = document.body;
      const visible = e => e.getClientRects().length &&
        getComputedStyle(e).visibility !== 'hidden' && !!e.offsetWidth && !!e.offsetHeight;
      const small = [...document.querySelectorAll('button, [role=button], input[type=button]')]
        .filter(visible).map(e => {const r=e.getBoundingClientRect();return {
          label:(e.getAttribute('aria-label')||e.textContent||e.id||'button').trim().slice(0,60),
          w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.x),y:Math.round(r.y)
        }}).filter(r=>r.w<48||r.h<48);
      const outside = [...document.querySelectorAll('button, [role=button]')].filter(visible)
        .map(e=>{const r=e.getBoundingClientRect(); return {label:(e.getAttribute('aria-label')||e.textContent||e.id||'button').trim().slice(0,60),x:r.x,y:r.y,right:r.right,bottom:r.bottom}})
        .filter(r=>r.x < -2 || r.y < -2 || r.right > innerWidth+2 || r.bottom > innerHeight+2);
      const v=document.querySelector('#kaVer');
      return {width:innerWidth,height:innerHeight,scrollW:Math.max(root.scrollWidth,body?.scrollWidth||0),
        scrollH:Math.max(root.scrollHeight,body?.scrollHeight||0),version:v?.dataset.v||v?.textContent||null,
        versionVisible:!!v&&!!visible(v),small,outside};
    }""")
    fits = data["scrollW"] <= data["width"] + 2 and data["scrollH"] <= data["height"] + 2 and not data["outside"]
    check(report, f"{name}: initial layout fits", "pass" if fits else "fail", measured=data)
    check(report, f"{name}: version badge", "pass" if data["version"] and data["versionVisible"] else "warn")
    check(report, f"{name}: visible 48px DOM controls", "warn" if data["small"] else "pass",
          undersized=data["small"], note="Canvas hitboxes not measured.")

def attach(page, report):
    events = report["events"]
    def add(kind, detail):
        if len(events) < 300:
            events.append({"kind": kind, "detail": str(detail)[:500]})
    page.on("pageerror", lambda err: add("pageerror", err))
    page.on("console", lambda msg: add("console-error", msg.text) if msg.type == "error" else None)
    page.on("requestfailed", lambda r: add("request-canceled" if "ABORTED" in (r.failure or "") else "request-failed",
                                          f"{r.resource_type} {safe_url(r.url)} {r.failure}"))
    page.on("response", lambda r: add("http-error", f"{r.status} {r.request.resource_type} {safe_url(r.url)}") if r.status >= 400 else None)

def new_page(browser, size, report, url, name):
    w, h = size
    context = browser.new_context(viewport={"width": w, "height": h}, has_touch=True,
                                  service_workers="block", locale="zh-TW")
    # No credentials, no microphone permission. Block non-idempotent telemetry/writes.
    context.route("**/*", lambda route: route.abort() if route.request.method not in ("GET", "HEAD", "OPTIONS") else route.continue_())
    # Block actual camera/microphone capture if any game tries to start it.
    context.add_init_script("""(() => {
      const denied = () => new DOMException('Capture disabled by local playtester', 'NotAllowedError');
      if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => Promise.reject(denied());
      for (const C of [window.SpeechRecognition, window.webkitSpeechRecognition]) {
        if (C) C.prototype.start = () => { throw denied(); };
      }
    })()""")
    try:
        page = context.new_page()
        attach(page, report)
        start = time.monotonic()
        res = page.goto(url, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_timeout(850)
        check(report, name + ": page load", "pass" if res and res.ok else "fail",
              elapsed_ms=round((time.monotonic()-start)*1000), http_status=res.status if res else None)
        return context, page
    except Exception:
        context.close()
        raise

def next_question(page, timeout=45, previous=None):
    deadline = time.monotonic() + timeout
    moved = previous is None
    while time.monotonic() < deadline:
        s = state(page)
        if previous is not None and ((not s.get("q")) or s.get("step") != previous.get("step") or
                                     (s.get("q") or {}).get("left") != (previous.get("q") or {}).get("left")):
            moved = True
        if s.get("fork"):
            page.locator("#fr" if s.get("spark") == 1 else "#fl").tap(timeout=3000)
        elif s.get("dec"):
            page.locator("#dy").tap(timeout=3000)
        elif ready(s) and moved and len(s["q"]["left"]) == 1:
            page.wait_for_timeout(INPUT_GUARD_MS)
            after = state(page)
            if ready(after) and after.get("step") == s.get("step") and after["q"]["left"] == s["q"]["left"] and after["q"]["tryNo"] == s["q"]["tryNo"]:
                return after
        page.wait_for_timeout(120)
    raise TimeoutError("No single-target playable question within %ds." % timeout)

def voice_blaster(browser, url, report, out):
    context, page = new_page(browser, SIZES["iphone-portrait"], report, url, "Voice Blaster gameplay")
    try:
        page.locator("#ui .go").tap(timeout=12000)
        page.locator('.md[data-m="tap"]').tap()
        layout(page, "Voice Blaster map", report)
        page.locator('.ms[data-i="0"]').tap()
        start = time.monotonic()
        q1 = next_question(page)
        check(report, "First playable question", "pass", elapsed_ms=round((time.monotonic()-start)*1000), state=q1)
        good, _ = indices(q1)
        before = q1["pts"]
        t = time.monotonic()
        page.keyboard.press(str(good))
        s = wait_for(page, lambda s: s.get("pts",0)>before, 3)
        check(report, "Correct answer rewards score (actual keyboard input)", "pass",
              before=before, after=s["pts"], response_ms=round((time.monotonic()-t)*1000))
        q2 = next_question(page, previous=q1)
        good, bad = indices(q2)
        before = q2["pts"]
        t = time.monotonic()
        page.keyboard.press(str(bad))
        miss = wait_for(page, lambda s: (s.get("q") or {}).get("tryNo") == 2, 3)
        check(report, "Wrong answer deducts one star", "pass" if miss["pts"] == max(0,before-1) else "fail",
              before=before, after=miss["pts"], response_ms=round((time.monotonic()-t)*1000))
        for _ in range(5):
            page.keyboard.press(str(good))
        early = state(page)
        check(report, "Rapid repeat key presses immediately after miss do not earn points",
              "pass" if early.get("pts") == miss["pts"] and (early.get("q") or {}).get("left") == miss["q"]["left"] else "fail",
              before=miss["pts"], after=early.get("pts"))
        t = time.monotonic()
        retry = wait_for(page, ready, 20)
        page.wait_for_timeout(INPUT_GUARD_MS)
        retry = state(page)
        if not ready(retry) or retry["q"]["tryNo"] != 2:
            raise ValueError("Retry changed before the post-prompt input guard expired.")
        check(report, "Wrong-answer retry becomes playable", "pass",
              elapsed_ms=round((time.monotonic()-t)*1000))
        good,_ = indices(retry)
        page.keyboard.press(str(good))
        fixed = wait_for(page, lambda s: not (s.get("q") or {}).get("left"), 3)
        check(report, "Corrected guess earns no extra stars", "pass" if fixed.get("pts") == miss["pts"] else "fail",
              before=miss["pts"], after=fixed.get("pts"))
        page.screenshot(path=str(out/"voice-blaster-gameplay.png"))
    except Exception as exc:
        check(report, "Voice Blaster gameplay sequence", "blocked", reason=str(exc))
        try: page.screenshot(path=str(out/"voice-blaster-gameplay-blocked.png"))
        except Exception: pass
    finally:
        context.close()
    # Fresh context: examine the doors ONLY. Never press a microphone/record button.
    for label, level, expected in [("Symbol enrollment", 0, "sym"), ("Blending Say mode", 3, "mic")]:
        context, page = new_page(browser, SIZES["iphone-portrait"], report, url, label)
        try:
            page.locator("#ui .go").tap(timeout=12000)
            page.locator('.md[data-m="say"]').tap()
            if state(page).get("screen") != "map":
                check(report,label,"blocked",reason="Browser capability gate",state=state(page))
                continue
            page.locator(f'.ms[data-i="{level}"]').tap()
            s = state(page)
            check(report,label+" requires explicit voice/tap choice","pass" if s.get("screen")==expected else "fail",state=s)
            page.screenshot(path=str(out/(label.lower().replace(" ","-")+".png")))
        except Exception as exc:
            check(report,label,"blocked",reason=str(exc))
        finally:
            context.close()
    for label in ["Real enrollment/back/re-record/recognition accuracy", "Microphone and actual Say gameplay",
                  "Pronunciation of 鱷魚 and other clips", "Enemy speed / animation on device", "Physical iPhone Safari and offline"]:
        check(report,label,"not-tested",reason="Requires human/device test; not simulated.")

def write_report(report, out):
    (out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    lines = ["# Kids Arcade playtest", "", f"Game: {report['url']}", f"Tool: v{VERSION} | {report['timestamp']}",
             f"Browser: {report.get('browser','Not launched')}", "",
             "Fresh Chrome contexts, tester profile, no microphone interaction, service workers and capture APIs blocked. Non-GET/HEAD/OPTIONS requests blocked.",
             "PASS covers only stated assertions. WARN is a review flag. BLOCKED/NOT-TESTED are not passes.", "",
             "## Checks"]
    for c in report["checks"]:
        detail = {k:v for k,v in c.items() if k not in ("check","status")}
        lines.append(f"- **{c['status'].upper()}** — {c['check']}: " + json.dumps(detail,ensure_ascii=False))
    lines += ["","## Browser events (including possible blocked telemetry or canceled requests)"]
    lines += [f"- {x['kind']}: {x['detail']}" for x in report["events"]] or ["- None observed."]
    lines += ["","## Limits","No real speech recognition, auditory review, offline cache or physical iPhone Safari validation. Generic games receive initial-screen smoke checks only.", ""]
    (out/"report.md").write_text("\n".join(lines),encoding="utf-8")
    print(f"\nReport saved locally: {out/'report.md'}\nJSON: {out/'report.json'}",flush=True)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--game",default="voice-blaster",help="Game slug, games/... folder, or live URL")
    p.add_argument("--headless",action="store_true",help="Run without displaying Chrome")
    p.add_argument("--browser",choices=["chrome","chromium"],default="chrome")
    p.add_argument("--smoke-only",action="store_true",help="Only check opening screens")
    p.add_argument("--self-test",action="store_true")
    p.add_argument("--out",type=Path,default=Path.home()/"Downloads"/"KidsArcade-Playtests")
    args=p.parse_args()
    if args.self_test:
        assert game_url("voice-blaster")==BASE+"games/lab/voice-blaster/?kid=tester"
        assert game_url(BASE+"games/lab/voice-blaster/index.html?kid=other")==game_url("voice-blaster")
        assert indices({"q":{"left":["ㄅ"],"signs":["ㄆ","ㄅ","ㄇ"]}})==(2,1)
        try: game_url("https://example.com")
        except ValueError: pass
        else: raise AssertionError("Foreign URL accepted")
        assert not ready({"q":{"tap":True,"hold":True}})
        print("Self-test passed (URL, state and choice mapping).")
        return 0
    try: url=game_url(args.game)
    except ValueError as exc: p.error(str(exc))
    now=dt.datetime.now().astimezone()
    out=args.out.expanduser()/f"{now:%Y%m%d-%H%M%S}-{urlsplit(url).path.strip('/').split('/')[-1]}"
    out.mkdir(parents=True,exist_ok=True)
    report={"tool_version":VERSION,"url":url,"timestamp":now.isoformat(),"checks":[],"events":[]}
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel="chrome" if args.browser=="chrome" else None,headless=args.headless)
            report["browser"]=args.browser+" "+browser.version
            try:
                for label,size in SIZES.items():
                    print(f"Checking {label} {size}...",flush=True)
                    context=None
                    try:
                        context,page=new_page(browser,size,report,url,label)
                        layout(page,label,report)
                        page.screenshot(path=str(out/(label+".png")))
                    except Exception as exc: check(report,label,"blocked",reason=str(exc))
                    finally:
                        if context: context.close()
                if url==game_url("voice-blaster") and not args.smoke_only:
                    voice_blaster(browser,url,report,out)
                else:
                    check(report,"Game-specific gameplay","not-tested",reason="Smoke-only or no adapter yet")
            finally: browser.close()
    except Exception as exc:
        check(report,"Browser test run","blocked",reason=str(exc))
    finally:
        write_report(report,out)
    return 1 if any(c["status"] in ("fail","blocked") for c in report["checks"]) or any(e["kind"]=="pageerror" for e in report["events"]) else 0

if __name__=="__main__":
    raise SystemExit(main())
