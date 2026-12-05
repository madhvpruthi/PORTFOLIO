/* The page's interactive layer. React renders the markup once; everything
   that moves every frame is driven from here by one requestAnimationFrame
   loop, so the DOM and the WebGL scene read the same scroll value. */

import { experience } from "../data";
import { FORMATIONS } from "./formations";

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const range = (v, from, to) => clamp01((v - from) / (to - from));
const $ = (id) => document.getElementById(id);

let started = false;

export function startEngine() {
  if (started) return;
  started = true;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const root = document.documentElement;
  document.body.classList.add("loading");

  const state = {
    scrollY: 0,
    progress: 0,
    launchT: -1, // <0 loading, 0→1 the warp jump, 1 arrived
    clutter: 1,
    mouseX: 0,
    mouseY: 0,
  };

  /* ---------------- inertia scrolling ----------------
     Moves the real scroll position, so sticky, anchors and the scrollbar
     keep working. */
  const smooth = { enabled: finePointer && !reduceMotion, target: 0, current: 0, ease: 0.09, lastSet: -1, running: false };
  const maxScroll = () => Math.max(0, root.scrollHeight - window.innerHeight);

  function smoothTick() {
    const diff = smooth.target - smooth.current;
    if (Math.abs(diff) < 0.35) {
      smooth.current = smooth.target;
      smooth.running = false;
    } else smooth.current += diff * smooth.ease;
    smooth.lastSet = Math.round(smooth.current);
    window.scrollTo(0, smooth.current);
    if (smooth.running) requestAnimationFrame(smoothTick);
  }
  const startSmooth = () => {
    if (!smooth.running) {
      smooth.running = true;
      requestAnimationFrame(smoothTick);
    }
  };

  if (smooth.enabled) {
    smooth.target = smooth.current = window.scrollY;
    window.addEventListener(
      "wheel",
      (e) => {
        const cl = document.body.classList;
        if (e.ctrlKey || cl.contains("loading") || cl.contains("menu-open") || cl.contains("modal-open")) return;
        e.preventDefault();
        const unit = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? window.innerHeight : 1;
        smooth.target = Math.min(maxScroll(), Math.max(0, smooth.target + e.deltaY * unit));
        startSmooth();
      },
      { passive: false }
    );
    window.addEventListener(
      "scroll",
      () => {
        if (Math.abs(window.scrollY - smooth.lastSet) > 2) smooth.target = smooth.current = window.scrollY;
      },
      { passive: true }
    );
  }

  function scrollToY(y) {
    const dest = Math.min(maxScroll(), Math.max(0, y));
    if (smooth.enabled) {
      smooth.target = dest;
      startSmooth();
    } else window.scrollTo({ top: dest, behavior: reduceMotion ? "auto" : "smooth" });
  }

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const el = document.querySelector(a.getAttribute("href"));
      if (!el) return;
      e.preventDefault();
      scrollToY(el.getBoundingClientRect().top + window.scrollY - 10);
    });
  });

  /* ---------------- reticle cursor ----------------
     The dot follows the pointer exactly; the four brackets chase it and
     lock onto the box of any link or button under it. */
  if (finePointer) {
    const dot = $("cursor-dot");
    const ret = $("reticle");
    const R = { x: 0, y: 0, w: 26, h: 26 };
    const T = { x: 0, y: 0, w: 26, h: 26 };
    let locked = null;

    window.addEventListener("pointermove", (e) => {
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      document.body.classList.add("cursor-on");
      if (!locked) Object.assign(T, { x: e.clientX, y: e.clientY, w: 26, h: 26 });
    });
    document.addEventListener("pointerover", (e) => {
      const hit = e.target.closest("a, button");
      if (!hit || hit.hasAttribute("data-no-lock")) return;
      locked = hit;
      ret.classList.add("locked");
    });
    document.addEventListener("pointerout", (e) => {
      const next = e.relatedTarget?.closest?.("a, button");
      if (locked && (!next || next.hasAttribute("data-no-lock"))) {
        locked = null;
        ret.classList.remove("locked");
      }
    });
    document.addEventListener("pointerleave", () => document.body.classList.remove("cursor-on"));

    (function reticleTick() {
      if (locked) {
        const b = locked.getBoundingClientRect();
        Object.assign(T, { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width + 16, h: b.height + 16 });
      }
      R.x = lerp(R.x, T.x, 0.34);
      R.y = lerp(R.y, T.y, 0.34);
      R.w = lerp(R.w, T.w, 0.28);
      R.h = lerp(R.h, T.h, 0.28);
      ret.style.width = R.w + "px";
      ret.style.height = R.h + "px";
      ret.style.transform = `translate(${R.x - R.w / 2}px, ${R.y - R.h / 2}px)`;
      requestAnimationFrame(reticleTick);
    })();
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      state.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  /* ---------------- hero ---------------- */
  const heroName = $("hero-name");
  const nameWrap = $("hero-name-wrap");
  const nameSat = $("name-sat");

  // a small satellite on an ellipse around the name, behind it on the far side
  function renderNameSat(t) {
    if (!nameWrap.offsetWidth) return;
    const w = nameWrap.offsetWidth;
    const h = nameWrap.offsetHeight;
    const a = t * 0.5;
    const depth = (Math.cos(a) + 1) / 2;
    const x = w / 2 + Math.sin(a) * (w * 0.56);
    const y = h / 2 + Math.cos(a) * (h * 0.62);
    const scale = 0.65 + depth * 0.5;
    nameSat.style.transform = `translate(${x}px, ${y}px) scale(${scale.toFixed(3)}) rotate(${(Math.sin(a) * 16).toFixed(2)}deg)`;
    nameSat.style.zIndex = depth > 0.5 ? 3 : 1;
    nameSat.style.filter = `brightness(${(0.55 + depth * 0.45).toFixed(2)})`;
  }

  // live local time in the hero corner
  const clock = $("hero-clock");
  const fmt = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  const updateClock = () => (clock.textContent = fmt.format(new Date()));
  updateClock();
  setInterval(updateClock, 15000);

  /* ---------------- reveal on scroll ----------------
     A sweep instead of IntersectionObserver: a fast scroll can jump an
     element past the viewport between observer checks and leave it hidden. */
  let pendingReveals = Array.from(document.querySelectorAll(".reveal"));
  function sweepReveals() {
    if (!pendingReveals.length) return;
    const line = window.innerHeight * 0.88;
    // at the very bottom nothing can scroll any higher, so reveal what's left on screen
    const atBottom = window.scrollY >= maxScroll() - 4;
    pendingReveals = pendingReveals.filter((el) => {
      const top = el.getBoundingClientRect().top;
      if (top > line && !(atBottom && top < window.innerHeight)) return true;
      el.classList.add("show");
      return false;
    });
  }

  /* ---------------- certificate signal traces ----------------
     Two copies of a seeded noise trace in an SVG twice the box width;
     CSS slides it left by half for a seamless loop. */
  document.querySelectorAll(".dsn-wave").forEach((wave, i) => {
    const STEP = 2, HALF = 100, MID = 11;
    let seed = (i + 1) * 9301;
    const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const vals = [];
    for (let x = 0; x <= HALF - STEP; x += STEP) {
      const burst = rand() > 0.86 ? 1 : 0.28;
      vals.push(MID + (rand() - 0.5) * 17 * burst);
    }
    const pts = [];
    for (let copy = 0; copy < 2; copy++) vals.forEach((v, k) => pts.push(`${copy * HALF + k * STEP},${v.toFixed(1)}`));
    pts.push(`${2 * HALF},${vals[0].toFixed(1)}`);
    wave.innerHTML = `<svg viewBox="0 0 200 22" preserveAspectRatio="none"><polyline points="${pts.join(" ")}"/></svg>`;
  });

  /* ---------------- experience constellations ---------------- */
  const ART = `${import.meta.env.BASE_URL}constellations/`;
  const SVGNS = "http://www.w3.org/2000/svg";
  const constStage = $("const-stage");
  const constLines = $("const-lines");
  const constTies = $("const-ties");
  const constMinor = $("const-minor");
  const constFig = $("const-fig");
  const constDots = $("const-dots");

  let formIndex = 0;
  let figTimer = 0;
  let constBoxCache = null;
  const stars = [];
  const pos = experience.map(() => ({ x: 0, y: 0, tx: 0, ty: 0 }));
  const labelOff = experience.map(() => ({ dx: 16, dy: -20, w: 0, h: 0 }));

  experience.forEach((job, i) => {
    const star = document.createElement("div");
    star.className = "star";
    star.innerHTML =
      `<button class="star-hit"></button><span class="star-dot"></span><span class="star-num">${i + 1}</span>` +
      '<span class="star-label"><span class="star-org"></span><span class="star-role"></span><span class="star-when"></span></span>';
    star.querySelector(".star-hit").setAttribute("aria-label", job.org);
    star.querySelector(".star-org").textContent = job.org;
    star.querySelector(".star-role").textContent = job.role;
    star.querySelector(".star-when").textContent = job.when;
    const on = () => stars.forEach((s, n) => s.classList.toggle("on", n === i));
    const hit = star.querySelector(".star-hit");
    hit.addEventListener("pointerenter", on);
    hit.addEventListener("focus", on);
    constStage.appendChild(star);
    stars.push(star);
  });

  FORMATIONS.forEach((f, i) => {
    const d = document.createElement("button");
    d.setAttribute("aria-label", f.name);
    d.addEventListener("click", () => setFormation(i));
    constDots.appendChild(d);
  });

  // stars live in a fixed 4:3 box fitted to the stage, so shapes never distort
  function constBox() {
    const r = constStage.getBoundingClientRect();
    const padX = Math.min(170, r.width * 0.17);
    const padY = Math.min(70, r.height * 0.11);
    const availW = Math.max(60, r.width - padX * 2);
    const availH = Math.max(60, r.height - padY * 2);
    let w = availW;
    let h = w * 0.75;
    if (h > availH) {
      h = availH;
      w = h / 0.75;
    }
    return { x: (r.width - w) / 2, y: (r.height - h) / 2, w, h, sw: r.width, sh: r.height };
  }

  // greedy label placement: first spot inside the stage that clears every label so far
  function layoutLabels(box) {
    const placed = [];
    const order = stars.map((_, i) => i).sort((a, b) => pos[a].ty - pos[b].ty);
    for (const i of order) {
      const el = stars[i].querySelector(".star-label");
      const lw = el.offsetWidth;
      const lh = el.offsetHeight;
      const sx = pos[i].tx;
      const sy = pos[i].ty;
      const gap = 16;
      const sides = sx > box.sw / 2 ? ["left", "right"] : ["right", "left"];
      const cands = [];
      for (const side of sides)
        for (const dy of [0, -0.55, 0.55, -1.05, 1.05, -1.6, 1.6, -2.2, 2.2, -2.9, 2.9])
          cands.push({ side, lx: side === "right" ? sx + gap : sx - gap - lw, ly: sy - lh / 2 + dy * lh });
      for (const dx of [0, -0.3, 0.3]) {
        cands.push({ side: "right", lx: sx - lw / 2 + dx * lw, ly: sy - lh - 20 });
        cands.push({ side: "right", lx: sx - lw / 2 + dx * lw, ly: sy + 20 });
      }
      const overlap = (c) =>
        placed.reduce((sum, p) => {
          const ox = Math.min(c.lx + lw, p.x + p.w) - Math.max(c.lx, p.x);
          const oy = Math.min(c.ly + lh, p.y + p.h) - Math.max(c.ly, p.y);
          return sum + (ox > 0 && oy > 0 ? ox * oy : 0);
        }, 0);

      let best = null;
      let bestScore = Infinity;
      for (const c of cands) {
        if (c.lx < 2 || c.lx + lw > box.sw - 2 || c.ly < 2 || c.ly + lh > box.sh - 2) continue;
        const s = overlap(c);
        if (s === 0) {
          best = c;
          break;
        }
        if (s < bestScore) {
          bestScore = s;
          best = c;
        }
      }
      if (!best) {
        best = { ...cands[0] };
        best.lx = Math.max(2, Math.min(best.lx, box.sw - lw - 2));
        best.ly = Math.max(2, Math.min(best.ly, box.sh - lh - 2));
      }
      placed.push({ x: best.lx, y: best.ly, w: lw, h: lh });
      stars[i].dataset.side = best.side;
      el.style.setProperty("--lx", (best.lx - sx).toFixed(1) + "px");
      el.style.setProperty("--ly", (best.ly - sy).toFixed(1) + "px");
      labelOff[i] = { dx: best.lx - sx, dy: best.ly - sy, w: lw, h: lh };
    }
  }

  function setFormation(i) {
    formIndex = (i + FORMATIONS.length) % FORMATIONS.length;
    const f = FORMATIONS[formIndex];
    $("const-name").textContent = f.name;
    $("const-sub").textContent = `${formIndex + 1} of ${FORMATIONS.length}`;
    Array.from(constDots.children).forEach((d, n) => d.setAttribute("aria-current", n === formIndex ? "true" : "false"));

    // masks can't transition, so fade out, swap the art, fade back
    constFig.style.opacity = "0";
    clearTimeout(figTimer);
    figTimer = setTimeout(() => {
      constFig.style.setProperty("--art", `url("${ART}${f.art}")`);
      constFig.style.opacity = "";
    }, 220);

    const box = constBox();
    const grow = 0.22;
    Object.assign(constFig.style, {
      left: box.x - (box.w * grow) / 2 + "px",
      top: box.y - (box.h * grow) / 2 + "px",
      width: box.w * (1 + grow) + "px",
      height: box.h * (1 + grow) + "px",
    });

    f.jobs.forEach((si, n) => {
      pos[n].tx = box.x + f.stars[si][0] * box.w;
      pos[n].ty = box.y + f.stars[si][1] * box.h;
    });

    constMinor.replaceChildren();
    f.stars.forEach((pt, si) => {
      if (f.jobs.includes(si)) return;
      const c = document.createElementNS(SVGNS, "circle");
      c.setAttribute("cx", box.x + pt[0] * box.w);
      c.setAttribute("cy", box.y + pt[1] * box.h);
      c.setAttribute("r", 2.6);
      c.setAttribute("class", "const-minor-star");
      constMinor.appendChild(c);
    });

    constTies.replaceChildren(
      ...stars.map(() => {
        const l = document.createElementNS(SVGNS, "line");
        l.setAttribute("class", "const-tie");
        return l;
      })
    );
    constLines.replaceChildren(
      ...f.lines.map(() => {
        const l = document.createElementNS(SVGNS, "line");
        l.setAttribute("class", "const-line");
        return l;
      })
    );

    constBoxCache = box;
    layoutLabels(box);
  }

  function starXY(f, si, box) {
    const j = f.jobs.indexOf(si);
    if (j >= 0) return [pos[j].x, pos[j].y];
    return [box.x + f.stars[si][0] * box.w, box.y + f.stars[si][1] * box.h];
  }

  let constOnScreen = false;
  new IntersectionObserver(([e]) => (constOnScreen = e.isIntersecting), { rootMargin: "20% 0px" }).observe(constStage);

  function renderConstellation() {
    if (!constStage.offsetWidth || !constBoxCache) return;
    for (const p of pos) {
      p.x = lerp(p.x, p.tx, 0.09);
      p.y = lerp(p.y, p.ty, 0.09);
    }
    stars.forEach((s, i) => (s.style.transform = `translate(${pos[i].x}px, ${pos[i].y}px)`));

    const f = FORMATIONS[formIndex];
    const box = constBoxCache;
    const ties = constTies.children;
    stars.forEach((_, i) => {
      const t = ties[i];
      if (!t) return;
      const o = labelOff[i];
      const sx = pos[i].x;
      const sy = pos[i].y;
      const cx = Math.max(sx + o.dx, Math.min(sx, sx + o.dx + o.w));
      const cy = Math.max(sy + o.dy, Math.min(sy, sy + o.dy + o.h));
      t.setAttribute("x1", sx);
      t.setAttribute("y1", sy);
      t.setAttribute("x2", cx);
      t.setAttribute("y2", cy);
      t.style.opacity = Math.hypot(cx - sx, cy - sy) > 13 ? 1 : 0;
    });
    const segs = constLines.children;
    f.lines.forEach((seg, n) => {
      const a = starXY(f, seg[0], box);
      const b = starXY(f, seg[1], box);
      const l = segs[n];
      if (!l) return;
      l.setAttribute("x1", a[0]);
      l.setAttribute("y1", a[1]);
      l.setAttribute("x2", b[0]);
      l.setAttribute("y2", b[1]);
    });
  }

  $("const-prev").addEventListener("click", () => setFormation(formIndex - 1));
  $("const-next").addEventListener("click", () => setFormation(formIndex + 1));

  // horizontal swipe / drag changes formation; vertical drags still scroll
  {
    let startX = null;
    let startY = null;
    let done = false;
    constStage.addEventListener("pointerdown", (e) => {
      startX = e.clientX;
      startY = e.clientY;
      done = false;
    });
    constStage.addEventListener("pointermove", (e) => {
      if (startX === null || done) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
        setFormation(formIndex + (dx < 0 ? 1 : -1));
        done = true;
      }
    });
    const end = () => (startX = null);
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => constStage.addEventListener(ev, end));
    constStage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") setFormation(formIndex - 1);
      if (e.key === "ArrowRight") setFormation(formIndex + 1);
    });
  }

  /* ---------------- skills sphere ---------------- */
  const stage = $("cloud-stage");
  const tags = Array.from(stage.querySelectorAll(".cloud-tag"));
  const cloud = { rx: 200, ry: 200, maxHalf: 110, angleX: -0.25, angleY: 0, velX: 0.0012, velY: 0.0028, dragging: false, flat: false, lastX: 0, lastY: 0, points: [] };
  const FONT = { 3: 0.9, 2: 0.7, 1: 0.56 };

  function buildCloud() {
    const n = tags.length;
    cloud.points = tags.map((tag, i) => {
      // Fibonacci sphere: even spacing, no clumps
      const phi = Math.acos(-1 + (2 * i + 1) / n);
      const theta = Math.sqrt(n * Math.PI) * phi;
      tag.style.fontSize = FONT[tag.dataset.weight] + "rem";
      return { el: tag, x: Math.cos(theta) * Math.sin(phi), y: Math.sin(theta) * Math.sin(phi), z: Math.cos(phi) };
    });
    cloud.maxHalf = Math.max(...tags.map((t) => t.offsetWidth)) / 2;
    sizeCloud();
  }

  function sizeCloud() {
    cloud.flat = stage.clientWidth < 560;
    stage.classList.toggle("flat", cloud.flat);
    if (cloud.flat) {
      for (const p of cloud.points) {
        const color = p.el.style.color;
        p.el.style.cssText = `font-size:${FONT[p.el.dataset.weight]}rem;color:${color}`;
      }
      return;
    }
    const r = stage.getBoundingClientRect();
    // perspective pushes tags out to ~1.175r, so clamp the radius on both axes
    const K = 1.2;
    const OVAL = 1.18;
    const roomX = (r.width / 2 - (cloud.maxHalf || 110) - 8) / (K * OVAL);
    const roomY = (r.height / 2 - 16) / K;
    const rad = Math.max(110, Math.min(r.width * 0.36, roomX, roomY));
    cloud.rx = rad * OVAL;
    cloud.ry = rad;
  }

  let cloudOnScreen = false;
  new IntersectionObserver(([e]) => (cloudOnScreen = e.isIntersecting), { rootMargin: "15% 0px" }).observe(stage);

  function renderCloud() {
    if (!cloudOnScreen || cloud.flat) return;
    const cx = stage.clientWidth / 2;
    const cy = stage.clientHeight / 2;
    const fov = cloud.rx * 1.9;
    if (!cloud.dragging) {
      cloud.angleY += cloud.velY;
      cloud.angleX += cloud.velX;
      cloud.velY = lerp(cloud.velY, 0.0028, 0.02);
      cloud.velX = lerp(cloud.velX, 0.0012, 0.02);
    }
    const cosY = Math.cos(cloud.angleY), sinY = Math.sin(cloud.angleY);
    const cosX = Math.cos(cloud.angleX), sinX = Math.sin(cloud.angleX);
    for (const p of cloud.points) {
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;
      const X = x1 * cloud.rx;
      const Y = y2 * cloud.ry;
      const Z = z2 * cloud.rx;
      const scale = fov / (fov + Z);
      p.el.style.left = cx + X * scale + "px";
      p.el.style.top = cy + Y * scale + "px";
      p.el.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      p.el.style.zIndex = Math.round(scale * 200);
      if (!p.el.classList.contains("dim")) {
        const depth = clamp01((scale - 0.5) / 0.85);
        p.el.style.opacity = (0.12 + 0.88 * depth * depth).toFixed(3);
      }
    }
  }

  stage.addEventListener("pointerdown", (e) => {
    if (cloud.flat) return;
    cloud.dragging = true;
    cloud.lastX = e.clientX;
    cloud.lastY = e.clientY;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!cloud.dragging) return;
    const dx = e.clientX - cloud.lastX;
    const dy = e.clientY - cloud.lastY;
    cloud.lastX = e.clientX;
    cloud.lastY = e.clientY;
    cloud.angleY += dx * 0.005;
    cloud.angleX -= dy * 0.005;
    cloud.velY = dx * 0.0016;
    cloud.velX = -dy * 0.0016;
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => stage.addEventListener(ev, () => (cloud.dragging = false)));

  document.querySelectorAll(".skills-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".skills-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.dataset.filter;
      tags.forEach((tag) => {
        const matches = cat === "all" || tag.dataset.cat === cat;
        tag.classList.toggle("dim", !matches);
        tag.classList.toggle("match", matches && cat !== "all");
      });
    });
  });

  /* ---------------- the one frame loop ---------------- */
  const heroPin = $("hero-pin");
  const skillsSection = $("skills");
  let skyUpdate = null;

  // highlight the nav link for whichever section holds the middle of the screen
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[data-nav]"));
  const navSections = navLinks.map((a) => document.getElementById(a.dataset.nav));
  let activeNav = -1;
  let frame = 0;
  function updateActiveNav() {
    const mid = window.innerHeight * 0.5;
    let idx = -1;
    navSections.forEach((sec, i) => {
      if (sec && sec.getBoundingClientRect().top <= mid) idx = i;
    });
    if (idx !== activeNav) {
      navLinks.forEach((a, i) => a.classList.toggle("active", i === idx));
      activeNav = idx;
    }
  }

  function tick() {
    if (++frame % 8 === 0) updateActiveNav();
    state.scrollY = window.scrollY;
    const max = maxScroll();
    state.progress = max > 0 ? clamp01(state.scrollY / max) : 0;
    root.style.setProperty("--p", state.progress.toFixed(4));

    const hp = heroPin.getBoundingClientRect();
    root.style.setProperty("--hero-out", clamp01(-hp.top / (hp.height - window.innerHeight || 1)).toFixed(4));

    // clear the scenery before Skills so it doesn't fight the tag sphere
    const skillsTop = skillsSection.getBoundingClientRect().top + state.scrollY;
    state.clutter = 1 - range(state.scrollY, skillsTop - window.innerHeight * 1.4, skillsTop - window.innerHeight * 0.35);

    // skip per-frame DOM writes for things that are off screen
    if (hp.bottom > 0) renderNameSat(performance.now() * 0.00042);
    if (constOnScreen) renderConstellation();
    sweepReveals();
    renderCloud();
    if (skyUpdate) skyUpdate(state);
    requestAnimationFrame(tick);
  }

  window.addEventListener(
    "resize",
    () => {
      sizeCloud();
      setFormation(formIndex);
    },
    { passive: true }
  );

  /* ---------------- loading screen → sunrise ----------------
     The counter follows real load progress (fonts, images, WebGL scene),
     but never runs faster than MIN_INTRO_MS so the intro has a moment to
     breathe. Then the sun comes up over Earth and the page fades in. */
  const preloader = $("preloader");
  const preFill = $("pre-bar-fill");
  const preCount = $("pre-count");
  const MIN_INTRO_MS = reduceMotion ? 0 : 1800;
  const tLoad0 = performance.now();
  let loaded = 0;
  let shown = 0;
  const bump = () => (loaded = Math.min(100, loaded + 100 / 3));

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(bump);
  Promise.all(
    Array.from(document.images).map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((res) => {
            img.addEventListener("load", res, { once: true });
            img.addEventListener("error", res, { once: true });
          })
    )
  ).then(bump);

  // the 3D scene is code-split; load it and hand it to the frame loop
  import("./sky")
    .then(({ createSky }) => {
      try {
        skyUpdate = createSky($("sky-canvas"));
      } catch (err) {
        console.warn("WebGL unavailable, using CSS fallback", err);
        document.body.classList.add("no-webgl");
      }
    })
    .catch(() => document.body.classList.add("no-webgl"))
    .finally(bump);
  setTimeout(() => (loaded = 100), 6000); // never trap anyone behind a slow load

  const SUNRISE_MS = reduceMotion ? 1 : 3400;
  let counting = true;

  function beginSunrise() {
    counting = false;
    const t0 = performance.now();
    preCount.textContent = "100";
    preloader.classList.add("leaving");
    requestAnimationFrame(function fly(now) {
      const t = Math.min(1, (now - t0) / SUNRISE_MS);
      state.launchT = t;
      if (t > 0.28) {
        preloader.classList.add("done");
        document.body.classList.remove("loading");
        heroName.classList.add("lit");
      }
      if (t < 1) requestAnimationFrame(fly);
      else {
        state.launchT = 1;
        preloader.style.display = "none";
      }
    });
  }

  (function preTick() {
    if (!counting) return;
    const timeCap = MIN_INTRO_MS ? ((performance.now() - tLoad0) / MIN_INTRO_MS) * 100 : 100;
    shown = lerp(shown, Math.min(loaded, timeCap), 0.08);
    if (loaded >= 100 && timeCap >= 100 && shown > 99) shown = 100;
    preFill.style.right = 100 - shown + "%";
    preCount.textContent = String(Math.min(99, Math.round(shown))).padStart(2, "0");
    if (shown >= 99.5) setTimeout(beginSunrise, 300);
    else requestAnimationFrame(preTick);
  })();

  FORMATIONS.forEach((f) => {
    const i = new Image();
    i.src = ART + f.art;
  });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    buildCloud();
    setFormation(0);
    tick();
  });
}
