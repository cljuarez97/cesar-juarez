/*
 * Portfolio behaviour: mobile nav, active section, scroll reveal, project
 * capture tilt and the decorative background (world map + flight arcs,
 * circuit traces, waveform).
 *
 * Loaded as a classic deferred script on purpose: ES modules are blocked by
 * CORS when the page is opened straight from disk (file://).
 */
'use strict';

const root = document.documentElement;
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

/* --------------------------------------------------------------------------
   Navigation
   -------------------------------------------------------------------------- */
function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  const desktopQuery = window.matchMedia('(min-width: 900px)');
  root.classList.add('has-nav-toggle');
  toggle.hidden = false;

  const setOpen = (open, { returnFocus = false } = {}) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.nav-toggle__label').textContent = open ? 'Cerrar' : 'Menú';
    nav.classList.toggle('is-open', open);
    if (!open && returnFocus) toggle.focus();
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false, { returnFocus: true });
    }
  });

  document.addEventListener('click', (event) => {
    if (nav.classList.contains('is-open') && !event.target.closest('[data-header]')) {
      setOpen(false);
    }
  });

  desktopQuery.addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
}

function initActiveSection() {
  const links = new Map();
  document.querySelectorAll('.site-nav a[href^="#"]').forEach((link) => {
    const section = document.querySelector(link.getAttribute('href'));
    if (section) links.set(section, link);
  });
  if (!links.size || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.removeAttribute('aria-current'));
        links.get(entry.target).setAttribute('aria-current', 'true');
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );

  links.forEach((_, section) => observer.observe(section));
}

/* --------------------------------------------------------------------------
   Scroll state and reveal
   -------------------------------------------------------------------------- */
function initScrollState(onHeroChange) {
  const hero = document.querySelector('[data-hero]');
  if (!hero || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      const heroVisible = entry.isIntersecting;
      root.classList.toggle('is-scrolled', !heroVisible);
      onHeroChange(heroVisible);
    },
    { threshold: 0.35 }
  );
  observer.observe(hero);
}

