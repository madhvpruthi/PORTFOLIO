/* The WebGL scene behind the page: an orbital sunrise over Earth on load,
   then deep space (distant planets, the odd meteor) as you scroll, plus
   the project planets, which are rendered here but positioned by the DOM. */

import * as THREE from "three";
import { projects } from "../data";

const sat = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export function createSky(canvas) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = window.innerWidth < 760;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  // capped below 2x: on Retina screens this halves the pixels drawn per frame
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.autoClear = false;

  /* ---------------- sky gradient ---------------- */
  const bgScene = new THREE.Scene();
  const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const skyUniforms = {
    uTop: { value: new THREE.Color("#04060e") },
    uBot: { value: new THREE.Color("#101c3d") },
    uGlow: { value: 0 },
  };
  bgScene.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: `
          uniform vec3 uTop; uniform vec3 uBot; uniform float uGlow;
          varying vec2 vUv;
          void main() {
            vec3 col = mix(uBot, uTop, pow(vUv.y, 0.8));
            // atmosphere light rising off the planet below
            float d = distance(vUv, vec2(0.5, -0.05));
            col += uGlow * vec3(0.22, 0.34, 0.62) * smoothstep(0.7, 0.0, d) * 0.14;
            float n = fract(sin(dot(vUv * 900.0, vec2(12.9898, 78.233))) * 43758.5453);
            gl_FragColor = vec4(col + (n - 0.5) * 0.006, 1.0);
          }`,
      })
    )
  );

  /* ---------------- main scene ---------------- */
  const scene = new THREE.Scene();
  const BASE_FOV = 62;
  const camera = new THREE.PerspectiveCamera(BASE_FOV, window.innerWidth / window.innerHeight, 1, 6000);
  scene.add(camera);

  const ambient = new THREE.AmbientLight(0x8fb4ff, 0.75);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(0xffffff, 3.0);
  keyLight.position.set(-1, 0.9, 0.8);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x8fcaff, 1.1);
  rimLight.position.set(1, -0.3, -0.6);
  scene.add(rimLight);

  function discTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,0.85)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  const disc = discTexture();

  /* ---------------- procedural Earth ---------------- */
  function makeNoise(seed) {
    const perm = new Uint8Array(512);
    let s = seed;
    const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
      const j = (rnd() * (i + 1)) | 0;
      [p[i], p[j]] = [p[j], p[i]];
    }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
    const fade = (t) => t * t * (3 - 2 * t);
    // value noise on a grid that wraps horizontally
    return (x, y, wrap) => {
      const xi = Math.floor(x), yi = Math.floor(y);
      const u = fade(x - xi), v = fade(y - yi);
      const at = (a, b) => perm[(perm[(((a % wrap) + wrap) % wrap + perm[b & 255]) & 255] + b) & 255] / 255;
      return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
    };
  }

  function earthTextures() {
    const W = mobile ? 512 : 1024;
    const H = W / 2;
    const land = document.createElement("canvas");
    const cloud = document.createElement("canvas");
    land.width = cloud.width = W;
    land.height = cloud.height = H;
    const lctx = land.getContext("2d");
    const cctx = cloud.getContext("2d");
    const limg = lctx.createImageData(W, H);
    const cimg = cctx.createImageData(W, H);
    const nA = makeNoise(1337), nB = makeNoise(9021), nC = makeNoise(4477);
    const fbm = (fn, x, y, wrap, oct) => {
      let v = 0, amp = 0.5, f = 1;
      for (let i = 0; i < oct; i++) {
        v += fn(x * f, y * f, wrap * f) * amp;
        amp *= 0.5;
        f *= 2;
      }
      return v;
    };
    const BASE = 8;
    for (let y = 0; y < H; y++) {
      const lat = y / H;
      const yy = (lat - 0.5) * 2;
      for (let x = 0; x < W; x++) {
        const gx = (x / W) * BASE, gy = lat * BASE * 0.5;
        let h = fbm(nA, gx, gy, BASE, 5) * 1.25 - 0.3 - Math.abs(yy) * 0.1;
        const i = (y * W + x) * 4;
        const deep = Math.min(1, Math.max(0, (0.3 - h) * 3.2));
        let r = 12 + (1 - deep) * 26, g = 54 + (1 - deep) * 60, b = 104 + (1 - deep) * 62;
        if (h > 0.27) {
          const dry = fbm(nB, gx * 2.2, gy * 2.2, BASE * 2, 3);
          let lr, lg, lb;
          if (h > 0.5) [lr, lg, lb] = [128, 122, 104];
          else if (dry > 0.55) [lr, lg, lb] = [176, 152, 96];
          else [lr, lg, lb] = [58, 104, 52];
          const shade = 0.82 + fbm(nC, gx * 5, gy * 5, BASE * 5, 2) * 0.36;
          const c = Math.min(1, (h - 0.27) / 0.05);
          const e = c * c * (3 - 2 * c); // feathered coastline
          r = r * (1 - e) + lr * shade * e;
          g = g * (1 - e) + lg * shade * e;
          b = b * (1 - e) + lb * shade * e;
        }
        const ice = Math.max(0, (Math.abs(yy) - 0.8) / 0.2);
        if (ice > 0) {
          const t = Math.min(1, ice * 1.4);
          r = r * (1 - t) + 236 * t;
          g = g * (1 - t) + 242 * t;
          b = b * (1 - t) + 250 * t;
        }
        limg.data[i] = r; limg.data[i + 1] = g; limg.data[i + 2] = b; limg.data[i + 3] = 255;
        let cl = fbm(nB, gx * 1.7 + 40, gy * 1.7, BASE * 1.7, 4);
        cl = Math.max(0, cl * 1.7 - 0.62) * (1 - Math.abs(yy) * 0.45);
        cimg.data[i] = cimg.data[i + 1] = cimg.data[i + 2] = 255;
        cimg.data[i + 3] = Math.min(255, cl * 420);
      }
    }
    lctx.putImageData(limg, 0, 0);
    cctx.putImageData(cimg, 0, 0);
    const lt = new THREE.CanvasTexture(land);
    const ct = new THREE.CanvasTexture(cloud);
    lt.colorSpace = THREE.SRGBColorSpace;
    lt.wrapS = ct.wrapS = THREE.RepeatWrapping;
    return { landTex: lt, cloudTex: ct };
  }
  const { landTex, cloudTex } = earthTextures();

  /* ---------------- starfield ---------------- */
  const STAR_COUNT = mobile ? 2600 : 5400;
  const FIELD_DEPTH = 3000;
  const starPos = new Float32Array(STAR_COUNT * 3);
  const starCol = new Float32Array(STAR_COUNT * 3);
  const tint = new THREE.Color();
  for (let i = 0; i < STAR_COUNT; i++) {
    const r = 140 + Math.random() * 1100;
    const a = Math.random() * Math.PI * 2;
    starPos[i * 3] = Math.cos(a) * r;
    starPos[i * 3 + 1] = Math.sin(a) * r * 0.8;
    starPos[i * 3 + 2] = -Math.random() * FIELD_DEPTH;
    const roll = Math.random();
    // same three tints as before, a few more of the coloured ones
    tint.set(roll > 0.82 ? "#8fcaff" : roll > 0.72 ? "#ffd9b8" : "#ffffff");
    tint.toArray(starCol, i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
  const starMat = new THREE.PointsMaterial({
    size: 5, map: disc, vertexColors: true, transparent: true, opacity: 0.2,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
  });
  scene.add(new THREE.Points(starGeo, starMat));

  /* ---------------- Earth + moon ---------------- */
  const home = new THREE.Group();
  const homeSurface = new THREE.Mesh(
    new THREE.SphereGeometry(900, mobile ? 96 : 144, mobile ? 64 : 96),
    new THREE.MeshStandardMaterial({ map: landTex, roughness: 0.92, metalness: 0.02, transparent: true, opacity: 0 })
  );
  home.add(homeSurface);
  const homeClouds = new THREE.Mesh(
    new THREE.SphereGeometry(904, mobile ? 72 : 112, mobile ? 48 : 80),
    new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, opacity: 0, roughness: 1, metalness: 0, depthWrite: false })
  );
  home.add(homeClouds);
  // thin atmospheric rim, additive, so the limb glows blue
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(918, 96, 64),
    new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color(0.35, 0.6, 1.0) } },
      transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uOpacity; uniform vec3 uColor; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(uColor * f * 1.3, f * uOpacity); }`,
    })
  );
  home.add(atmo);
  home.position.set(0, -1150, -700);
  home.rotation.z = 0.41;
  scene.add(home);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(58, 32, 24),
    new THREE.MeshStandardMaterial({ color: 0x9aa6bd, roughness: 1, metalness: 0, transparent: true, opacity: 0 })
  );
  scene.add(moon);


  /* ---------------- one small satellite in low orbit ----------------
     A realistic little craft: a gold-foil bus, two long solar wings with
     cell grids, a dish and a whip antenna. It travels nose-first (+Z) so
     lookAt() keeps it on its path. */
  function panelTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const x = c.getContext("2d");
    x.fillStyle = "#14275a";
    x.fillRect(0, 0, 256, 64);
    x.strokeStyle = "rgba(160,190,255,0.45)";
    x.lineWidth = 1;
    for (let i = 0; i <= 256; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.stroke(); }
    for (let i = 0; i <= 64; i += 16) { x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const ship = new THREE.Group();
  {
    const foil = new THREE.MeshStandardMaterial({ color: 0xc9a14a, roughness: 0.35, metalness: 0.85 });
    const white = new THREE.MeshStandardMaterial({ color: 0xe9edf3, roughness: 0.45, metalness: 0.3 });
    const panel = new THREE.MeshStandardMaterial({ map: panelTexture(), roughness: 0.3, metalness: 0.55 });
    const strut = new THREE.MeshStandardMaterial({ color: 0x9aa3b0, roughness: 0.5, metalness: 0.7 });

    ship.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1.4), foil));
    [-1, 1].forEach((side) => {
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 6), strut);
      boom.rotation.z = Math.PI / 2;
      boom.position.x = side * 0.85;
      ship.add(boom);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 0.9), panel);
      wing.position.x = side * (1.2 + 1.3);
      ship.add(wing);
    });
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2.6), white);
    dish.material.side = THREE.DoubleSide;
    dish.rotation.x = Math.PI;
    dish.position.set(0, -0.72, 0.2);
    ship.add(dish);
    const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 4), strut);
    whip.position.set(0.3, 0.9, -0.4);
    ship.add(whip);
    ship.userData.mats = [foil, white, panel, strut];
    ship.userData.mats.forEach((m) => (m.transparent = true));
  }
  ship.scale.setScalar(4.2);
  scene.add(ship);
  let shipA = 2.2; // start on the far side, just above the horizon
  const shipNext = new THREE.Vector3();
  function shipPoint(a, out) {
    // low orbit hugging the limb: far side just over the horizon, near side
    // crossing a little way in front of the planet's face
    const w = Math.min(560, 340 * camera.aspect);
    return out.set(Math.cos(a) * w, -226 + Math.sin(a) * 18, -700 - Math.sin(a) * 220);
  }

  /* ---------------- distant planets ---------------- */
  const planets = [];
  function addPlanet({ radius, color, x, y, dist, appear, ring, ringColor, spin, wire = 0.05, body = 0.5 }) {
    const group = new THREE.Group();
    group.position.set(x, y, 0);
    const surface = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 48, 32),
      new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.1, transparent: true, opacity: 0 })
    );
    group.add(surface);
    // a faint lat/long-style mesh over the sphere, so its spin reads clearly
    const wireMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(radius * 1.015, 3),
      new THREE.MeshBasicMaterial({ color: 0x9fc0ff, wireframe: true, transparent: true, opacity: 0 })
    );
    group.add(wireMesh);
    let ringMesh = null;
    if (ring) {
      // a thin, steeply tilted ring: two close hairline bands
      ringMesh = new THREE.Group();
      [[1.62, 1.68, 1], [1.74, 1.77, 0.55]].forEach(([a, b, k]) => {
        const band = new THREE.Mesh(
          new THREE.RingGeometry(radius * a, radius * b, 160),
          new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false })
        );
        band.userData.k = k;
        ringMesh.add(band);
      });
      ringMesh.rotation.set(1.28, 0.1, -0.42);
      group.add(ringMesh);
    }
    scene.add(group);
    planets.push({ group, surface, wireMesh, wire, body, ringMesh, appear, dist, spin: spin || 0.0009 });
  }
  // held at a constant distance ahead of the camera, out toward the edges
  // the featured one: arrives around the Journey section and turns slowly
  addPlanet({ radius: 200, color: 0x2a4f9c, x: 1380, y: -120, dist: 2300, appear: 0.44, ring: true, ringColor: 0xc7d6ff, spin: 0.0024, wire: 0.2, body: 0.62 });
  addPlanet({ radius: 70, color: 0x7a4a5e, x: -1480, y: 460, dist: 2500, appear: 0.6, spin: 0.0016 });
  addPlanet({ radius: 240, color: 0x1d3358, x: -1900, y: -620, dist: 3400, appear: 0.68, spin: 0.0006 });
  addPlanet({ radius: 52, color: 0x4a6f8a, x: 1560, y: 560, dist: 2200, appear: 0.76, spin: 0.0022 });
  addPlanet({ radius: 100, color: 0x6b4a2e, x: -1320, y: -460, dist: 1900, appear: 0.84, spin: 0.0019 });

  /* ---------------- blue haze ----------------
     A few very faint, very large soft clouds that drift up the screen as
     you scroll through the middle of the page. */
  function hazeTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(255,255,255,0.5)");
    g.addColorStop(0.65, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }
  const hazeTex = hazeTexture();
  const haze = [
    { color: "#3d6fd6", x: 900, y: 120, size: 2800, dist: 2600, speed: 900, peak: 0.34 },
    { color: "#5a6fd8", x: 1300, y: -500, size: 2200, dist: 2900, speed: 700, peak: 0.26 },
    { color: "#2f5bb8", x: -1100, y: -200, size: 2400, dist: 3100, speed: 1100, peak: 0.14 },
  ].map((h) => {
    const mat = new THREE.SpriteMaterial({ map: hazeTex, color: new THREE.Color(h.color), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(h.size, h.size * 0.8, 1);
    scene.add(sprite);
    return { ...h, sprite, mat };
  });

  /* ---------------- project worlds ----------------
     One lit sphere per project card, in an orthographic scene where one
     unit is one CSS pixel. Each frame the sphere is moved onto its card's
     slot rect, so layout stays CSS's job and shading stays WebGL's. */
  const projScene = new THREE.Scene();
  const projCamera = new THREE.OrthographicCamera(-window.innerWidth / 2, window.innerWidth / 2, window.innerHeight / 2, -window.innerHeight / 2, -4000, 4000);
  projScene.add(new THREE.AmbientLight(0x9fb6d8, 0.55));
  const projKey = new THREE.DirectionalLight(0xfff4e8, 3.1);
  projKey.position.set(-0.55, 0.62, 0.9);
  projScene.add(projKey);
  const projRim = new THREE.DirectionalLight(0x6fa8ff, 1.35);
  projRim.position.set(0.85, -0.35, -0.5);
  projScene.add(projRim);

  function worldTexture(spec) {
    const W = 1024, H = 512;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, H);
    spec.base.forEach((col, i) => g.addColorStop(i / (spec.base.length - 1), col));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    const wrapped = (fn) => [0, -W, W].forEach(fn); // repeat across the seam

    for (let i = 0; i < spec.mottle; i++) {
      const mx = Math.random() * W, my = Math.random() * H;
      const rx = 40 + Math.random() * 190, ry = 16 + Math.random() * 70;
      const tintC = spec.mottleColors[(Math.random() * spec.mottleColors.length) | 0];
      const alpha = 0.1 + Math.random() * 0.22;
      wrapped((off) => {
        const rg = x.createRadialGradient(mx + off, my, 0, mx + off, my, rx);
        rg.addColorStop(0, tintC);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        x.save();
        x.globalAlpha = alpha;
        x.translate(mx + off, my);
        x.scale(1, ry / rx);
        x.translate(-(mx + off), -my);
        x.fillStyle = rg;
        x.fillRect(mx + off - rx, my - rx, rx * 2, rx * 2);
        x.restore();
      });
    }
    if (spec.bands) {
      for (let i = 0; i < spec.bands.count; i++) {
        x.globalAlpha = 0.06 + Math.random() * 0.16;
        x.fillStyle = spec.bands.colors[(Math.random() * spec.bands.colors.length) | 0];
        x.beginPath();
        x.ellipse(W / 2, Math.random() * H, W, 6 + Math.random() * 26, 0, 0, Math.PI * 2);
        x.fill();
      }
      x.globalAlpha = 1;
    }
    for (let i = 0; i < (spec.craters || 0); i++) {
      const cx = Math.random() * W;
      const cy = H * (0.18 + Math.random() * 0.64);
      const r = 6 + Math.random() * 26;
      wrapped((off) => {
        x.save();
        x.globalAlpha = 0.55;
        x.fillStyle = "rgba(0,0,0,0.85)";
        x.beginPath();
        x.ellipse(cx + off, cy, r, r * 0.72, 0, 0, Math.PI * 2);
        x.fill();
        x.globalAlpha = 0.5;
        x.strokeStyle = spec.rim;
        x.lineWidth = Math.max(1, r * 0.16);
        x.beginPath();
        x.ellipse(cx + off, cy - r * 0.08, r, r * 0.72, 0, Math.PI * 1.05, Math.PI * 2);
        x.stroke();
        x.restore();
      });
    }
    if (spec.storm) {
      const { r } = spec.storm;
      const sx = W * spec.storm.x, sy = H * spec.storm.y;
      wrapped((off) => {
        const rg = x.createRadialGradient(sx + off, sy, 0, sx + off, sy, r);
        rg.addColorStop(0, spec.storm.hot);
        rg.addColorStop(0.55, spec.storm.cool);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        x.save();
        x.translate(sx + off, sy);
        x.scale(1, 0.45);
        x.translate(-(sx + off), -sy);
        x.fillStyle = rg;
        x.fillRect(sx + off - r, sy - r, r * 2, r * 2);
        x.restore();
      });
    }
    if (spec.caps) {
      [[0, 1], [H, -1]].forEach(([edge, dir]) => {
        const cg = x.createLinearGradient(0, edge, 0, edge + dir * H * 0.16);
        cg.addColorStop(0, spec.caps);
        cg.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = cg;
        x.fillRect(0, Math.min(edge, edge + dir * H * 0.16), W, H * 0.16);
      });
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  function ringTexture(color) {
    const W = 512;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = 8;
    const x = c.getContext("2d");
    for (let i = 0; i < W; i++) {
      const t = i / W;
      const gap = Math.abs(Math.sin(t * 9.1)) < 0.16 || Math.abs(t - 0.63) < 0.02;
      x.globalAlpha = gap ? 0.05 : 0.3 + 0.45 * Math.abs(Math.sin(t * 23));
      x.fillStyle = color;
      x.fillRect(i, 0, 1, 8);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const worldSpecs = Object.fromEntries(projects.map((p) => [p.id, p.world]));
  const worlds = [];
  document.querySelectorAll(".planet-slot").forEach((slot) => {
    const spec = worldSpecs[slot.dataset.world];
    if (!spec) return;
    const group = new THREE.Group();
    group.rotation.z = spec.tilt || 0;
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1, 72, 48),
      new THREE.MeshStandardMaterial({ map: worldTexture(spec), roughness: 0.88, metalness: 0.04 })
    );
    group.add(sphere);

    if (spec.ring) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.42, 2.15, 128, 1),
        new THREE.MeshBasicMaterial({ map: ringTexture(spec.ring), side: THREE.DoubleSide, transparent: true, opacity: 0.75, depthWrite: false })
      );
      // map the strip radially so the ring divisions read
      const uv = ring.geometry.attributes.uv;
      const pos = ring.geometry.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - 1.42) / 0.73, 0.5);
      uv.needsUpdate = true;
      ring.rotation.x = Math.PI / 2 - 0.34;
      group.add(ring);
    }

    let orbit = null;
    if (spec.moon) {
      orbit = new THREE.Group();
      orbit.rotation.set(0.42, Math.random() * Math.PI * 2, -0.25);
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(spec.moon.size, 32, 24),
        new THREE.MeshStandardMaterial({
          map: worldTexture({
            base: [spec.moon.color, spec.moon.color],
            mottleColors: ["rgba(0,0,0,0.35)", "rgba(255,255,255,0.35)"],
            mottle: 12, craters: 16, rim: "rgba(255,255,255,0.6)",
          }),
          roughness: 0.95, metalness: 0,
        })
      );
      m.position.x = spec.moon.dist;
      orbit.add(m);
      group.add(orbit);
    }
    projScene.add(group);

    const w = { slot, group, sphere, orbit, spin: 0.0016 + Math.random() * 0.0014, hover: 0, hoverT: 0 };
    const card = slot.closest(".planet-card");
    if (card) {
      card.addEventListener("pointerenter", () => (w.hoverT = 1));
      card.addEventListener("pointerleave", () => (w.hoverT = 0));
      card.addEventListener("focusin", () => (w.hoverT = 1));
      card.addEventListener("focusout", () => (w.hoverT = 0));
    }
    worlds.push(w);
  });

  let worldsVisible = false;
  function syncWorlds() {
    const vw = window.innerWidth, vh = window.innerHeight;
    worldsVisible = false;
    for (const w of worlds) {
      const r = w.slot.getBoundingClientRect();
      if (r.width === 0 || r.bottom < -240 || r.top > vh + 240) {
        w.group.visible = false;
        continue;
      }
      w.group.visible = true;
      worldsVisible = true;
      w.hover += (w.hoverT - w.hover) * 0.12;
      w.group.position.set(r.left + r.width / 2 - vw / 2, vh / 2 - (r.top + r.height / 2), 0);
      w.group.scale.setScalar((r.width / 2) * (1 + w.hover * 0.09));
      w.sphere.rotation.y += w.spin;
      if (w.orbit) w.orbit.rotation.y += 0.006;
    }
  }

  /* ---------------- meteors ---------------- */
  const meteors = [];
  for (let i = 0; i < 4; i++) {
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]);
    const mat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    meteors.push({ line, mat, life: 0, wait: 60 + Math.random() * 500, vx: 0, vy: 0 });
  }
  function launchMeteor(m) {
    const len = 90 + Math.random() * 130;
    m.line.geometry.setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-len, -len * 0.55, 0)]);
    m.line.position.set((Math.random() - 0.5) * 900, 150 + Math.random() * 350, -300 - Math.random() * 700 + camera.position.z);
    m.vx = -5 - Math.random() * 4;
    m.vy = m.vx * 0.55;
    m.life = 1;
  }

  const NEAR_TOP = new THREE.Color("#020204"), NEAR_BOT = new THREE.Color("#07080d");
  const FAR_TOP = new THREE.Color("#010102"), FAR_BOT = new THREE.Color("#040509");
  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    Object.assign(projCamera, { left: -window.innerWidth / 2, right: window.innerWidth / 2, top: window.innerHeight / 2, bottom: -window.innerHeight / 2 });
    projCamera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize, { passive: true });

  let visible = true;
  document.addEventListener("visibilitychange", () => (visible = !document.hidden));

  let camX = 0, camY = 0, time = 0;
  const SUN_WARM = new THREE.Color(1.0, 0.62, 0.32), SKY_BLUE = new THREE.Color(0.35, 0.6, 1.0);

  return function update(state) {
    if (!visible) return;
    const p = state.progress;
    const L = state.launchT;
    const clutter = state.clutter ?? 1;
    time += 0.016;

    /* ---- the sunrise timeline ----
       L < 0    loading: stars fade in over Earth's dark night side
       0 → 1    the sun clears the limb: light sweeps across the planet,
                the atmosphere warms then turns blue, the view settles */
    const sun = reduce ? 1 : L < 0 ? 0 : easeInOut(sat(L, 0, 0.85));
    const settle = reduce ? 1 : L < 0 ? 0 : easeOutCubic(sat(L, 0, 1));

    keyLight.intensity = 0.05 + sun * 2.95;
    ambient.intensity = 0.06 + sun * 0.69;
    rimLight.intensity = 0.25 + sun * 0.85;

    /* ---- sky ---- */
    const far = sat(p, 0.05, 0.45);
    skyUniforms.uTop.value.copy(NEAR_TOP).lerp(FAR_TOP, far);
    skyUniforms.uBot.value.copy(NEAR_BOT).lerp(FAR_BOT, far);

    const flyZ = reduce ? 0 : -p * (FIELD_DEPTH * 0.6);
    starMat.opacity = Math.min(1, time / 2.2) * (0.55 + 0.45 * sun);

    /* ---- Earth ---- */
    const homeIn = 1 - sat(p, 0.06, 0.34);
    skyUniforms.uGlow.value = homeIn * sun;
    homeSurface.material.opacity = homeIn;
    homeClouds.material.opacity = homeIn * 0.7;
    // a warm band at first light that cools to the usual blue
    const warmth = Math.sin(sat(L, 0.05, 0.9) * Math.PI) * (L < 0 ? 0 : 1);
    atmo.material.uniforms.uColor.value.copy(SKY_BLUE).lerp(SUN_WARM, warmth * 0.75);
    atmo.material.uniforms.uOpacity.value = homeIn * (0.18 + 0.82 * sun);
    home.visible = homeIn > 0.01;
    home.rotation.y += 0.00035;
    homeClouds.rotation.y += 0.00012;
    // the camera eases up from closer to the surface while the light comes in
    home.position.set(0, -1150 - p * 900 + (1 - settle) * 140, -700 + flyZ * 0.35);

    const ma = time * 0.06;
    moon.position.set(home.position.x + Math.cos(ma) * 1500, home.position.y + 700 + Math.sin(ma) * 220, home.position.z + Math.sin(ma) * 900);
    moon.material.opacity = homeIn * sun;
    moon.visible = homeIn > 0.01;

    /* ---- the satellite ---- */
    const shipIn = (reduce ? 1 : L < 0 ? 0 : sat(L, 0.55, 1)) * (1 - sat(p, 0.05, 0.2));
    ship.visible = shipIn > 0.02;
    if (ship.visible) {
      shipA += reduce ? 0 : 0.0026;
      const lift = home.position.y + 1150; // ride along as Earth scrolls away
      shipPoint(shipA, ship.position);
      ship.position.z += flyZ * 0.35;
      ship.position.y += lift;
      shipPoint(shipA + 0.02, shipNext);
      shipNext.z += flyZ * 0.35;
      shipNext.y += lift;
      ship.lookAt(shipNext);
      ship.rotateZ(time * 0.15); // a slow roll so the panels catch the light
      ship.userData.mats.forEach((m) => (m.opacity = shipIn));
    }

    /* ---- distant planets ---- */
    for (const pl of planets) {
      const inView = sat(p, pl.appear, pl.appear + 0.12) * clutter;
      pl.surface.material.opacity = inView * pl.body;
      pl.wireMesh.material.opacity = inView * pl.wire;
      if (pl.ringMesh) pl.ringMesh.children.forEach((b) => (b.material.opacity = inView * 0.55 * b.userData.k));
      pl.group.position.z = flyZ - pl.dist;
      // spin the body, not the group, so the ring keeps its tilt
      pl.surface.rotation.y += pl.spin;
      pl.wireMesh.rotation.y += pl.spin;
      pl.group.visible = inView > 0.01;
    }

    /* ---- blue haze: in through Certificates/Journey, gone before Skills ---- */
    const hazeIn = sat(p, 0.36, 0.52) * clutter;
    for (const h of haze) {
      h.mat.opacity = hazeIn * h.peak;
      h.sprite.visible = hazeIn > 0.005;
      // held ahead of the camera and slid upward with the scroll
      h.sprite.position.set(h.x + Math.sin(time * 0.05 + h.x) * 40, h.y + (p - 0.55) * h.speed, flyZ - h.dist);
    }

    /* ---- camera ---- */
    camX += (state.mouseX * 42 - camX) * 0.045;
    camY += (-state.mouseY * 28 - camY) * 0.045;
    camera.position.set(camX, camY, flyZ + 40);
    camera.lookAt(camX * 0.3, camY * 0.3, flyZ - 400);

    /* ---- meteors ---- */
    if (p > 0.3 && !reduce) {
      for (const m of meteors) {
        if (m.life > 0) {
          m.line.position.x += m.vx;
          m.line.position.y += m.vy;
          m.life -= 0.014;
          m.mat.opacity = Math.max(0, Math.sin(m.life * Math.PI)) * 0.85;
        } else if (--m.wait <= 0) {
          m.wait = 200 + Math.random() * 900;
          launchMeteor(m);
        }
      }
    }

    syncWorlds();

    renderer.clear();
    renderer.render(bgScene, bgCamera);
    renderer.clearDepth();
    renderer.render(scene, camera);
    if (worldsVisible) {
      renderer.clearDepth();
      renderer.render(projScene, projCamera);
    }
  };
}
