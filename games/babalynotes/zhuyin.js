/* Zhuyin on every Chinese character. Screens mark lesson text themselves with class "zh"; everything else that shows Chinese
   (buttons, pictures, pop-ups, the password screen, the shared voice chooser) is caught here as it appears.
   The Bpmf Huninn font draws the zhuyin to the right of each character. */
const Zh = (() => {
  const RUN = /[㐀-鿿][㐀-鿿，。！？、：；「」《》…]*/g, SVG = 'http://www.w3.org/2000/svg';
  // content.js knows more readings than the dictionary, but it is locked until the password is typed.
  const read = t => typeof z === 'function' ? z(t) : window.OFPZhuyinFix ? OFPZhuyinFix.transform(t, 'Huninn').text : t;
  function wrap(node) {
    const p = node.parentNode, t = node.nodeValue; if (!p || !p.closest || t.search(RUN) < 0 || p.closest('.zh,script,style,title,textarea,option')) return;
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
    const all = [...new Set(t.match(/[㐀-鿿]/g))].sort();
    for (let i = 0; i < all.length; i += 12) try { await document.fonts.load('30px "Bpmf Huninn"', all.slice(i, i + 12).join('')); } catch (e) {}
  }
  return { mark, warm };
})();
