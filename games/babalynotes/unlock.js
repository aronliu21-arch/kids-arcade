/* The lessons are encrypted (lessons.json): AES-256-GCM with a key made from the family password by PBKDF2.
   There is no password, hint or readable lesson text in this repo. The device keeps the finished key, not the password. */
{
  const $ = s => document.querySelector(s), KEY = 'babalynotes.key', raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const kid = document.documentElement.dataset.kid;
  const script = src => new Promise((yes, no) => { const e = document.createElement('script'); e.src = src; e.onload = yes; e.onerror = () => no(new Error('load')); document.body.append(e); });
  const box = fetch('lessons.json?v=' + $('#kaVer').dataset.v, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('load'); return r.json(); });
  box.catch(() => {});
  async function open(bytes) {
    const b = await box, k = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['decrypt']);
    const text = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw(b.iv), additionalData: new TextEncoder().encode(kid) }, k, raw(b.data)));
    const shared = f => script('../babalynotes/' + f + '?v=' + $('#kaVer').dataset.v);
    await shared('art.js');
    const e = document.createElement('script'); e.textContent = text; document.body.append(e);
    await shared('report.js'); await shared('app.js');
    $('#lock').remove(); Zh.warm(JSON.stringify(LESSONS)); Strokes.warm(new Set([LESSONS[kid], ...(LESSONS[kid].packs || [])].flatMap(l => l.write.map(w => w.c)).concat(LESSONS[kid].me ? [...LESSONS[kid].me.n] : []).sort()));
  }
  async function derive(words) {
    const b = await box, k = await crypto.subtle.importKey('raw', new TextEncoder().encode(words), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: raw(b.salt), iterations: b.iter }, k, 256));
  }
  const say = (t, busy) => { $('#lockMsg').textContent = t; $('#lockGo').disabled = !!busy; };
  const why = e => e && e.name === 'OperationError' ? '密碼不對，再看一次。 That isn’t it. Check each word.' : '需要網路。 Connect to Wi-Fi, then reload the page.';
  $('#lockForm').addEventListener('submit', async e => {
    e.preventDefault(); const words = $('#lockIn').value.toLowerCase().replace(/[^a-z]+/g, ' ').trim(); if (!words) return;
    say('打開中… Opening…', true);
    try { const bytes = await derive(words); await open(bytes); try { localStorage.setItem(KEY, btoa(String.fromCharCode(...bytes))); } catch (er) {} }
    catch (er) { say(why(er)); }
  });
  (async () => {
    let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved) try { return await open(raw(saved)); } catch (e) { if (e.name !== 'OperationError') { $('#lock').hidden = false; return say(why(e)); } }
    $('#lock').hidden = false;
  })();
}
