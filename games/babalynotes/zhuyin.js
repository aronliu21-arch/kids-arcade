/* Zhuyin on every Chinese character. Screens mark lesson text themselves with class "zh"; everything else that shows Chinese
   (buttons, pictures, pop-ups, the password screen, the shared voice chooser) is caught here as it appears.
   The Bpmf Huninn font draws the zhuyin to the right of each character. */
const Zh = (() => {
  const RUN = /[㐀-鿿][㐀-鿿，。！？、：；「」《》…]*/g, SVG = 'http://www.w3.org/2000/svg';
  // content.js knows more readings than the dictionary, but it is locked until the password is typed.
  const read = t => typeof z === 'function' ? z(t) : window.OFPZhuyinFix ? plain(OFPZhuyinFix.transform(t, 'Huninn').text) : t;
  /* The font keeps second and third readings behind invisible selectors (U+E01E0 and up). Safari on the iPad drops those when a font comes
     in parts, and the character lost its zhuyin. readings.woff2 (made by altfont.py) has each of them as a character of its own, in this order. */
  const NONE = '唹坶墫岨嶬昮梡櫑氕縡罧耡耩莚醭鋺鑈阽靃鞁鞔餤鷏', ALT = new Map(), D = window.OFPZhuyinFixData; // NONE: characters whose other readings the font does not draw
  { let i = 0; for (const [c, r] of Object.entries(D ? D.V.Huninn : {})) for (let n = 1; n < r.length; n++, i++) if (!NONE.includes(c)) ALT.set(c + String.fromCodePoint(0xE01E0 + n), String.fromCharCode(0xE800 + i)); }
  const plain = t => t.replace(/[\uE000-\uE01F]/g, c => String.fromCharCode(c.charCodeAt(0) + 0xE00)).replace(/([^\u{E01E0}-\u{E01EF}])([\u{E01E0}-\u{E01EF}])/gu, (s, c) => ALT.get(s) || c);
  function wrap(node) {
    const p = node.parentNode; let t = node.nodeValue; const q = plain(t); if (q !== t && p && !/^(SCRIPT|STYLE)$/i.test(p.nodeName)) t = node.nodeValue = q; if (!p || !p.closest || t.search(RUN) < 0 || p.closest('.zh,script,style,title,textarea,option')) return;
    const svg = p.namespaceURI === SVG, out = document.createDocumentFragment(); let at = 0;
    for (const m of t.matchAll(RUN)) {
      if (m.index > at) out.append(t.slice(at, m.index));
      const e = svg ? document.createElementNS(SVG, 'tspan') : document.createElement('span'); e.setAttribute('class', 'zh auto'); e.innerHTML = read(m[0]); out.append(e); at = m.index + m[0].length;
    }
    if (at < t.length) out.append(t.slice(at)); p.replaceChild(out, node);
  }
  function mark(root) {
    if (root.nodeType === 3) return wrap(root); if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; for (let n; (n = w.nextNode());) list.push(n); list.forEach(wrap);
  }
  // Marked text sits inside .zh, which is skipped, so this never answers its own changes.
  new MutationObserver(ms => ms.forEach(m => m.type === 'characterData' ? wrap(m.target) : m.addedNodes.forEach(mark))).observe(document.body, { childList: true, subtree: true, characterData: true });
  mark(document.body);
  // The font comes in 106 small files. Fetch the ones this text needs ahead of time, a few at a time (GitHub Pages limits bursts).
  async function warm(t) {
    try { await document.fonts.load('30px "BN Readings"', '\uE800'); } catch (e) {}
    const all = [...new Set(t.match(/[㐀-鿿]/g))].sort();
    for (let i = 0; i < all.length; i += 12) try { await document.fonts.load('30px "Bpmf Huninn"', all.slice(i, i + 12).join('')); } catch (e) {}
  }
  return { mark, warm, plain };
})();
