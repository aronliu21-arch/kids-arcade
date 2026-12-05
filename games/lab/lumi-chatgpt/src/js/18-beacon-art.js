const BEACON_STAGES = ['marsh', 'canopy', 'forge', 'sky', 'star'];
function beaconArtRegion(world) {
  return world === BEACON_VILLAGE ? 'quay' : chapterTwo(world) ? WORLDS[world].boss.kind : null;
}
function drawPaintedBeaconEnemy(c, enemy, t, hit) {
  const asset = enemy.boss ? `beacon-boss-${enemy.kind}` : `beacon-foe-${enemy.kind}-${enemy.variant}`;
  if (hit) c.filter = 'brightness(1.5)';
  const drawn = Storybook.sprite(c, asset, 0, 5, enemy.boss ? 83 : 58, enemy.boss ? 106 : 80);
  c.filter = 'none';
  if (!drawn) drawBeaconEnemy(c, enemy, t, hit);
}

// The beacon creatures use five silhouettes, with each guardian drawn separately
// from the smaller creatures that share its habitat.
function drawBeaconEnemy(c, e, t, hit) {
  const { col, boss, kind, variant = 0 } = e;
  const dark = Art.shade(col, -.62), light = Art.shade(col, .32), ink = '#182234';
  const glow = '#fff1b8';
  const shape = (points, fill) => {
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath(); c.fillStyle = fill; c.fill();
    c.strokeStyle = ink; c.lineWidth = 2.6; c.stroke();
  };
  const plate = (x, y, rx, ry, fill) => Art.ell(c, x, y, rx, ry, fill, ink, 2.6);
  const orbit = (radius, y, color) => {
    c.beginPath(); c.ellipse(0, y, radius, radius * .29, -.35, 0, Math.PI * 2);
    c.strokeStyle = color; c.lineWidth = 2.8; c.stroke();
  };
  const face = (y, distance = 8) => {
    for (const x of [-distance, distance]) plate(x, y, 3, 4, glow);
  };
  const crest = (y, radius) => Art.star(c, 0, y, radius, hit ? '#fff' : glow, ink, 1.6);
  const body = hit ? '#ffffff' : col;

  if (kind === 'marsh') {
    const spread = boss ? 33 : 20 + variant * 3;
    for (const sign of [-1, 1]) {
      shape([[sign * 8, -16], [sign * spread, -22], [sign * (spread + 9), -5], [sign * spread, -1]], dark);
      plate(sign * spread, -27, boss ? 12 : 7, boss ? 13 : 7, body);
    }
    if (boss) {
      shape([[-36,-21],[-28,-52],[-14,-57],[0,-66],[18,-55],[32,-48],[35,-21]], body);
      shape([[-24,-25],[-17,-43],[17,-43],[24,-25]], dark); face(-34, 10); crest(-54, 7);
    } else {
      plate(0, -17, 19, 15, body); plate(0, -22, 11 + variant, 8, light); face(-14, 6);
    }
  } else if (kind === 'canopy') {
    for (const sign of [-1, 1]) {
      shape([[0,-19],[sign * 27,-36 - 5 * variant],[sign * 24,-17],[sign * 38,-8],[sign * 12,-8]], dark);
    }
    if (boss) {
      shape([[-11,-5],[-6,-25],[-19,-44],[-33,-65],[-18,-61],[-8,-73],[0,-57],[10,-73],[20,-60],[34,-66],[18,-43],[7,-25],[13,-5]], dark);
      shape([[-19,-45],[-14,-66],[0,-59],[14,-66],[20,-45],[0,-28]], body);
      face(-48, 7); crest(-38, 5);
    } else {
      plate(0, -21, 15, 16, body);
      shape([[-22,-25],[-11,-44],[12,-43],[24,-25]], light); face(-21, 6);
    }
  } else if (kind === 'forge') {
    const spread = boss ? 29 : 16;
    for (const sign of [-1, 1]) {
      plate(sign * spread, -7, boss ? 12 : 8, boss ? 11 : 7, dark);
      Art.rr(c, sign * spread - 6, boss ? -54 : -33 - 3 * variant, 12, 26, 3, light, ink, 2);
    }
    const width = boss ? 53 : 35;
    Art.rr(c, -width / 2, boss ? -50 : -33, width, boss ? 41 : 28, 5, body, ink, 2);
    if (boss) {
      Art.rr(c, -17, -47, 34, 31, 3, dark, ink, 2);
      for (const x of [-9, 0, 9]) Art.rr(c, x - 2, -36, 4, 13, 2, glow);
      crest(-52, 7);
    } else face(-22, 6);
  } else if (kind === 'sky') {
    for (const sign of [-1, 1]) {
      const sway = Math.sin(t * 5 + variant) * 5;
      const tip = boss ? 46 : 30 + variant * 2;
      shape([[0,-29],[sign * tip,-40 + sway],[sign * (tip - 12),-14],[sign * 8,-10]], light);
      shape([[0,-28],[sign * (tip - 7),-37 + sway],[sign * 13,-15]], dark);
    }
    if (boss) {
      orbit(43, -37, col);
      shape([[0,-76],[23,-48],[18,-19],[0,-4],[-18,-19],[-23,-48]], body);
      shape([[0,-63],[14,-44],[0,-26],[-14,-44]], dark);
      face(-43, 5); crest(-19, 5);
    } else {
      shape([[0,-45],[17,-26],[0,-11],[-17,-26]], body); face(-26, 6);
    }
  } else {
    if (boss) {
      orbit(43, -34, light); orbit(32, -48, light);
      for (const sign of [-1, 1]) shape([[sign * 16,-39],[sign * 31,-63],[sign * 39,-44],[sign * 28,-29]], dark);
      shape([[0,-79],[22,-57],[15,-27],[0,-12],[-15,-27],[-22,-57]], body);
      shape([[0,-68],[14,-53],[0,-36],[-14,-53]], dark);
      face(-53, 5); crest(-28, 7);
    } else {
      orbit(22 + variant, -25, light);
      shape([[0,-47],[18,-30],[14,-12],[0,-7],[-14,-12],[-18,-30]], body);
      face(-28, 6);
    }
  }
}

