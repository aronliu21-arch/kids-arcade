// Drawings for the manga look: panels, stage icons, the boss and the science experiments.
const at = (x, y, w, h, e = '') => `position:absolute;left:${x}px;top:${y}px;${w ? `width:${w}px;` : ''}${h ? `height:${h}px;` : ''}${e}`;
const img = (n, style, cls = '') => `<img class="${cls}" src="art/${n}" alt="" draggable="false" style="${style}">`;
const poly = (p, w, h, t) => p.map(([x, y]) => `${x + (x < w / 2 ? t : -t)}px ${y + (y < h / 2 ? t : -t)}px`).join(',');
const panel = (x, y, w, h, p, bg, inner, attr = '') => {
  const tag = attr ? 'button' : 'div';
  return `<${tag} ${attr} style="${at(x, y, w, h)}border:0;text-align:left;background:#111;clip-path:polygon(${poly(p, w, h, 0)})"><span style="${at(0, 0, w, h)}display:block;overflow:hidden;background:${bg};clip-path:polygon(${poly(p, w, h, 6)})">${inner}</span></${tag}>`;
};
const rays = (x, y) => `repeating-conic-gradient(from 0deg at ${x} ${y},#111 0 1.2deg,#fff 1.2deg 6deg)`;
const dots = 'radial-gradient(#111 27%,transparent 29%) 0 0/9px 9px #fff';
const svg = (w, h, inner, style = '') => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="${style}" aria-hidden="true">${inner}</svg>`;
const L = 'stroke="#111" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"';

const BOSS = `<path d="M52 366C10 300 30 190 84 150L70 62l66 48L200 20l64 90 66-48-14 88c54 40 74 150 32 216-20 26-52-4-74 12-24 18-46-8-74 6-28-14-50 12-74-6-22-16-54 14-74-12z" fill="#111"/><path d="M96 108l28 22 76-76 76 76 28-22-10 52H106z" fill="#ffd400" ${L}/><circle cx="200" cy="124" r="13" fill="#fff" ${L}/><path d="M92 206l82 34q-10 40-46 36-34-8-36-70zM308 206l-82 34q10 40 46 36 34-8 36-70z" fill="#fff"/><circle cx="142" cy="250" r="11" fill="#111"/><circle cx="258" cy="250" r="11" fill="#111"/><path d="M112 304q88 34 176 0-10 62-88 62t-88-62z" fill="#fff"/><path d="M116 306l22 28 20-20 20 26 22-24 22 24 20-26 20 20 22-28" fill="none" stroke="#111" stroke-width="8" stroke-linejoin="round"/>`;

const ENGINE = svg(200, 170, `<path d="M20 66h96v70H20zM108 14h70v122h-70z" fill="#fff" ${L}/><path d="M124 32h38v40h-38zM36 26h26v40H36zM4 136h20v14z" fill="#111"/><circle cx="50" cy="142" r="21" fill="#ffd400" ${L}/><circle cx="98" cy="142" r="21" fill="#ffd400" ${L}/><circle cx="152" cy="142" r="21" fill="#ffd400" ${L}/>`, 'flex:none;margin-bottom:-26px');

// Experiments: drawn before (on = false) and after (on = true) the child guesses.
const T = (x, y, s, t, a = '') => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" font-weight="900" font-family="'Noto Sans TC',sans-serif" ${a}>${t}</text>`;
const FIG = {
  magnet(on) {
    const m = (x, a, b, ca, cb) => `<g transform="translate(${x} 150)"><path d="M0 0h96v84H0z" fill="${ca}" ${L}/><path d="M96 0h96v84H96z" fill="${cb}" ${L}/>${T(48, 58, 46, a, `fill="${ca === '#111' ? '#fff' : '#111'}"`)}${T(144, 58, 46, b, `fill="${cb === '#111' ? '#fff' : '#111'}"`)}</g>`;
    return m(on ? 12 : 70, 'S', 'N', '#fff', '#111') + m(on ? 348 : 288, 'N', 'S', '#111', '#fff') + (on ? `<path d="M256 192h-36M296 192h36M232 178l-14 14 14 14M320 178l14 14-14 14" fill="none" stroke="#ffd400" stroke-width="12"/><path d="M256 192h-36M296 192h36M232 178l-14 14 14 14M320 178l14 14-14 14" fill="none" stroke="#111" stroke-width="5"/>` : T(276, 110, 70, '?'));
  },
  circuit(on) {
    return `<path d="M130 290H90V90h150M320 90h140v200H330" fill="none" stroke="#111" stroke-width="9"/><path d="M130 256h200v68H130z" fill="#ffd400" ${L}/><path d="M330 274h16v32h-16z" fill="#111"/>${T(168, 306, 40, '−')}${T(300, 306, 40, '+')}<circle cx="240" cy="90" r="10" fill="#111"/><circle cx="320" cy="90" r="10" fill="#111"/><path d="M240 90l66-46" stroke="#111" stroke-width="10" stroke-linecap="round"/><circle cx="460" cy="180" r="46" fill="${on ? '#d8d8d8' : '#fff'}" ${L}/><path d="M440 196l10-28 10 20 10-20 10 28" fill="none" stroke="#111" stroke-width="5"/>` + (on ? T(280, 210, 34, '電過不去') : T(280, 214, 64, '?'));
  },
  refract(on) {
    return `<path d="M170 60v270q0 16 16 16h180q16 0 16-16V60" fill="none" ${L}/><path d="M174 160h204v168q0 14-12 14H186q-12 0-12-14z" fill="#d9d9d9"/><path d="M174 160h204" ${L}/>${on ? `<path d="M404 20 304 160" stroke="#111" stroke-width="26"/><path d="M402 24 306 158" stroke="#ffd400" stroke-width="13"/><path d="M270 162 214 322" stroke="#111" stroke-width="26"/><path d="M269 166 217 318" stroke="#ffd400" stroke-width="13"/>` : `<path d="M404 20 304 156" stroke="#111" stroke-width="26"/><path d="M402 24 308 152" stroke="#ffd400" stroke-width="13"/>${T(274, 280, 80, '?')}`}`;
  },
  coil(on) {
    const n = on ? 9 : 4, clip = (x, y) => `<path d="M${x} ${y}v26a9 9 0 0 0 18 0v-32a6 6 0 0 0-12 0v26" fill="none" stroke="#111" stroke-width="4"/>`;
    return `<path d="M90 130h330l34 24-34 24H90zM70 112h24v84H70z" fill="#d9d9d9" ${L}/>${Array.from({ length: n }, (_, i) => `<path d="M${130 + i * 28} 122q18 32 0 64" fill="none" stroke="#111" stroke-width="16"/><path d="M${130 + i * 28} 122q18 32 0 64" fill="none" stroke="#ffd400" stroke-width="8"/>`).join('')}<path d="M130 122V50M${130 + (n - 1) * 28} 122V50" stroke="#111" stroke-width="7"/>${on ? [398, 420, 442, 408, 432].map((x, i) => clip(x, 190 + (i > 2 ? 44 : 0))).join('') + T(200, 290, 36, '吸得更多！') : clip(424, 192) + T(240, 290, 70, '?')}`;
  },
  layers(on) {
    return `<path d="M40 110q120-50 240 0t228-10v70q-110 40-228 10t-240 0z" fill="#fff" ${L}/><path d="M40 180q120-30 240 0t228-10v70q-110 40-228 10t-240 0z" fill="#d9d9d9" ${L}/><path d="M40 250q120-30 240 0t228-10v96H40z" fill="${on ? '#ffd400' : '#777'}" ${L}/><path d="M120 292q30-24 56 0-26 24-56 0zm-14-12 14 12-14 12" fill="#fff" stroke="#111" stroke-width="5"/>` + (on ? T(340, 312, 40, '最老') : T(276, 80, 60, '?'));
  },
  drum(on) {
    const r = on ? [[150, 70], [200, 40], [254, 78], [300, 34], [350, 66], [390, 48]] : [[160, 140], [200, 146], [250, 140], [300, 146], [350, 140], [390, 146]];
    return `<path d="M120 160v130q154 60 308 0V160" fill="#ffd400" ${L}/><path d="M120 190l50 118 52-90 52 106 52-106 52 90 50-118" fill="none" ${L}/><ellipse cx="274" cy="160" rx="154" ry="34" fill="#fff" ${L}/>${r.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="6" fill="#111"/>`).join('')}${on ? '<path d="M150 100v26M254 106v22M350 96v28M60 130q-20 36 0 72M488 130q20 36 0 72" stroke="#111" stroke-width="6" fill="none"/>' : T(274, 100, 70, '?')}<path d="M500 20 ${on ? '420 150' : '440 90'}" stroke="#111" stroke-width="14" stroke-linecap="round"/>`;
  },
  paper(on) {
    return `<circle cx="96" cy="170" r="66" fill="#fff" ${L}/><path d="M118 150v14" ${L}/><path d="M150 184q24 2 26 12-14 10-34 6" fill="#fff" ${L}/>${on ? `<path d="M190 206q150-20 300-60l8 30q-150 40-306 58z" fill="#ffd400" ${L}/>` : `<path d="M190 206q120-6 170 120l-34 14q-40-104-136-106z" fill="#ffd400" ${L}/>${T(440, 270, 80, '?')}`}<path d="M210 150h150M230 120h180M210 90h130" stroke="#111" stroke-width="7" stroke-linecap="round"/><path d="M350 138l16 12-16 12M400 108l16 12-16 12" fill="none" ${L}/>`;
  },
  shadow(on) {
    const hand = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 50v-44q-30-14-26-24 10-10 26 6v-52q8-12 16 0v36-46q8-12 16 0v46-38q8-12 16 0v42-26q8-10 14 0v52q0 34-20 48z" fill="${f}" ${f === '#fff' ? L : ''}/></g>`;
    return `<path d="M20 150h54l30-34v112l-30-34H20z" fill="#ffd400" ${L}/><path d="M110 130 ${on ? '430 20M110 216 430 340' : '430 70M110 216 430 290'}" stroke="#111" stroke-width="4" stroke-dasharray="12 10"/><path d="M436 14h96v340h-96z" fill="#fff" ${L}/>${hand(on ? 186 : 290, 176, .9, '#fff')}${on ? hand(484, 180, 1.500, '#111') : T(484, 206, 70, '?')}`;
  },
};
