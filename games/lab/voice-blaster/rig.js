/* Moving monsters: each picture is a soft mesh, and "bones" bend parts of it (wings, arms, legs, tails, jaws).
   Bone = [joint x, joint y, tip x, tip y, reach, swing in degrees, speed, phase]. Coordinates run 0-10 across the picture.
   move: "walk" (steps), "fly" (hovers), "ooze" (squashes), "float" (drifts). To add a monster, add its picture and one line here. */
"use strict";
const RIGS = {
  "m-slime": {move: "ooze", b: [[4, 6, .8, 8.6, 2, 9, 1, 0], [6, 6, 9.2, 8.6, 2, -9, 1, .6], [5, 5, 5, .4, 2.6, 7, .7, 0]]},
  "m-bat": {move: "fly", b: [[3.6, 5.2, .4, 6, 2.1, 34, 2.4, 0], [6.6, 5.2, 9.6, 6, 2.1, -34, 2.4, 0], [3.9, 3, 2.8, .5, 1.1, 9, 1, 0], [6.4, 3, 7.7, .5, 1.1, -9, 1, .5], [4.3, 8.6, 4, 9.9, .6, 18, 1.2, 0], [5.8, 8.6, 6, 9.9, .6, -18, 1.2, .8]]},
  "m-ghost": {move: "float", b: [[2.6, 4.6, .6, 4, 1.1, 30, 1.2, 0], [7.8, 4.4, 9.6, 4.2, 1.1, -30, 1.2, .5], [4.6, 7, 4, 9.8, 1.8, 15, .9, 0], [2.6, 6.6, .5, 7.6, 1.1, 14, .9, 1], [7, 6.4, 7.6, 8.2, 1.1, -12, .9, 1.6]]},
  "m-minion": {move: "walk", b: [[3, 4.8, .4, 4.6, 1.1, 26, 2, 0], [7, 4.8, 9.4, 4.6, 1.1, -26, 2, 0], [3, 6, 1.4, 6.7, .8, 32, 1, 0], [7, 6, 8.2, 6.8, .7, -32, 1, 3.1], [7.2, 8, 9.2, 6.6, .9, 18, 1.3, 0], [3.7, 1.9, 1.6, 1.5, .8, 11, 1.4, 1], [6.5, 1.9, 8.2, 1.5, .8, -11, 1.4, 1]], legs: [[4, 8.2, 3.6, 9.7, 1.1], [6.2, 8.2, 6.3, 9.7, 1.1]]},
  "m-healer": {move: "walk", b: [[7.3, 6.2, 8.1, 1.8, 1.7, 11, 1, 0], [2.4, 6.6, .9, 6.3, .8, 34, 1.4, 0], [4.5, 4, 4, .3, 2.4, 7, .8, 0]], legs: [[4, 8.8, 3.7, 9.8, .9], [6, 8.8, 6.2, 9.8, .9]]},
  "m-bomber": {move: "walk", b: [[7.4, 6, 8.4, 3, 1.7, 17, 1.2, 0], [2.4, 6, 1, 7.2, 1.2, 34, 1.2, 1], [2.4, 2.6, 1.7, 1.3, .8, 8, 1.6, 0], [6.4, 2.4, 6.8, 1.2, .8, -8, 1.6, 0]], legs: [[3.4, 8.3, 2.6, 9.7, 1.2], [6.2, 8.3, 6.2, 9.7, 1.2]]},
  "m-knight": {move: "walk", b: [[2.8, 6.4, .8, 4.6, 1.4, 34, 1.2, 0], [7, 6.2, 8.4, 7.2, 1.7, 13, 1.2, 1.5], [5, 1.3, 7.6, 1.2, 1, 17, 1.1, 0], [2.9, 4, .9, 3.9, .6, 14, 1.5, 0], [7.6, 4, 9.5, 3.9, .6, -14, 1.5, 0]], legs: [[3.7, 8.4, 3.3, 9.7, 1.1], [6.3, 8.4, 6.8, 9.7, 1.1]]},
  "m-snail": {move: "ooze", b: [[1.2, 6.6, .4, 3, .6, 15, 1, 0], [1.7, 6.3, 1.9, 2.7, .6, -14, 1, 1], [3.4, 8, 1, 7.4, 1.7, 10, .8, 0], [6, 7, 7, 1.4, 3, 4, .8, 1]]},
  "m-spider": {move: "walk", b: [[3, 5, .6, 7, 1, 20, 1.8, 0], [3, 5.4, 1.6, 8.2, .9, -18, 1.8, 1.2], [5.6, 5.8, 5.6, 9.2, .9, 13, 1.8, 2.2], [7, 5.6, 7.8, 8.2, .9, -16, 1.8, .4], [7.6, 5, 9.4, 7, .9, -20, 1.8, 1.6], [5, 3.4, 4, 5.6, 1.2, 8, 1, 0]]},
  "m-frog": {move: "walk", b: [[5.8, 5, 8.2, 5.4, .8, 15, 1.4, 0], [5.4, 4.2, 8, 2.6, 1.5, -10, 1.4, 0], [6.6, 7.4, 8.6, 9.4, 1.1, 12, 1.4, 1], [3.4, 7.4, 2.2, 9.5, 1.4, -9, 1.4, 2], [2.4, 5, 3.6, .8, 1.6, 11, .9, 0]]},
  "m-moth": {move: "fly", b: [[4.6, 4, .8, 4.6, 2.3, 30, 2.2, 0], [6.2, 4, 9.4, 4.8, 2.3, -30, 2.2, 0], [4.7, 6, 3, 8.2, 1.5, 20, 2.2, .7], [6.2, 6, 7, 8.4, 1.5, -20, 2.2, .7], [5.3, 2.3, 4, 1.2, .7, 13, 1.2, 0], [6, 2.3, 6.8, .5, .7, -13, 1.2, .5]]},
  "m-robot": {move: "walk", b: [[2.6, 5.6, .7, 7.2, 1, 32, 1.2, 0], [6.4, 5.8, 8, 6.4, 1, -34, 1.2, 1.4], [5.2, 1.4, 8.4, 1.2, 1.5, 10, .8, 0]], legs: [[3.6, 7.4, 2.4, 9.4, 1.3], [5.2, 7.4, 6.3, 9.4, 1.3]]},
  "m-fox": {move: "walk", b: [[8.4, 4.8, 6, 1, 1.8, 14, 1.1, 0], [3.4, 4.4, 1.2, 2.8, 1.7, 10, 1, 0], [3.3, 2, 3.4, .3, .7, 12, 1.6, 0], [3.2, 6.4, 1.2, 8.8, .9, 20, 1.8, 0], [3.7, 6.8, 2.2, 9.6, .7, -18, 1.8, 0], [6.4, 6.4, 5.4, 9, .8, -18, 1.8, .5], [8, 6.4, 8.3, 9.4, .8, 18, 1.8, .5]]},
  "m-phoenix": {move: "fly", b: [[5.4, 4.4, 1.4, 1.2, 2.1, 26, 1.9, 0], [7.6, 4.2, 9.6, 1, 1.2, -26, 1.9, 0], [4.8, 6, 1.4, 8.4, 2, 15, 1, 0], [7, 2.8, 7.4, .6, 1, 10, 1, 1]]},
  "b-tree": {move: "float", still: 1, b: [[7.4, 6, 9, 3.6, 1.4, 17, 1, 0], [4.4, 3.2, 1.6, 1.6, 2, 9, .8, 0], [6.8, 2.4, 8.2, .8, 1.2, -11, .9, 1], [5.2, 4.4, 6.7, 3, 1.2, 9, 1.1, 0], [3, 6.4, .8, 7.4, 1.2, 12, 1, 1], [5, 8.4, 1, 9.6, 1, 5, 1, 0], [6, 8.4, 9, 9.4, 1, -5, 1, 1]]},
  "b-crab": {move: "walk", b: [[2.6, 6, 5, 8.6, 1.8, 20, 1.2, 0], [8.2, 5.6, 9.1, 8.4, 1.3, -24, 1.2, .8], [2, 6, .6, 8.4, 1, 16, 1.6, 1], [5.5, 3, 5.8, .5, 1, 14, .8, 0], [5, 5.4, 6.6, 5.8, 1.6, 5, 1, 0]]},
  "b-ice": {move: "walk", b: [[2.2, 3.4, 1.4, 7, 1.7, 20, 1, 0], [7.8, 3.4, 8.7, 7, 1.7, -20, 1, 0], [5, 2, 5, .4, 1, 9, 1, 0]], legs: [[4.2, 6.4, 3.7, 9.4, 1.7], [6.2, 6.4, 6.8, 9.4, 1.7]]},
  "b-train": {move: "walk", still: 1, b: [[8.8, 3.2, 9, 4.4, .8, 34, 1.8, 0], [4.8, 1.8, 7.4, .8, 1.5, 11, 1, 0], [2.4, 8, 2.4, 9.6, 1.7, 15, 1.8, 0], [8.6, 8, 8.6, 9.4, 1.4, 15, 1.8, 0], [4.4, 4.6, 6.3, 7.4, 1.2, 7, 1.8, 1], [2.4, 4, 2.6, 2.6, .8, -9, 1.8, 0]]},
  "b-pirate": {move: "float", b: [[7, 5.4, 9.3, 4, 1.2, 30, 1.2, 0], [4.4, 2, 1.4, 1, 1.2, 14, 1.1, 0], [3.4, 5.6, .7, 6, 1.4, 19, 1, 0], [5, 8, 3, 9.4, 1.6, 14, 1, 0], [6, 7.8, 8.6, 8.8, 1.3, -14, 1, 1], [5.4, 4.6, 5.6, 1.6, 2, 7, .9, 0]]},
  "b-knight": {move: "walk", b: [[3.6, 4.6, .8, 8, 2, 14, .9, 0], [7.8, 4.6, 8, 7.2, .9, 19, 1.1, 0], [4.6, 4.6, 4.2, 6.8, .9, -19, 1.1, 0], [5.6, 1, 2.8, .6, 1, 17, 1, 0], [6.2, 3, 6.3, 1, 1.2, 6, .9, 0]], legs: [[5.4, 7.4, 5, 9.6, .9], [7, 7.4, 7.5, 9.6, .9]]},
  "b-sky": {move: "fly", b: [[5, 3.2, 1.2, 2.4, 2.1, 20, 1.2, 0], [6.8, 3, 9.2, 4.2, 1.3, -17, 1.2, 0], [3.6, 5.6, 1.7, 8.8, 1.5, 18, 1, 0], [4.6, 6.8, 8, 8.6, 1.5, -15, 1, 1], [6.6, 3, 8, 2.6, 1, 11, 1, 0]]},
  "b-star": {move: "float", b: [[7.4, 5.2, 9.2, 2.6, 1.2, 25, 1.1, 0], [4.2, 5.6, 1.2, 6, 1.4, 14, 1, 0], [5.4, 7.8, 4, 9.6, 1.8, 13, 1, 0], [6, 4, 6, 1.4, 1.9, 8, .9, 0], [7, 6.6, 8, 7.6, 1, -14, 1, 1]]},
  "b-king": {move: "float", b: [[7.4, 4.6, 9.2, 3.6, 1.2, 26, 1.1, 0], [3, 4, .8, 6, 1.8, 14, .9, 0], [4, 7.4, 1.8, 9.4, 1.8, 11, 1, 0], [6.2, 7.4, 8.4, 9.4, 1.8, -11, 1, 1], [5, 2.8, 5, .8, 1.1, 8, 1, 0]]},
  "b-ogre": {move: "walk", b: [[7, 3.6, 8.8, .9, 1.3, 13, 1.1, 0], [5, 3.6, 5, 1, 2, 7, 1.1, 0], [3, 3.4, 1.2, 5, 1.4, 7, 1.1, 0], [5, 8, 5, 8.8, 1.4, 9, 1.2, 0]], legs: [[3.2, 7.8, 2.6, 9.6, 1.4], [6.9, 7.8, 7.6, 9.6, 1.4]]}
};
const Rig = (() => {
  const N = 18, V = (N + 1) * (N + 1), gc = document.createElement("canvas"); let gl = null, prog, bp, bu, bi, tex = {}, loc = {}, wt = {}, w = 0, h = 0, dpr = 1, used = 0; const P = new Float32Array(V * 2);
  function init() {
    gl = gc.getContext("webgl", {premultipliedAlpha: true, alpha: true, antialias: true}); if (!gl) return false;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }; prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p,u;uniform vec2 s;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x/s.x*2.-1.,1.-p.y/s.y*2.,0,1);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, "precision mediump float;varying vec2 v;uniform sampler2D t;uniform float a,f,g;void main(){vec4 c=texture2D(t,v);c.rgb=mix(c.rgb,vec3(1.,.8,.22)*(dot(c.rgb,vec3(.4,.5,.3))*1.3+.08*c.a),g);gl_FragColor=vec4(mix(c.rgb,vec3(c.a),f),c.a)*a;}"));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; } gl.useProgram(prog);
    for (const n of ["s", "a", "f", "g"]) loc[n] = gl.getUniformLocation(prog, n); const uv = new Float32Array(V * 2), ix = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const k = j * (N + 1) + i; uv[k * 2] = i / N; uv[k * 2 + 1] = j / N; if (i < N && j < N) ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
    bu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bu); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); const u = gl.getAttribLocation(prog, "u"); gl.enableVertexAttribArray(u); gl.vertexAttribPointer(u, 2, gl.FLOAT, false, 0, 0);
    bp = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, P.byteLength, gl.DYNAMIC_DRAW); const p = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    bi = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); Rig.count = ix.length; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
  }
  gc.addEventListener("webglcontextlost", e => { e.preventDefault(); gl = null; tex = {}; Rig.dead = true; }); // from then on the plain pictures are used
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // how strongly each mesh point follows a bone: full near its line, none past its reach, growing from the joint outwards
  function weights(b) { const o = new Float32Array(V), [x, y, tx, ty, r] = b, dx = tx - x, dy = ty - y, L = dx * dx + dy * dy; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const X = i / N * 10 - x, Y = j / N * 10 - y, k = (X * dx + Y * dy) / L, q = Math.max(0, Math.min(1.25, k)), d = Math.hypot(X - dx * q, Y - dy * q); o[j * (N + 1) + i] = (1 - sm(r * .7, r * 1.35, d)) * sm(-.12, .38, k); } return o; }
  function begin(W, H, D) { used = 0; if (Rig.dead || (!gl && !init())) { Rig.dead = true; return false; } if (w !== W || h !== H || dpr !== D) { w = W; h = H; dpr = D; gc.width = W * D; gc.height = H * D; } gl.viewport(0, 0, gc.width, gc.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(loc.s, W, H); return true; }
  /* x = middle, y = feet, iw/ih = size, t = seconds, o = {mad 0-1, walk 0-1, hurt 0-1, dead 0-1, alpha, flash, gold 0-1, turn -1 to 1 (spins like a card)} */
  function draw(name, im, x, y, iw, ih, t, o) {
    const R = RIGS[name], B = R.all || (R.all = R.b.concat((R.legs || []).map((l, i) => [...l, 24, 1.6, i * Math.PI, 1]))), W = wt[name] || (wt[name] = B.map(weights)); let T = tex[name];
    if (!T) { T = tex[name] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); } else gl.bindTexture(gl.TEXTURE_2D, T);
    const sp = 3.2 * (1 + o.mad * 1.1 + o.hurt * 2.5), am = 1 + o.mad * .35 + o.hurt * .9, asp = ih / iw, sw = B.map(b => { const g = b[8] ? Math.max(.25, o.walk) : 1; return Math.sin(t * sp * b[6] + b[7]) * b[5] * am * g * Math.PI / 180; }), c = sw.map(Math.cos), s = sw.map(Math.sin);
    const st = Math.sin(t * sp * 1.6), m = R.move, up = m === "fly" ? .1 + Math.sin(t * sp * .8) * .05 : m === "float" ? (R.still ? 0 : .05 + Math.sin(t * sp * .5) * .035) : m === "walk" && !R.still ? Math.abs(st) * .035 * (.4 + o.walk) : 0, sq = m === "ooze" ? Math.sin(t * sp) * .09 : Math.sin(t * sp * .6) * .018, lean = (m === "walk" ? st * .035 * (.4 + o.walk) : Math.sin(t * sp * .5) * .03) + o.hurt * Math.sin(t * 40) * .05, kx = (1 + sq * .7) * (1 + o.dead * .7) * (o.turn === undefined ? 1 : o.turn), ky = (1 - sq) * (1 - o.dead * .85);
    for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++, k++) {
      const X = i / N * 10, Y = j / N * 10; let ox = 0, oy = 0; for (let q = 0; q < B.length; q++) { const f = W[q][k]; if (f < .004) continue; const dx = X - B[q][0], dy = (Y - B[q][1]) * asp; ox += f * (dx * c[q] - dy * s[q] - dx); oy += f * (dx * s[q] + dy * c[q] - dy) / asp; }
      const px = (X + ox) / 10 - .5, py = 1 - (Y + oy) / 10; P[k * 2] = x + (px * kx + py * lean) * iw; P[k * 2 + 1] = y - (py * ky + up) * ih;
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, P); gl.uniform1f(loc.a, o.alpha); gl.uniform1f(loc.f, o.flash || 0); gl.uniform1f(loc.g, o.gold || 0); gl.drawElements(gl.TRIANGLES, Rig.count, gl.UNSIGNED_SHORT, 0); used++;
  }
  return {begin, draw, canvas: gc, dead: false, get used() { return used; }};
})();
