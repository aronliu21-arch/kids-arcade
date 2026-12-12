/* 叢林節奏藤蔓 Jungle Rhythm Vines: step or swipe into glowing vine columns; the animal band plays pentatonic notes. Free Jam + Song Challenge. */
(function () {
  var TV = window.TV, g = { id: 'jungle', score: 0 }, I = {};
  g.zh = [['叢', 'ㄘㄨㄥˊ'], ['林', 'ㄌㄧㄣˊ'], ['節', 'ㄐㄧㄝˊ'], ['奏', 'ㄗㄡˋ'], ['藤', 'ㄊㄥˊ'], ['蔓', 'ㄇㄢˋ']]; g.en = 'Jungle Rhythm Vines';
  g.thumb = { key: 'jungle-animals', anim: 'toucanplay', row: 0 }; g.target = { 3: 20, 6: 30, 9: 45 };
  g.modes = [{ id: 'jam', zh: '自由演奏', en: 'Free Jam', icon: '🎶' }, { id: 'song', zh: '挑戰歌曲', en: 'Song Challenge', icon: '🎵' }];
  var COLS = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7'], ANI = ['frog', 'toucan', 'monkey', 'sloth', 'frog'], ROW = { toucan: 0, frog: 1, monkey: 2, sloth: 3 };
  var SONGS = {
    '3': [[2, 1, 0, 2, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 1, 0], [0, 1, 2, 3, 2, 1, 0, 1, 2, 3]],
    '6': [[0, 0, 3, 3, 4, 4, 3, 3, 3, 2, 2, 1, 1, 0], [2, 1, 0, 2, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 1, 0]],
    '9': [[2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1], [0, 0, 3, 3, 4, 4, 3, 3, 3, 2, 2, 1, 1, 0, 3, 3, 2, 2, 1, 1, 0]]
  };
  g.init = function (cfg, mode, modeId) {
    var n = cfg.id === '3' ? 4 : 5;
    I = { cfg: cfg, mode: mode, mid: modeId || 'jam', n: n, notes: 0, flash: [], cd: [], last: {}, anim: [], an: [], songI: 0, idx: 0, streak: 0, wait: 0, hintT: 7, said: 0, songDone: 0 };
    for (var i = 0; i < n; i++) { I.flash.push(0); I.cd.push(0); I.anim.push(0); I.an.push(TV.sprite('jungle-animals', { anim: ANI[i], row: ROW[ANI[i]] })); }
    g.score = 0; TV.setMask(false);
    TV.say(I.mid === 'jam' ? '用手或腳碰碰藤蔓，一起演奏！' : '跟著發亮的藤蔓，演奏歌曲！', { force: true });
  };
  function colX(i) { return TV.W * (.5 + (i - (I.n - 1) / 2) * (.84 / I.n)); }
  function song() { var L = SONGS[I.cfg.id]; return L[I.songI % L.length]; }
  function trigger(col, pi) {
    if (I.cd[col] > 0) return; I.cd[col] = .14; var a = ANI[col];
    TV.audio.note(col, a); I.flash[col] = 1; I.anim[col] = .55; I.an[col].setAnim(a + 'play'); I.notes++;
    var x = colX(col); TV.burst(x, TV.H * .7, 6, { colors: [COLS[col], '#fff'], shape: 'note', size: 14, g: -120, speed: 200, life: 1.3, txt: Math.random() < .5 ? '♪' : '♫' });
    if (I.mid === 'jam') { g.score += 1; return; }
    var s = song();
    if (col === s[I.idx]) {
      I.streak++; g.score += 1 + (I.streak % 4 === 0 ? 2 : 0); TV.text(x, TV.H * .6, I.streak % 4 === 0 ? '連擊！+3' : '+1', '#ffd43b', 40); TV.burst(x, TV.H * .7, 14, { colors: [COLS[col], '#fff'], shape: 'star', size: 10, speed: 360 });
      I.idx++; I.wait = 0;
      if (I.idx >= s.length) { g.score += 10; I.songI++; I.idx = 0; I.songDone++; TV.audio.sfx('win'); TV.cheer(); TV.text(TV.W / 2, TV.H * .4, '🎉 整首完成！+10', '#fff', 60); TV.burst(TV.W / 2, TV.H * .45, 70, { shape: 'star', size: 12, speed: 600 }); I.an.forEach(function (sp, k) { sp.setAnim(ANI[k] + 'cheer'); I.anim[k] = 1.4; }); }
    } else if (I.cfg.timed) I.streak = 0;
  }
  g.update = function (dt) {
    var H = TV.H, cfg = I.cfg; I.hintT -= dt;
    for (var i = 0; i < I.n; i++) { I.cd[i] = Math.max(0, I.cd[i] - dt); I.flash[i] = Math.max(0, I.flash[i] - dt * 2.5); I.an[i].update(dt); if (I.anim[i] > 0) { I.anim[i] -= dt; if (I.anim[i] <= 0) I.an[i].setAnim(ANI[i]); } }
    var half = TV.W * .84 / I.n * .5;
    TV.players.forEach(function (p, pi) {
      if (!p.present || (I.mode === 1 && pi > 0)) return;
      [15, 16, 27, 28].forEach(function (k) {
        var pt = p.lm[k], key = pi + ':' + k, col = -1;
        if (pt.y > H * .22 && pt.y < H * .97) for (var c = 0; c < I.n; c++) if (Math.abs(pt.x - colX(c)) < half * .9) { col = c; break; }
        var prev = I.last[key] == null ? -1 : I.last[key]; if (col >= 0 && col !== prev) trigger(col, pi); I.last[key] = col;
      });
    });
    if (I.mid === 'song') { // timed (older kid): note must be hit within the window or it is skipped
      if (cfg.timed) { I.wait += dt; if (I.wait > 2.2) { I.wait = 0; I.streak = 0; I.idx++; if (I.idx >= song().length) { I.idx = 0; I.songI++; } TV.text(TV.W / 2, H * .55, '沒關係，下一個！', '#ffa94d', 36); } }
    }
  };
  g.draw = function (c) {
    var W = TV.W, H = TV.H, cfg = I.cfg; TV.drawBG(c, 'bg-jungle'); TV.drawCam(c, .12);
    var tgt = I.mid === 'song' ? song()[I.idx] : -1;
    for (var i = 0; i < I.n; i++) {
      var x = colX(i), f = I.flash[i], sw = Math.sin(TV.t * 1.4 + i) * 10 + f * Math.sin(TV.t * 40) * 6, pulse = (i === tgt) ? .5 + .5 * Math.sin(TV.t * 8) : 0;
      c.save(); c.lineCap = 'round';
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 20; c.beginPath(); c.moveTo(x + 3, 0); c.quadraticCurveTo(x + sw * 1.4 + 3, H * .4, x + 3, H * .8); c.stroke();
      c.shadowColor = COLS[i]; c.shadowBlur = 10 + f * 40 + pulse * 40; c.strokeStyle = '#4caf50'; c.lineWidth = 16 + f * 8; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + sw * 1.4, H * .4, x, H * .8); c.stroke();
      c.strokeStyle = COLS[i]; c.globalAlpha = .55 + f * .45 + pulse * .3; c.lineWidth = 6; c.stroke(); c.restore();
      var orb = TV.sprite('jungle-notes', { anim: 'o' + i }); orb.draw(c, x, H * .8, H * (.1 + f * .05 + pulse * .04));
      if (i === tgt) { c.save(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.globalAlpha = .6 + .4 * Math.sin(TV.t * 8); c.beginPath(); c.arc(x, H * .8, H * .08 + pulse * 14, 0, 7); c.stroke(); c.restore(); }
      I.an[i].draw(c, x, H * .995, H * .22, { bottom: true, sy: 1 + f * .08, flip: i > I.n / 2 });
    }
    if (I.mid === 'song') { // upcoming notes preview
      var s = song(), px = W / 2 - 2.5 * H * .075; c.save(); c.fillStyle = 'rgba(20,40,20,.5)'; TV.rr(c, W / 2 - H * .24, H * .2, H * .48, H * .1, H * .05); c.fill(); c.restore();
      for (var k = 0; k < 5; k++) { var n = s[(I.idx + k) % s.length]; if (I.idx + k >= s.length) break; var o2 = TV.sprite('jungle-notes', { anim: 'o' + n }); o2.draw(c, W / 2 - H * .19 + k * H * .095, H * .25, H * (k ? .065 : .09)); }
    }
    if (I.hintT > 0) TV.prompt(c, I.mid === 'jam' ? '🎶 用手或腳碰碰藤蔓！' : '🎵 碰發亮的藤蔓！', H * .15);
    TV.drawAura(c);
  };
  g.stars = function (score, cfg) { if (!cfg.fail) return 3; var T = g.target[cfg.id]; return score >= T ? 3 : score >= T * .6 ? 2 : 1; };
  TV.games.jungle = g;
})();
