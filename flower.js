/* =========================================================
   3D purple tulip bouquet viewer (cartoon style)
   Needs lib/three.min.js. Opened by tapping the bouquet in the gift box.
   Drag to spin and tilt (tilt all the way up to look down on it), pinch or scroll to zoom.
   ========================================================= */
(function () {
  "use strict";
  const T = window.THREE;
  if (!T) return;

  const OUTLINE = new T.Vector3(0x3b / 255, 0x1d / 255, 0x6e / 255);
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // small seeded random generator so the bouquet always looks the same
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- cartoon look: 3-step shading + dark outline ---------- */
  function toonGradient() {
    const data = new Uint8Array([120, 195, 255]);
    const tex = new T.DataTexture(data, data.length, 1, T.RedFormat);
    tex.minFilter = tex.magFilter = T.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }

  function outlineMat(thick) {
    return new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: { t: { value: thick }, c: { value: OUTLINE } },
      vertexShader: "uniform float t; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * t, 1.0); }",
      fragmentShader: "uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }"
    });
  }

  function toon(geo, opts, grad) {
    const mat = new T.MeshToonMaterial({
      color: opts.color !== undefined ? opts.color : 0xffffff,
      vertexColors: !!opts.vertexColors,
      gradientMap: grad,
      side: opts.doubleSide ? T.DoubleSide : T.FrontSide
    });
    const mesh = new T.Mesh(geo, mat);
    if (opts.outline) mesh.add(new T.Mesh(geo, opts.hull || outlineMat(opts.outline)));
    return mesh;
  }

  /* A soft ellipsoid "blob" used for petals and leaves.
     w/h/d are half-sizes, curl leans the tip toward -z, bend leans it sideways (+x).
     egg = true gives a tulip-petal profile: narrow at the base, widest near the top.
     base = true puts the bottom at y = 0 (for leaves). c0 -> c1 blends base to tip colour. */
  function blobGeo(o) {
    const g = new T.SphereGeometry(1, 32, 24);
    g.rotateY(-Math.PI / 2); // hides the sphere's seam on the inner side
    const pos = g.attributes.position;
    const nor = g.attributes.normal;
    const col = new Float32Array(pos.count * 3);
    const a = new T.Color(o.c0), b = new T.Color(o.c1), tmp = new T.Color();
    const n = new T.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const x0 = pos.getX(i), y0 = pos.getY(i), z0 = pos.getZ(i);
      const t = (y0 + 1) / 2; // 0 at the base, 1 at the tip
      const wf = o.egg ? 0.55 + 1.0 * t - 0.6 * t * t : 1 - 0.5 * t * t;
      const df = o.egg ? 0.75 + 0.25 * t : 1 - 0.25 * t;
      const x = x0 * o.w * wf + (o.bend || 0) * t * t;
      const y = y0 * o.h + (o.base ? o.h : 0);
      const z = z0 * o.d * df - (o.curl || 0) * t * t;
      pos.setXYZ(i, x, y, z);
      n.set(x0 / o.w, y0 / o.h, z0 / o.d).normalize();
      nor.setXYZ(i, n.x, n.y, n.z);
      tmp.copy(a).lerp(b, t);
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    g.setAttribute("color", new T.BufferAttribute(col, 3));
    pos.needsUpdate = true;
    nor.needsUpdate = true;
    return g;
  }

  /* ---------- one tulip head: a cup of 3 outer + 3 inner petals ---------- */
  function addFace(head, grad) {
    const face = new T.Group();
    face.position.set(0, -0.3, 0.335);
    head.add(face);
    const dark = { color: 0x3b1d6e };
    [-0.115, 0.115].forEach((x) => {
      const eye = toon(new T.SphereGeometry(0.045, 16, 12), dark, grad);
      eye.scale.set(1, 1.25, 0.5);
      eye.position.set(x, 0.08, -0.01);
      face.add(eye);
      const shine = toon(new T.SphereGeometry(0.015, 8, 6), { color: 0xffffff }, grad);
      shine.position.set(x + 0.013, 0.103, 0.016);
      face.add(shine);
      const blush = toon(new T.SphereGeometry(0.055, 14, 10), { color: 0xff9ed8 }, grad);
      blush.scale.set(1.3, 0.8, 0.3);
      blush.position.set(x * 1.75, -0.03, -0.045);
      face.add(blush);
    });
    const smile = toon(new T.TorusGeometry(0.05, 0.013, 8, 18, Math.PI), dark, grad);
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.03, -0.01);
    face.add(smile);
  }

  function tulipHead(grad, o) {
    const head = new T.Group();
    const outerGeo = blobGeo({ w: 0.42, h: 0.88, d: 0.21, curl: 0.18, egg: true, c0: o.c0, c1: o.c1 });
    const innerGeo = blobGeo({ w: 0.37, h: 0.8, d: 0.19, curl: 0.16, egg: true, c0: o.i0, c1: o.i1 });
    const petal = (geo, angle, radius, tilt, lift) => {
      const holder = new T.Group();
      holder.rotation.y = angle;
      const m = toon(geo, { vertexColors: true, outline: 0.03 }, grad);
      m.position.set(0, lift, radius);
      m.rotation.x = tilt; // positive = top leans outward, so the cup opens up
      holder.add(m);
      head.add(holder);
    };
    for (let i = 0; i < 3; i++) petal(innerGeo, Math.PI / 3 + (i * 2 * Math.PI) / 3, 0.12, 0.05, 0);
    for (let i = 0; i < 3; i++) petal(outerGeo, (i * 2 * Math.PI) / 3, 0.2, 0.15, 0.04);
    if (o.face) addFace(head, grad);
    return head;
  }

  /* ---------- wrapping paper: a ruffled cone ---------- */
  function wrapCone(grad, o) {
    const g = new T.CylinderGeometry(o.rTop, o.rBot, o.h, 56, 8, true);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const t = (y + o.h / 2) / o.h; // 0 at the narrow bottom, 1 at the rim
      const k = t * t * t;
      const ang = Math.atan2(z, x);
      const r = Math.hypot(x, z) * (1 + o.ruffle * k * Math.sin(ang * o.lobes + o.phase));
      pos.setXYZ(i, Math.cos(ang) * r, y + o.lift * k * Math.sin(ang * (o.lobes - 2) + o.phase * 2), Math.sin(ang) * r);
    }
    const mesh = toon(g, { color: o.color, outline: 0.03, doubleSide: true }, grad);
    mesh.position.y = o.y;
    return mesh;
  }

  /* ---------- the bouquet ---------- */
  const PALETTES = {
    deep:    { c0: 0x7b3fd0, c1: 0xc79bff, i0: 0x8a4bdc, i1: 0xdcb0ff },
    violet:  { c0: 0x6a35c2, c1: 0xb583f0, i0: 0x7a45d2, i1: 0xcfa5ff },
    orchid:  { c0: 0x9b5de5, c1: 0xe0bfff, i0: 0xab6df0, i1: 0xefd5ff },
    plum:    { c0: 0x8f3fc9, c1: 0xe0a0f5, i0: 0x9f4fd9, i1: 0xefc0ff }
  };

  function buildBouquet() {
    const grad = toonGradient();
    const rand = rng(7);
    const root = new T.Group();
    const bunch = new T.Group(); // sways gently
    root.add(bunch);

    const BOTTOM = new T.Vector3(0, -1.9, 0);

    // back layer of paper (cream), then stems and flowers, then the pink layer in front
    bunch.add(wrapCone(grad, { rTop: 1.62, rBot: 0.18, h: 2.5, y: -1.25, color: 0xf0b0cf, ruffle: 0.1, lobes: 7, phase: 0.4, lift: 0.1 }));

    // leaves poking out around the rim (ruscus-style, dark green)
    for (let i = 0; i < 10; i++) {
      const phi = (i / 10) * Math.PI * 2 + rand() * 0.3;
      const holder = new T.Group();
      holder.position.set(Math.cos(phi) * 0.5, -0.15, Math.sin(phi) * 0.5);
      holder.rotation.y = -phi;
      const s = 0.8 + rand() * 0.5;
      const leaf = toon(
        blobGeo({ w: 0.26 * s, h: 0.8 * s, d: 0.05, bend: 0.5 * s, base: true, c0: 0x2f9e5a, c1: 0x74d38f }),
        { vertexColors: true, outline: 0.028 }, grad
      );
      leaf.rotation.z = -(0.55 + rand() * 0.35);
      holder.add(leaf);
      bunch.add(holder);
    }

    // five tulips: one tall in the centre, four around it
    const spec = [
      { x: 0, z: 0, top: 0.95, s: 0.96, pal: "deep", face: true },
      { a: 0.45, r: 0.85, top: 0.55, s: 0.8, pal: "orchid", yaw: 0.6 },
      { a: 1.95, r: 0.9, top: 0.45, s: 0.82, pal: "violet", yaw: 2.1 },
      { a: 3.4, r: 0.85, top: 0.6, s: 0.78, pal: "plum", yaw: 4.0 },
      { a: 4.75, r: 0.9, top: 0.5, s: 0.82, pal: "orchid", yaw: 1.2 }
    ];
    const heads = [];
    spec.forEach((sp) => {
      const sx = sp.r ? Math.cos(sp.a) * sp.r : sp.x;
      const sz = sp.r ? Math.sin(sp.a) * sp.r : sp.z;
      const top = new T.Vector3(sx, sp.top, sz);
      const curve = new T.CatmullRomCurve3([
        BOTTOM.clone(),
        new T.Vector3(sx * 0.2, -0.9, sz * 0.2),
        new T.Vector3(sx * 0.7, 0.1, sz * 0.7),
        top
      ]);
      bunch.add(toon(new T.TubeGeometry(curve, 24, 0.065, 10, false), { color: 0x7ed99a, outline: 0.025 }, grad));

      const head = tulipHead(grad, Object.assign({ face: !!sp.face }, PALETTES[sp.pal]));
      head.scale.setScalar(sp.s);
      const dir = curve.getTangentAt(1).normalize();
      head.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
      head.rotateY(sp.yaw || 0);
      head.position.copy(top).addScaledVector(dir, 0.86 * sp.s - 0.06);
      bunch.add(head);
      heads.push(head);
    });

    // baby's breath: thin sprigs ending in little white flowers
    const dotGeo = new T.SphereGeometry(1, 10, 8);
    const dotHull = outlineMat(0.18);
    const dotMat = new T.MeshToonMaterial({ color: 0xffffff, gradientMap: grad });
    const sprigMat = new T.MeshToonMaterial({ color: 0x7ed99a, gradientMap: grad });
    for (let i = 0; i < 20; i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.35 + rand() * 1.15;
      const end = new T.Vector3(Math.cos(a) * r, 0.25 + rand() * 1.5, Math.sin(a) * r);
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(0, -0.4, 0),
        new T.Vector3(end.x * 0.4, 0.0, end.z * 0.4),
        end
      ]);
      bunch.add(new T.Mesh(new T.TubeGeometry(curve, 10, 0.013, 5, false), sprigMat));
      for (let k = 0; k < 6; k++) {
        const dot = new T.Mesh(dotGeo, dotMat);
        const sc = 0.045 + rand() * 0.035;
        dot.scale.setScalar(sc);
        dot.position.set(end.x + (rand() - 0.5) * 0.3, end.y + (rand() - 0.3) * 0.28, end.z + (rand() - 0.5) * 0.3);
        // dot meshes share one geometry; the hull is scaled up from the dot itself
        const hull = new T.Mesh(dotGeo, dotHull);
        dot.add(hull);
        bunch.add(dot);
      }
    }

    // front layer of paper (pink)
    bunch.add(wrapCone(grad, { rTop: 1.38, rBot: 0.2, h: 2.4, y: -1.05, color: 0xe487c0, ruffle: 0.12, lobes: 8, phase: 1.3, lift: 0.12 }));

    // ribbon with a bow, tied around the narrow part of the paper
    const ribbon = toon(new T.TorusGeometry(0.62, 0.07, 10, 40), { color: 0xb07cf0, outline: 0.025 }, grad);
    ribbon.rotation.x = Math.PI / 2;
    ribbon.position.y = -1.75;
    bunch.add(ribbon);
    const bow = new T.Group();
    bow.position.set(0, -1.72, 0.66);
    [-1, 1].forEach((side) => {
      const loop = toon(new T.SphereGeometry(1, 20, 14), { color: 0xc79bff, outline: 0.03 }, grad);
      loop.scale.set(0.24, 0.14, 0.07);
      loop.position.set(side * 0.22, 0, 0);
      loop.rotation.z = side * 0.4;
      bow.add(loop);
      const tail = toon(new T.SphereGeometry(1, 16, 12), { color: 0xb07cf0, outline: 0.03 }, grad);
      tail.scale.set(0.07, 0.24, 0.04);
      tail.position.set(side * 0.1, -0.2, -0.01);
      tail.rotation.z = side * 0.28;
      bow.add(tail);
    });
    const knot = toon(new T.SphereGeometry(0.09, 14, 10), { color: 0xb07cf0, outline: 0.025 }, grad);
    bow.add(knot);
    bunch.add(bow);

    // floating sparkles
    const sparkles = [];
    const sparkColors = [0xffe066, 0xff9ed8, 0xffffff, 0xc9a7ff];
    for (let i = 0; i < 10; i++) {
      const s = toon(new T.OctahedronGeometry(0.1 + (i % 3) * 0.03), { color: sparkColors[i % 4] }, grad);
      const ang = (i / 10) * Math.PI * 2 + 0.4;
      const r = 2.3 + (i % 3) * 0.35;
      s.userData = { y: -1.2 + ((i * 0.63) % 4.6), spin: 0.8 + (i % 4) * 0.4, phase: i * 1.3 };
      s.position.set(Math.cos(ang) * r, s.userData.y, Math.sin(ang) * r);
      root.add(s);
      sparkles.push(s);
    }

    root.userData.update = (t) => {
      bunch.rotation.z = Math.sin(t * 1.1) * 0.02;
      heads.forEach((h, i) => { h.rotateY(Math.sin(t * 0.8 + i) * 0.0015); });
      sparkles.forEach((s) => {
        const d = s.userData;
        s.position.y = d.y + Math.sin(t * 1.4 + d.phase) * 0.12;
        s.rotation.y = t * d.spin;
        s.rotation.x = t * d.spin * 0.6;
      });
    };
    return root;
  }

  /* ---------- viewer: scene, camera and controls ---------- */
  const TARGET = new T.Vector3(0, 0.2, 0);
  const TARGET_Y0 = 0.2, TARGET_Y1 = 1.9; // the view glides up toward the flowers as you zoom in
  const DIST_MIN = 4.5, DIST_MAX = 18, DIST_START = 11;
  let renderer, scene, camera, bouquet, stage;
  let raf = 0, last = 0, ready = false;
  let yaw = 0.45, pitch = 0.22, dist = DIST_START, targetDist = DIST_START;
  let auto = true, idleAt = 0;
  const pointers = new Map();
  let pinchBase = 0, pinchDist0 = 0;

  function pinchDistance() {
    const p = Array.from(pointers.values());
    return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
  }

  function bind(cv) {
    cv.addEventListener("pointerdown", (e) => {
      cv.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      auto = false;
      cv.classList.add("grabbing");
      if (pointers.size === 2) { pinchDist0 = pinchDistance(); pinchBase = targetDist; }
    });
    cv.addEventListener("pointermove", (e) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (pointers.size === 1) {
        yaw -= dx * 0.011;
        pitch = clamp(pitch + dy * 0.008, -0.5, 1.5);
      } else if (pointers.size === 2 && pinchDist0 > 0) {
        targetDist = clamp((pinchBase * pinchDist0) / pinchDistance(), DIST_MIN, DIST_MAX);
      }
    });
    const up = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchDist0 = 0;
      if (!pointers.size) { cv.classList.remove("grabbing"); idleAt = performance.now(); }
    };
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", (e) => {
      e.preventDefault();
      targetDist = clamp(targetDist * (1 + e.deltaY * 0.0012), DIST_MIN, DIST_MAX);
      auto = false;
      idleAt = performance.now();
    }, { passive: false });
  }

  function init(el) {
    stage = el;
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    const cv = renderer.domElement;
    cv.className = "flower-canvas";
    stage.appendChild(cv);

    scene = new T.Scene();
    camera = new T.PerspectiveCamera(36, 1, 0.1, 100);
    // lights ride on the camera so the bouquet is always lit from the front
    const ambient = new T.AmbientLight(0xffffff, 0.52);
    const key = new T.DirectionalLight(0xffffff, 0.5);
    key.position.set(3, 4, 5);
    const rim = new T.DirectionalLight(0xffc4ec, 0.22);
    rim.position.set(-4, 1, -2);
    camera.add(ambient, key, rim);
    scene.add(camera);

    bouquet = buildBouquet();
    scene.add(bouquet);
    bind(cv);
    window.addEventListener("resize", resize);
    ready = true;
  }

  function resize() {
    if (!ready || !stage) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (!auto && !pointers.size && idleAt && now - idleAt > 3500) auto = true;
    if (auto && !reduceMotion) yaw += dt * 0.6;
    dist += (targetDist - dist) * Math.min(1, dt * 8);
    TARGET.y = TARGET_Y0 + clamp((DIST_START - dist) / (DIST_START - DIST_MIN), 0, 1) * (TARGET_Y1 - TARGET_Y0);
    bouquet.userData.update(now / 1000);
    const cp = Math.cos(pitch);
    camera.position.set(
      TARGET.x + dist * Math.sin(yaw) * cp,
      TARGET.y + dist * Math.sin(pitch),
      TARGET.z + dist * Math.cos(yaw) * cp
    );
    camera.lookAt(TARGET);
    renderer.render(scene, camera);
  }

  window.TulipViewer = {
    open(el) {
      const note = el.querySelector(".flower-loading");
      try {
        if (!ready) init(el);
      } catch (err) {
        if (note) note.textContent = "Your phone can't show the 3D flowers 🌷";
        return;
      }
      if (note) note.hidden = true;
      yaw = 0.45; pitch = 0.22; dist = targetDist = DIST_START;
      auto = true; idleAt = 0;
      resize();
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    close() {
      cancelAnimationFrame(raf);
      raf = 0;
      pointers.clear();
    }
  };
})();
