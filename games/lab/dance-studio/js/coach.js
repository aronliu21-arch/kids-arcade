/* Coach Coco: the 3D instructor. Reads the same poses as the camera check (data.js) and bends her bones to match.
   Coach.load(canvas) -> promise; Coach.draw(from, to, k, opt) once per frame. */
(function () {
  var T = window.COACH3D, C = window.Coach = { ready: false, fail: "" }, vrm, ren, scene, cam, B = {}, rest = {}, shadow, last = 0, talkT = 0;
  var X = new T.Vector3(1, 0, 0), D = new T.Vector3(0, -1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), qa = new T.Quaternion(), qb = new T.Quaternion(), qc = new T.Quaternion(), I = new T.Quaternion();
  var rad = Math.PI / 180, lerp = function (a, b, k) { return a + (b - a) * k; }, n = function (v) { return v || 0; };
  C.load = function (canvas) {
    return new Promise(function (ok) {
      try {
        ren = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true }); ren.outputColorSpace = T.SRGBColorSpace;
        scene = new T.Scene(); cam = new T.PerspectiveCamera(24, 1, .1, 30);
        var sun = new T.DirectionalLight(0xffffff, 2.4); sun.position.set(1, 2, 3); scene.add(sun, new T.AmbientLight(0xffffff, .9));
        shadow = new T.Mesh(new T.CircleGeometry(.42, 40), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .004; scene.add(shadow);
      } catch (e) { C.fail = "no 3D"; return ok(false); }
      var L = new T.GLTFLoader(); L.register(function (p) { return new T.VRMLoaderPlugin(p); });
      L.load("assets/coach.vrm", function (g) {
        vrm = g.userData.vrm; T.VRMUtils.removeUnnecessaryVertices(g.scene); vrm.scene.traverse(function (o) { o.frustumCulled = false; }); scene.add(vrm.scene); vrm.scene.updateMatrixWorld(true); dress();
        /* the sleeve springs turn inside out on fast arm swings, so the sleeves stay fixed to the arms */
        var sb = vrm.springBoneManager; if (sb) Array.from(sb.joints).forEach(function (j) { if (/TopsUpperArm/.test(j.bone.name)) { sb.deleteJoint(j); C.fixed = (C.fixed || 0) + 1; } });
        ["hips", "spine", "chest", "neck", "head", "leftShoulder", "rightShoulder", "leftUpperArm", "leftLowerArm", "leftHand", "rightUpperArm", "rightLowerArm", "rightHand", "leftUpperLeg", "leftLowerLeg", "leftFoot", "rightUpperLeg", "rightLowerLeg", "rightFoot"].forEach(function (k) { var b = B[k] = vrm.humanoid.getNormalizedBoneNode(k); if (b) { var w = new T.Vector3(); b.getWorldPosition(w); rest[k] = w; } });
        ["left", "right"].forEach(function (s) { ["Index", "Middle", "Ring", "Little"].forEach(function (f) { ["Proximal", "Intermediate", "Distal"].forEach(function (j) { var b = vrm.humanoid.getNormalizedBoneNode(s + f + j); if (b) b.rotation.z = (s === "left" ? -1 : 1) * .55; }); }); });
        C.ready = true; ok(true);
      }, undefined, function (e) { C.fail = "coach file did not load"; ok(false); });
    });
  };
  /* studio clothes: tint the plain tee and shorts */
  function dress() { vrm.scene.traverse(function (o) { [].concat(o.material || []).forEach(function (m) { var c = /Tops/.test(m.name) ? 0x9775fa : /Bottoms/.test(m.name) ? 0x5f3dc4 : 0; if (c && m.color) { m.color.setHex(c); if (m.shadeColorFactor) m.shadeColorFactor.setHex(/Tops/.test(m.name) ? 0x6741d9 : 0x3b2a86); } }); }); C.mats = []; vrm.scene.traverse(function (o) { [].concat(o.material || []).forEach(function (m) { C.mats.push(m.name); }); }); }
  /* small picture of a pose for the cards */
  C.thumb = function (p, w, h) { var cv = ren.domElement, W = cv.clientWidth, H = cv.clientHeight; if (!C.ready || !W || !H) return null; C.draw(p, p, 1, { beat: .5, happy: 1 }); if (vrm.springBoneManager) vrm.springBoneManager.reset(); C.draw(p, p, 1, { beat: .5, happy: 1 }); var c = document.createElement("canvas"); c.width = w; c.height = h; var k = Math.min(cv.width / w, cv.height / h) , x = c.getContext("2d"); k = cv.height / h; x.drawImage(cv, (cv.width - w * k) / 2, 0, w * k, cv.height, 0, 0, w, h); return c; };
  C.talk = function (sec) { talkT = performance.now() + sec * 1000; };
  C.shut = function () { talkT = 0; };
  /* unit direction on the screen plane. side: -1 = screen left */
  function dir(out, side, a, z) { var r = a * rad; out.set(side * Math.sin(r), -Math.cos(r), 0); out.z = n(z); return out.normalize(); }
  function arm(side, A, Bp, k, extra) {
    var nm = side < 0 ? "right" : "left", U = B[nm + "UpperArm"], F = B[nm + "LowerArm"], H = B[nm + "Hand"], u = lerp(A.u, Bp.u, k), f = lerp(A.f, Bp.f, k) + extra;
    dir(v1, side, u, lerp(A.z == null ? .06 : A.z, Bp.z == null ? .06 : Bp.z, k)); dir(v2, side, f, lerp(A.fz == null ? .1 : A.fz, Bp.fz == null ? .1 : Bp.fz, k));
    X.set(side, 0, 0); qa.setFromUnitVectors(X, v1); /* world turn of the upper arm */
    U.parent.getWorldQuaternion(qc).invert(); U.quaternion.copy(qc).multiply(qa);
    qb.setFromUnitVectors(v1, v2).multiply(qa); F.quaternion.copy(qa).invert().multiply(qb);
  }
  function leg(side, hip, w, lift) {
    var nm = side < 0 ? "right" : "left", U = B[nm + "UpperLeg"], L = B[nm + "LowerLeg"], F = B[nm + "Foot"], r = rest[nm + "UpperLeg"], kn = rest[nm + "LowerLeg"], an = rest[nm + "Foot"];
    var a = r.distanceTo(kn), b = kn.distanceTo(an), hx = r.x + hip.x - rest.hips.x, hy = r.y + hip.y - rest.hips.y, hz = r.z;
    var tx = an.x + side * w - (an.x + side * w - hx) * lift * .8, ty = an.y + lift * .36, tz = an.z + lift * .16;
    v1.set(tx - hx, ty - hy, tz - hz); var d = Math.min(v1.length(), (a + b) * .999); v1.normalize();
    var ca = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), pole = v2.set(side * .22, 0, 1); pole.addScaledVector(v1, -pole.dot(v1)).normalize();
    var up = new T.Vector3().copy(v1).multiplyScalar(Math.cos(ca)).addScaledVector(pole, Math.sin(ca)), end = v1.clone().multiplyScalar(d).addScaledVector(up, -a).normalize();
    D.set(0, -1, 0); qa.setFromUnitVectors(D, up); U.quaternion.copy(qa); qb.setFromUnitVectors(up, end).multiply(qa); L.quaternion.copy(qa).invert().multiply(qb); F.quaternion.copy(qb).invert(); if (lift > .3) F.rotateX(.45 * lift);
  }
  /* opt: beat (0..1 phase), hop (0..1 height), shiver, focus */
  C.draw = function (A, Z, k, opt) {
    if (!C.ready) return; opt = opt || {}; var now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
    var cv = ren.domElement, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (C._w !== w || C._h !== h || C._d !== dpr) { C._w = w; C._h = h; C._d = dpr; ren.setPixelRatio(dpr); ren.setSize(w, h, false); }
    cam.aspect = w / h; var need = 2.15, needW = 1.75, dist = Math.max(need / 2, needW / 2 / cam.aspect) / Math.tan(cam.fov / 2 * rad); cam.position.set(0, 1.0, dist); cam.lookAt(0, .93, 0); cam.updateProjectionMatrix();
    var g = function (f) { return lerp(n(A[f]), n(Z[f]), k); }, ph = opt.beat == null ? now / 900 % 1 : opt.beat, bob = Math.pow(Math.abs(Math.cos(ph * Math.PI)), 2) * .022, sh = opt.shiver ? Math.sin(now / 22) * .012 : 0;
    var hip = { x: rest.hips.x + g("hx") + sh, y: rest.hips.y - g("cr") - .02 - bob - Math.min(.1, g("w") * .22) }, hop = n(opt.hop) * .13;
    B.hips.position.set(hip.x, hip.y, rest.hips.z); B.hips.quaternion.copy(I); vrm.scene.position.y = hop; shadow.position.x = g("hx") * .6; shadow.scale.setScalar(1 - hop * 1.5);
    var ln = -g("ln") * rad; B.spine.rotation.set(.02, 0, ln * .55 - g("hx") * .25); if (B.chest) B.chest.rotation.set(0, 0, ln * .45 - g("hx") * .2); B.neck.rotation.set(0, 0, 0); B.head.rotation.set(-.02 + bob * 1.6, Math.sin(now / 1900) * .05, -ln * .5);
    vrm.scene.updateMatrixWorld(true);
    var ex = opt.shiver ? Math.sin(now / 26) * 4 : 0; arm(-1, A.L, Z.L, k, ex); arm(1, A.R, Z.R, k, -ex);
    leg(-1, hip, .03 + g("w"), g("kL")); leg(1, hip, .03 + g("w"), g("kR"));
    var em = vrm.expressionManager; if (em) { var bl = now % 3700; em.setValue("blink", bl < 130 ? 1 : 0); em.setValue("happy", opt.happy ? .9 : .25); em.setValue("aa", now < talkT ? .25 + .35 * Math.abs(Math.sin(now / 85)) : 0); }
    vrm.update(dt); ren.render(scene, cam);
  };
})();
