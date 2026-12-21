/* =========================================================
   3D purple tulip viewer (cartoon style)
   Needs lib/three.min.js. Opened by tapping the tulip in the gift box.
   Drag to spin and tilt, pinch or scroll to zoom.
   ========================================================= */
(function () {
  "use strict";
  const T = window.THREE;
  if (!T) return;

  const OUTLINE = new T.Vector3(0x3b / 255, 0x1d / 255, 0x6e / 255);
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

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
      gradientMap: grad
    });
    const mesh = new T.Mesh(geo, mat);
    if (opts.outline) mesh.add(new T.Mesh(geo, outlineMat(opts.outline)));
    return mesh;
  }

  /* A soft ellipsoid "blob" used for petals and leaves.
     w/h/d are half-sizes, curl leans the tip inward (+z is outward), bend leans it sideways.
     base = true puts the bottom of the shape at y = 0 (for leaves).
     c0 -> c1 blends the colour from base to tip. */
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
      const x = x0 * o.w * (1 - 0.5 * t * t) + (o.bend || 0) * t * t;
      const y = y0 * o.h + (o.base ? o.h : 0);
      const z = z0 * o.d * (1 - 0.25 * t) - (o.curl || 0) * t * t;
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

  /* ---------- the tulip ---------- */
  function buildTulip() {
    const grad = toonGradient();
    const root = new T.Group();
    const flower = new T.Group(); // swayed gently
    root.add(flower);

    // stem
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(0, -2.1, 0),
      new T.Vector3(0.14, -0.8, 0.02),
      new T.Vector3(-0.1, 0.5, -0.02),
      new T.Vector3(0, 1.6, 0)
    ]);
    flower.add(toon(new T.TubeGeometry(curve, 28, 0.1, 12, false), { color: 0x7ed99a, outline: 0.035 }, grad));

    // two leaves
    [0.55, Math.PI + 0.55].forEach((yaw) => {
      const holder = new T.Group();
      holder.position.set(0, -2.05, 0);
      holder.rotation.y = yaw;
      const leaf = toon(
        blobGeo({ w: 0.27, h: 0.95, d: 0.05, bend: 0.75, base: true, c0: 0x4fbf75, c1: 0x9fe8b0 }),
        { vertexColors: true, outline: 0.03 }, grad
      );
      leaf.rotation.z = -0.1;
      holder.add(leaf);
      flower.add(holder);
    });

    // head: 3 outer petals + 3 inner petals form the cup
    const head = new T.Group();
    head.position.set(0, 2.3, 0);
    head.scale.setScalar(1.15);
    flower.add(head);

    const petal = (angle, radius, o, tilt) => {
      const holder = new T.Group();
      holder.rotation.y = angle;
      const m = toon(blobGeo(o), { vertexColors: true, outline: 0.03 }, grad);
      m.position.z = radius;
      m.rotation.x = -tilt;
      holder.add(m);
      head.add(holder);
    };
    const inner = { w: 0.36, h: 0.8, d: 0.2, curl: 0.2, c0: 0x8a4bdc, c1: 0xdcb0ff };
    const outer = { w: 0.4, h: 0.86, d: 0.22, curl: 0.24, c0: 0x7b3fd0, c1: 0xc79bff };
    for (let i = 0; i < 3; i++) petal(Math.PI / 3 + (i * 2 * Math.PI) / 3, 0.22, inner, 0.08);
    for (let i = 0; i < 3; i++) petal((i * 2 * Math.PI) / 3, 0.34, outer, 0.14);

    // cute face on the front petal
    const face = new T.Group();
    face.position.set(0, -0.4, 0.575);
    face.scale.setScalar(1.35);
    head.add(face);
    const dark = { color: 0x3b1d6e };
    [-0.15, 0.15].forEach((x) => {
      const eye = toon(new T.SphereGeometry(0.05, 16, 12), dark, grad);
      eye.scale.set(1, 1.25, 0.5);
      eye.position.set(x, 0.08, -0.012);
      face.add(eye);
      const shine = toon(new T.SphereGeometry(0.016, 8, 6), { color: 0xffffff }, grad);
      shine.position.set(x + 0.014, 0.105, 0.018);
      face.add(shine);
      const blush = toon(new T.SphereGeometry(0.06, 14, 10), { color: 0xff9ed8 }, grad);
      blush.scale.set(1.3, 0.8, 0.3);
      blush.position.set(x * 1.6, -0.03, -0.045);
      face.add(blush);
    });
    const smile = toon(new T.TorusGeometry(0.055, 0.014, 8, 18, Math.PI), dark, grad);
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.035, -0.012);
    face.add(smile);

    // floating sparkles
    const sparkles = [];
    const sparkColors = [0xffe066, 0xff9ed8, 0xffffff, 0xc9a7ff];
    for (let i = 0; i < 9; i++) {
      const s = toon(new T.OctahedronGeometry(0.09 + (i % 3) * 0.025), { color: sparkColors[i % 4] }, grad);
      const ang = (i / 9) * Math.PI * 2 + 0.4;
      const r = 1.35 + (i % 3) * 0.28;
      s.userData = { ang, r, y: -0.9 + (i * 0.52) % 4.2, spin: 0.8 + (i % 4) * 0.4, phase: i * 1.3 };
      s.position.set(Math.cos(ang) * r, s.userData.y, Math.sin(ang) * r);
      root.add(s);
      sparkles.push(s);
    }

    root.userData.update = (t) => {
      flower.rotation.z = Math.sin(t * 1.1) * 0.025;
      head.rotation.y = Math.sin(t * 0.7) * 0.05;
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
  const TARGET = new T.Vector3(0, 0.45, 0);
  const DIST_MIN = 4.5, DIST_MAX = 14, DIST_START = 9.4;
  let renderer, scene, camera, tulip, stage;
  let raf = 0, last = 0, ready = false;
  let yaw = 0.5, pitch = 0.16, dist = DIST_START, targetDist = DIST_START;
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
        pitch = clamp(pitch + dy * 0.008, -0.5, 1.35);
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
    // lights ride on the camera so the flower is always lit from the front
    const ambient = new T.AmbientLight(0xffffff, 0.52);
    const key = new T.DirectionalLight(0xffffff, 0.5);
    key.position.set(3, 4, 5);
    const rim = new T.DirectionalLight(0xffc4ec, 0.22);
    rim.position.set(-4, 1, -2);
    camera.add(ambient, key, rim);
    scene.add(camera);

    tulip = buildTulip();
    scene.add(tulip);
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
    TARGET.y = 0.45 + clamp((DIST_START - dist) / (DIST_START - DIST_MIN), 0, 1) * 1.9;
    tulip.userData.update(now / 1000);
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
        if (note) note.textContent = "Your phone can't show the 3D tulip 🌷";
        return;
      }
      if (note) note.hidden = true;
      yaw = 0.5; pitch = 0.16; dist = targetDist = DIST_START;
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