function initReveal() {
  if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) return;

  const items = Array.from(document.querySelectorAll('[data-reveal]'));
  const viewportBottom = window.innerHeight;

  // Only hide what is still below the fold, so nothing flashes on load.
  const pending = items.filter((item) => item.getBoundingClientRect().top > viewportBottom * 0.92);
  if (!pending.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('reveal-pending');
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
  );

  // Siblings that enter together get a short stagger.
  pending.forEach((item) => {
    const siblings = Array.from(item.parentElement.children).filter((el) => el.hasAttribute('data-reveal'));
    const index = siblings.indexOf(item);
    if (index > 0) item.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 70}ms`);
    item.classList.add('reveal-pending');
    observer.observe(item);
  });
}

/* --------------------------------------------------------------------------
   Background scene
   -------------------------------------------------------------------------- */

// Coarse continent outlines [lon, lat]. Only used to place dots, so detail is not needed.
const LAND = [
  // North America
  [[-168, 66], [-162, 70], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-65, 62], [-60, 55], [-55, 50], [-66, 45], [-70, 42], [-76, 38], [-81, 31], [-80, 25], [-82, 28], [-88, 30], [-97, 27], [-97, 21], [-92, 18], [-87, 21], [-88, 16], [-84, 12], [-83, 9], [-78, 8], [-80, 7], [-86, 11], [-92, 14], [-96, 16], [-105, 20], [-110, 24], [-112, 30], [-115, 30], [-110, 23], [-118, 33], [-124, 40], [-124, 48], [-130, 54], [-140, 59], [-152, 58], [-165, 54], [-158, 58], [-165, 62]],
  // Greenland
  [[-55, 60], [-45, 60], [-20, 70], [-18, 80], [-35, 83], [-60, 82], [-72, 77], [-58, 70]],
  // Cuba
  [[-85, 22], [-80, 23], [-74, 20], [-77, 20]],
  // South America
  [[-78, 8], [-72, 12], [-62, 11], [-52, 5], [-35, -5], [-38, -13], [-40, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -42], [-68, -50], [-70, -55], [-74, -50], [-73, -40], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 0]],
  // Europe
  [[-10, 36], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 62], [14, 68], [25, 71], [40, 68], [45, 62], [40, 50], [30, 46], [28, 41], [23, 37], [20, 40], [16, 38], [13, 45], [8, 44], [3, 43], [-5, 36]],
  // Great Britain and Ireland
  [[-5, 50], [1, 51], [0, 53], [-2, 56], [-5, 58], [-6, 55], [-3, 54]],
  [[-10, 52], [-6, 52], [-6, 55], [-8, 55]],
  // Iceland
  [[-24, 64], [-14, 64], [-14, 66], [-22, 66]],
  // Asia
  [[30, 46], [40, 68], [60, 70], [80, 73], [100, 77], [130, 72], [160, 70], [180, 68], [180, 65], [160, 60], [155, 52], [140, 50], [135, 43], [128, 38], [122, 40], [120, 30], [110, 20], [106, 10], [100, 14], [100, 6], [103, 1], [98, 8], [95, 16], [90, 22], [80, 15], [77, 8], [73, 20], [66, 25], [57, 25], [52, 27], [48, 30], [56, 24], [59, 22], [55, 17], [43, 13], [35, 28], [34, 32], [36, 36], [27, 37], [28, 41]],
  // Africa
  [[-17, 15], [-17, 21], [-13, 28], [-6, 35], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [42, 0], [40, -10], [35, -24], [27, -34], [20, -35], [15, -27], [12, -17], [13, -5], [9, 4], [-4, 5], [-12, 7]],
  // Madagascar
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
  // Japan
  [[130, 31], [135, 34], [140, 35], [141, 41], [145, 44], [141, 45], [139, 40], [133, 35]],
  // Sumatra / Java, Borneo, New Guinea
  [[95, 5], [105, -6], [115, -8], [120, -9], [110, -2]],
  [[109, 1], [117, 7], [119, 1], [116, -4], [110, -3]],
  [[131, -1], [141, -3], [150, -10], [141, -9], [135, -4]],
  // Australia
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [135, -35], [129, -32], [115, -34], [113, -26]],
  // New Zealand
  [[172, -34], [178, -38], [174, -41], [167, -46], [172, -41]],
];

const HOME = [-90.5, 14.6]; // Guatemala

const HUBS = [
  [-99.1, 19.4], [-74.1, 4.7], [-77, -12], [-46.6, -23.5], [-58.4, -34.6],
  [-74, 40.7], [-79.4, 43.7], [-122.4, 37.8], [-3.7, 40.4], [-0.1, 51.5],
  [2.35, 48.85], [18.4, -33.9], [55.3, 25.2], [139.7, 35.7], [151.2, -33.9],
];

const LAT_TOP = 80;
const LAT_BOTTOM = -58;
const GRID_STEP = 2.2; // degrees between map dots

function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function buildLandDots() {
  const dots = [];
  for (let lat = LAT_TOP; lat >= LAT_BOTTOM; lat -= GRID_STEP) {
    for (let lon = -180; lon < 180; lon += GRID_STEP) {
      if (LAND.some((poly) => pointInPolygon(lon, lat, poly))) dots.push([lon, lat]);
    }
  }
  return dots;
}

// Deterministic pseudo-random so layouts are stable between resizes.
function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createScene(canvas) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;

  const landDots = buildLandDots();
  const staticLayer = document.createElement('canvas');
  const staticCtx = staticLayer.getContext('2d');

  const styles = getComputedStyle(root);
  const colors = {
    sky: styles.getPropertyValue('--sky').trim() || 'oklch(0.8 0.075 232)',
    accent: styles.getPropertyValue('--accent').trim() || 'oklch(0.83 0.145 78)',
  };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let project = () => [0, 0];
  let circuits = [];
  let arcs = [];
  let isMobile = false;

  function layout() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    isMobile = width < 700;

    for (const c of [canvas, staticLayer]) {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
    }

    // Equirectangular projection, scaled to cover and centred on the Americas on narrow screens.
    const scale = Math.max(width / 340, (height * 0.7) / (LAT_TOP - LAT_BOTTOM));
    const centerLon = width / height > 1.1 ? 0 : -78;
    const offsetX = width / 2 - (centerLon + 180) * scale;
    const offsetY = height * 0.08;
    project = ([lon, lat]) => [offsetX + (lon + 180) * scale, offsetY + (LAT_TOP - lat) * scale];

    buildCircuits();
    drawStatic(scale);
    arcs = [];
  }

  function buildCircuits() {
    const rand = seededRandom(7);
    const count = isMobile ? 4 : 8;
    circuits = [];
    for (let i = 0; i < count; i += 1) {
      const fromRight = i % 2 === 0;
      const y0 = height * (0.12 + rand() * 0.6);
      const x0 = fromRight ? width + 4 : -4;
      const dir = fromRight ? -1 : 1;
      const run1 = 40 + rand() * (isMobile ? 50 : 120);
      const bend = (rand() > 0.5 ? 1 : -1) * (16 + rand() * 40);
      const run2 = 30 + rand() * (isMobile ? 40 : 110);
      const points = [
        [x0, y0],
        [x0 + dir * run1, y0],
        [x0 + dir * (run1 + Math.abs(bend)), y0 + bend],
        [x0 + dir * (run1 + Math.abs(bend) + run2), y0 + bend],
      ];
      const lengths = [];
      let total = 0;
      for (let p = 1; p < points.length; p += 1) {
        const len = Math.hypot(points[p][0] - points[p - 1][0], points[p][1] - points[p - 1][1]);
        lengths.push(len);
        total += len;
      }
      circuits.push({ points, lengths, total, speed: 0.06 + rand() * 0.08, phase: rand() });
    }
  }

  function drawStatic(scale) {
    const c = staticCtx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, width, height);

    // Map dots fade toward the bottom so the waveform band stays clean.
    const radius = Math.max(0.9, Math.min(1.4, scale * 0.24));
    c.fillStyle = colors.sky;
    for (const dot of landDots) {
      const [x, y] = project(dot);
      if (x < -4 || x > width + 4 || y < -4 || y > height + 4) continue;
      c.globalAlpha = 0.34 * Math.max(0.25, 1 - y / (height * 1.1));
      c.beginPath();
      c.arc(x, y, radius, 0, Math.PI * 2);
      c.fill();
    }

    // Circuit traces
    c.globalAlpha = 0.22;
    c.strokeStyle = colors.sky;
    c.lineWidth = 1;
    for (const circuit of circuits) {
      c.beginPath();
      circuit.points.forEach(([x, y], index) => (index ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
      const [ex, ey] = circuit.points[circuit.points.length - 1];
      c.beginPath();
      c.arc(ex, ey, 3, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  function pointOnCircuit(circuit, progress) {
    let distance = progress * circuit.total;
    for (let i = 0; i < circuit.lengths.length; i += 1) {
      if (distance <= circuit.lengths[i]) {
        const t = distance / circuit.lengths[i];
        const [ax, ay] = circuit.points[i];
        const [bx, by] = circuit.points[i + 1];
        return [ax + (bx - ax) * t, ay + (by - ay) * t];
      }
      distance -= circuit.lengths[i];
    }
    return circuit.points[circuit.points.length - 1];
  }

  const arcRandom = seededRandom(42);

  function spawnArc(time) {
    const pick = () => HUBS[Math.floor(arcRandom() * HUBS.length)];
    const from = arcRandom() < 0.45 ? HOME : pick();
    let to = pick();
    if (to === from) to = HUBS[(HUBS.indexOf(to) + 3) % HUBS.length];
    const [x1, y1] = project(from);
    const [x2, y2] = project(to);
    const distance = Math.hypot(x2 - x1, y2 - y1);
    arcs.push({
      x1, y1, x2, y2,
      cx: (x1 + x2) / 2,
      cy: (y1 + y2) / 2 - distance * 0.28,
      start: time,
      duration: 2600 + distance * 2.2,
      hold: 1400,
    });
  }

  function quad(arc, t) {
    const u = 1 - t;
    return [
      u * u * arc.x1 + 2 * u * t * arc.cx + t * t * arc.x2,
      u * u * arc.y1 + 2 * u * t * arc.cy + t * t * arc.y2,
    ];
  }

  function drawArc(arc, progress, alpha) {
    const steps = 48;
    const end = Math.max(1, Math.round(steps * progress));
    ctx.globalAlpha = 0.5 * alpha;
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i <= end; i += 1) {
      const [x, y] = quad(arc, (i / end) * progress);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();

    // Endpoints and travelling head
    ctx.fillStyle = colors.accent;
    ctx.globalAlpha = 0.8 * alpha;
    ctx.beginPath();
    ctx.arc(arc.x1, arc.y1, 2, 0, Math.PI * 2);
    ctx.fill();
    const [hx, hy] = quad(arc, progress);
    ctx.beginPath();
    ctx.arc(hx, hy, progress < 1 ? 2.6 : 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWave(time) {
    const baseY = height * (isMobile ? 0.93 : 0.92);
    const breath = 0.65 + 0.35 * Math.sin(time / 2100);
    const amplitude = Math.min(height * 0.035, 30) * breath;
    const t = time / 1000;

    // Equaliser bars, very faint
    const bars = isMobile ? 28 : 64;
    const gap = width / bars;
    ctx.fillStyle = colors.sky;
    for (let i = 0; i < bars; i += 1) {
      const x = i * gap + gap * 0.3;
      const envelope = Math.sin((Math.PI * (i + 0.5)) / bars);
      const level = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 0.55) * Math.cos(t * 0.9 + i * 0.21);
      const h = 4 + level * amplitude * 1.6 * envelope;
      ctx.globalAlpha = 0.07;
      ctx.fillRect(x, baseY + amplitude * 0.9 - h, gap * 0.4, h);
    }

    // Layered waveform lines
    const layers = [
      { alpha: 0.55, color: colors.accent, f1: 0.011, f2: 0.023, s1: 1.1, s2: -0.7, amp: 1, width: 1.4 },
      { alpha: 0.3, color: colors.sky, f1: 0.008, f2: 0.031, s1: -0.8, s2: 1.3, amp: 0.7, width: 1 },
      { alpha: 0.18, color: colors.sky, f1: 0.015, f2: 0.006, s1: 0.6, s2: 0.9, amp: 0.45, width: 1 },
    ];
    const step = isMobile ? 6 : 4;
    for (const layer of layers) {
      ctx.globalAlpha = layer.alpha;
      ctx.strokeStyle = layer.color;
      ctx.lineWidth = layer.width;
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        const envelope = Math.pow(Math.sin((Math.PI * x) / width), 1.6);
        const y =
          baseY +
          amplitude * layer.amp * envelope *
            (Math.sin(x * layer.f1 + t * layer.s1) * 0.65 + Math.sin(x * layer.f2 + t * layer.s2) * 0.35);
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawHome(time) {
    const [x, y] = project(HOME);
    const pulse = (time % 2400) / 2400;
    ctx.fillStyle = colors.accent;
    ctx.strokeStyle = colors.accent;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.6 * (1 - pulse);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, 3.2 + pulse * 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawCircuitPulses(time) {
    ctx.fillStyle = colors.sky;
    for (const circuit of circuits) {
      const progress = (time / 1000 * circuit.speed + circuit.phase) % 1;
      const [x, y] = pointOnCircuit(circuit, progress);
      ctx.globalAlpha = 0.75 * Math.sin(Math.PI * progress);
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function render(time, { animated }) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(staticLayer, 0, 0, width, height);

    if (animated) {
      const maxArcs = isMobile ? 2 : 4;
      if (arcs.length < maxArcs && arcRandom() < 0.02) spawnArc(time);
      arcs = arcs.filter((arc) => time - arc.start < arc.duration + arc.hold + 900);
      for (const arc of arcs) {
        const elapsed = time - arc.start;
        const progress = Math.min(1, elapsed / arc.duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const fade = elapsed > arc.duration + arc.hold ? 1 - (elapsed - arc.duration - arc.hold) / 900 : 1;
        drawArc(arc, eased, Math.max(0, fade));
      }
      drawCircuitPulses(time);
    } else {
      // Static frame: a few complete routes from home.
      [HUBS[0], HUBS[5], HUBS[8]].forEach((hub) => {
        const [x1, y1] = project(HOME);
        const [x2, y2] = project(hub);
        const d = Math.hypot(x2 - x1, y2 - y1);
        drawArc({ x1, y1, x2, y2, cx: (x1 + x2) / 2, cy: (y1 + y2) / 2 - d * 0.28 }, 1, 0.8);
      });
    }

    drawHome(animated ? time : 0);
    drawWave(animated ? time : 1300);
    ctx.globalAlpha = 1;
  }

  return { layout, render, size: () => [width, height] };
}

function initBackground() {
  const canvas = document.querySelector('.sky');
  if (!canvas || !canvas.getContext) return { setIntense() {} };

  const scene = createScene(canvas);
  if (!scene) return { setIntense() {} };

  let frameId = 0;
  let intense = true;
  let lastFrame = 0;

  const shouldAnimate = () => !reducedMotionQuery.matches && document.visibilityState === 'visible';

  const loop = (time) => {
    frameId = requestAnimationFrame(loop);
    // Full rate over the hero, ~24 fps once the scene is dimmed behind content.
    const minInterval = intense ? 0 : 1000 / 24;
    if (time - lastFrame < minInterval) return;
    lastFrame = time;
    scene.render(time, { animated: true });
  };

  const start = () => {
    if (frameId || !shouldAnimate()) return;
    frameId = requestAnimationFrame(loop);
  };

  const stop = () => {
    cancelAnimationFrame(frameId);
    frameId = 0;
  };

  const refresh = () => {
    stop();
    if (shouldAnimate()) start();
    else scene.render(0, { animated: false });
  };

  scene.layout();
  refresh();

  // Rebuild only on real size changes (ignore mobile URL-bar jitter).
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const [w, h] = scene.size();
      if (canvas.clientWidth === w && Math.abs(canvas.clientHeight - h) < 120) return;
      scene.layout();
      refresh();
    }, 150);
  });

  document.addEventListener('visibilitychange', refresh);
  reducedMotionQuery.addEventListener('change', refresh);

  return {
    setIntense(value) {
      intense = value;
    },
  };
}

/* --------------------------------------------------------------------------
   Project captures: subtle tilt toward the pointer
   -------------------------------------------------------------------------- */
function initTilt() {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const MAX_DEG = 4;

  document.querySelectorAll('[data-tilt]').forEach((screen) => {
    const card = screen.closest('article');
    if (!card) return;

    let frame = 0;
    let pointer = null;

    const apply = () => {
      frame = 0;
      if (!pointer) return;
      const rect = card.getBoundingClientRect();
      const x = (pointer.clientX - rect.left) / rect.width - 0.5;
      const y = (pointer.clientY - rect.top) / rect.height - 0.5;
      screen.style.setProperty('--tilt-y', `${(x * MAX_DEG * 2).toFixed(2)}deg`);
      screen.style.setProperty('--tilt-x', `${(-y * MAX_DEG * 2).toFixed(2)}deg`);
    };

    card.addEventListener('pointermove', (event) => {
      if (reducedMotionQuery.matches || !finePointer.matches) return;
      pointer = event;
      if (!frame) frame = requestAnimationFrame(apply);
    });

    card.addEventListener('pointerleave', () => {
      pointer = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      screen.style.removeProperty('--tilt-x');
      screen.style.removeProperty('--tilt-y');
    });
  });
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
initNav();
initActiveSection();
const background = initBackground();
initScrollState((heroVisible) => background.setIntense(heroVisible));
initReveal();
initTilt();