function drawBeaconStation(c, x, y, col, lit, t) {
  const region = beaconArtRegion(G.world);
  if (region && Storybook.sprite(c, 'beacon-station-' + region, x, y, 49, 44)) {
    if (lit) {
      Art.ell(c, x + 11, y - 44, 5, 5, col, '#2b273b', 1);
      Art.sparkle(c, x + 11, y - 48, t, .5);
    }
    return;
  }
  Art.ell(c, x, y + 3, 16, 4, 'rgba(20,25,35,.35)');
  Art.rr(c, x - 11, y - 25, 22, 28, 3, '#49435b', '#202235', 2);
  Art.rr(c, x - 17, y - 42, 34, 24, 4, '#686888', '#202235', 2);
  Art.ell(c, x, y - 31, 9, 8, lit ? col : '#303244', '#25243a', 1);
  if (lit) Art.sparkle(c, x + 10, y - 43, t, .5);
  else Art.rr(c, x - 1.5, y - 36, 3, 7, 1.5, '#ffcf77');
}

function drawBeaconArena(c, kind, pal, t) {
  c.save();
  for (let i = 0; i < 12; i++) {
    const x = i * 93 - 20, offset = Math.sin(i * 1.9) * 30;
    c.fillStyle = pal.hill;
    if (kind === 'marsh') {
      c.fillRect(x, 242 + offset, 7, 84 - offset);
      Art.ell(c, x + 3, 242 + offset, 7, 18, pal.g2);
    } else if (kind === 'canopy') {
      c.fillRect(x - 14, 145, 26, 210);
      Art.ell(c, x, 154 + offset, 90, 42, pal.hill);
    } else if (kind === 'forge') {
      Art.rr(c, x - 16, 142 + offset, 37, 172 - offset, 8, pal.hill);
      Art.rr(c, x - 9, 227 + offset, 22, 5, 2, '#ff9d57');
    } else if (kind === 'sky') {
      Art.ell(c, x + Math.sin(t * .3 + i) * 10, 216 + offset, 113, 22, i % 2 ? '#a8c9eb' : '#c3ddf1');
    } else {
      Art.ell(c, x, 120 + (i * 67 % 124), 2, 2, '#e8c9ff');
      if (i % 3 === 0) Art.rr(c, x, 221 + offset, 16, 113, 7, pal.hill);
    }
  }
  c.fillStyle = pal.path;
  c.globalAlpha = kind === 'star' ? .35 : .27;
  c.fillRect(0, 343, W, kind === 'forge' ? 32 : 69);
  c.restore();
}
