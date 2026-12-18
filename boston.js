const shore = 250;
const lampY = 239;
const bankDepth = 20;
const boat = 470;

// These coordinates stay in the artwork's native 900 × 360 pixel grid.
const moon = { x: 452, y: 89 };
const sign = { x: 585, y: 142 };
const dipper = [[558, 62], [569, 54], [581, 55], [593, 62], [618, 55], [615, 71], [599, 74]];
const stars = [];

function halo(ctx, x, y, r, color) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, color);
  glow.addColorStop(1, color.slice(0, 7) + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

// Slide the shadow off the crescent and reveal the full moon.
function drawMoon(ctx, phase) {
  const { x, y } = moon;
  ctx.save();
  ctx.globalAlpha = phase;
  halo(ctx, x, y, 55, "#99e6ffc0");
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#e6fbff";
  for (let row = -14; row <= 14; row++) {
    for (let col = -14; col <= 14; col++) {
      if (col * col + row * row >= 210) continue;
      if ((col - 6 - phase * 23) ** 2 + (row + 5) ** 2 > 170) {
        ctx.fillRect(x + col, y + row, 1, 1);
      }
    }
  }
  ctx.globalAlpha = phase ** 3;
  ctx.fillStyle = "#c0ebfc";
  for (const [dx, dy, w, h] of [[-10, -5, 6, 3], [-8, -7, 3, 7], [-6, -3, 5, 4],
    [-5, 1, 3, 3], [-1, -7, 4, 2], [1, -5, 5, 2], [6, -3, 2, 2], [4, 7, 5, 2], [6, 6, 2, 4]]) {
    ctx.fillRect(x + dx, y + dy, w, h);
  }
  ctx.restore();
}

function traceDipper(ctx, progress) {
  ctx.save();
  ctx.strokeStyle = "#b0e2ffcc";
  ctx.lineWidth = 0.75;
  ctx.fillStyle = "#f3fcff";
  for (let i = 0; i < dipper.length; i++) {
    const t = Math.min(1, progress * dipper.length - i);
    if (t <= 0) break;
    const [x, y] = dipper[i];
    const [endX, endY] = dipper[i + 1] || dipper[3];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (endX - x) * t, y + (endY - y) * t);
    ctx.stroke();
    halo(ctx, x, y, 6, "#64caffbf");
    ctx.fillStyle = "#f3fcff";
    ctx.fillRect(x - 1, y, 3, 1);
    ctx.fillRect(x, y - 1, 1, 3);
  }
  ctx.restore();
}

// A tiny painted sign keeps the lettering crisp even on a phone.
function makeSign(lit) {
  const face = document.createElement("canvas");
  face.width = face.height = 35;
  const c = face.getContext("2d");
  c.fillStyle = "#072263";
  c.fillRect(0, 0, 35, 35);
  c.fillStyle = lit ? "#ecfaff" : "#85bfff";
  c.fillRect(1, 1, 33, 33);
  if (!lit) {
    c.fillStyle = "#0a2260";
    c.fillRect(2, 2, 31, 31);
    c.fillStyle = "#194181";
    for (let y = 4; y < 32; y += 3) c.fillRect(3, y, 29, 1);
    c.translate(0, 4);
  }
  for (let row = 0; row < 19; row++) {
    const half = Math.round(row * 0.64);
    c.fillStyle = "#ff4731";
    c.fillRect(17 - half, 4 + row, 2 * half + 1, 1);
    c.fillStyle = "#ba182b";
    c.fillRect(17, 4 + row, half + 1, 1);
  }
  c.fillStyle = "#ee2721";
  for (let i = 0; i < 6; i++) c.fillRect(6 + 2 * i, 22 - i, 24 - 4 * i, 1);
  if (!lit) return face;

  const letters = [
    [15, 16, 16, 16, 15], [31, 4, 4, 4, 31], [31, 4, 4, 4, 4],
    [15, 16, 23, 17, 15], [14, 17, 17, 17, 14],
  ];
  c.fillStyle = "#082788";
  letters.forEach((rows, i) => rows.forEach((bits, y) => {
    for (let x = 0; x < 5; x++) {
      if (bits & (16 >> x)) c.fillRect(3 + i * 6 + x, 26 + y, 1, 1);
    }
  }));
  return face;
}

const unlitSign = makeSign(false);
const signFace = makeSign(true);

function drawSign(ctx, turn) {
  const { x, y } = sign;
  const angle = (1 - turn) * 0.88;
  const reveal = Math.max(0, (turn - 0.6) / 0.4);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 0.25 + 0.75 * turn;
  halo(ctx, x, y, 33, "#ff6e6299");
  // Project the panel one column at a time around its vertical axis.
  let left;
  for (let i = 0; i <= signFace.width; i++) {
    const u = i - signFace.width / 2;
    const scale = 110 / (110 + u * Math.sin(angle));
    const edge = Math.round(x + u * Math.cos(angle) * scale);
    const h = Math.round(signFace.height * scale);
    const top = y - Math.round(h / 2);
    if (i === 0) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#091a40";
      ctx.fillRect(edge - 2, top, 3, h);
    } else if (edge > left) {
      ctx.globalAlpha = 1;
      ctx.drawImage(unlitSign, i - 1, 0, 1, signFace.height, left, top, edge - left, h);
      if (reveal > 0) {
        ctx.globalAlpha = reveal;
        ctx.drawImage(signFace, i - 1, 0, 1, signFace.height, left, top, edge - left, h);
      }
    }
    left = edge;
  }
  ctx.restore();
}

// Back Bay across the Charles at night. Keep the skyline the same on each visit.
function paintBoston(canvas, windows) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  let seed = 129;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const pick = (items) => items[Math.floor(random() * items.length)];
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  function gradient(top, bottom, colors) {
    const fill = ctx.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }
  function star(x, y, color) {
    box(x - 1, y, 3, 1, color);
    box(x, y - 1, 1, 3, color);
    halo(ctx, x, y, 5, "#91d4ff80");
  }

  // Sky, stars, and the illuminated edges of clouds.
  box(0, 0, width, height, gradient(0, shore, ["#040d28", "#0a2462", "#1244a1", "#227de6", "#80cdff"]));
  for (let i = 0; i < 440; i++) {
    const x = random() * width;
    const y = random() * 189;
    ctx.globalAlpha = 0.25 + random() * 0.75;
    if (y < 112 && Math.hypot(x - moon.x, y - moon.y) > 19 && Math.abs(x - 546) > 5) {
      stars.push([Math.floor(x), Math.floor(y)]);
    }
    if (i % 23 === 0) star(x, y, "#fff");
    else box(x, y, 1, 1, "#c3e6ff");
  }
  ctx.globalAlpha = 1;
  for (const [x, y] of dipper) box(x, y, 1, 1, "#def6ff");
  halo(ctx, moon.x, moon.y, 89, "#429dff88");
  halo(ctx, moon.x, moon.y, 32, "#77d7ff77");
  drawMoon(ctx, 0);

  for (let i = 0; i < 38; i++) {
    const x = random() * width;
    const y = 101 + random() * 113;
    const size = 14 + random() * 68;
    for (let j = 0; j < size; j++) {
      const thickness = Math.sin(Math.PI * j / size);
      const h = Math.round((3 + Math.sin(j / 7) + random() * 2) * thickness);
      const level = y - j * 0.07;
      box(x+j, level-h, 1, h+1, "#08298c42");
      if (random() < 0.8) box(x+j, level, 1, 1, "#7cceff75");
    }
  }

  // Far blocks, spires, and windows.
  const dark = "#071637";
  const side = "#142b68";
  const glass = "#20559f";
  const lights = ["#ffcb84", "#ffe8a4", "#72d6ff", "#96dafe", "#4579e7"];
  function tower(x, y, w, face, shadow, spacing = 4) {
    // Also cache the unlit windows, masking out buildings behind this one.
    windows?.clearRect(x, y, w, shore-y);
    box(x, y, w, shore-y, face);
    const split = Math.floor(w * 0.64);
    box(x+split, y, w-split, shore-y, shadow);
    box(x, y, 1, shore-y, "#89baff59");
    for (let row = y+2; row < shore; row += spacing) {
      box(x, row+1, w, 1, "#040e3744");
      for (let col = 2; col < w-1; col += 3) {
        if (random() > 0.53) {
          if (windows && row < 232) {
            windows.fillStyle = (row + col) % 3 ? "#ffe7a1" : "#bcefff";
            windows.fillRect(x + col, row, 2, 1);
          }
          continue;
        }
        box(x+col, row, 2, 1, random() < 0.47 ? pick(lights) : "#3862af");
      }
    }
  }
  for (let x = 0; x < width; x += 9) {
    const y = 198 + Math.floor(random() * 30);
    box(x, y, 13, shore-y, "#3879c5");
    box(x+4, y-3, 7, 3, "#3674bf");
  }
  for (let x = 0; x < width; x += 14) {
    tower(x, 174 + Math.floor(random() * 59), 18, glass, side);
  }

  // The angled roof and glass facets of the Hancock tower.
  tower(400, 143, 32, glass, side, 3);
  for (let i = 0; i < 32; i++) {
    const ridge = 129 + Math.floor(Math.abs(i-20) * 0.7);
    box(400+i, ridge, 1, 144-ridge, i < 20 ? glass : side);
    box(400+i, ridge, 1, 1, "#8abaff");
    if (i % 4 === 0) box(400+i, ridge, 1, 75, "#06195d66");
  }
  box(420, 129, 1, 90, "#82c8ffaa");
  tower(439, 183, 23, side, dark);
  tower(477, 162, 29, side, dark, 3);
  for (let i = 0; i < 5; i++) box(477+i*2, 162-i*2, 29-i*4, 2, glass);
  box(490, 143, 1, 11, dark);

  // Prudential Center, with its lit observation deck and antenna.
  tower(529, 119, 35, side, dark, 3);
  for (let x = 529; x < 564; x += 4) box(x, 120, 1, 98, "#030d2ebb");
  box(529, 114, 35, 6, dark);
  box(531, 111, 31, 3, glass);
  box(530, 119, 33, 1, "#9ddcff");
  for (let x = 532; x < 562; x += 3) box(x, 116, 2, 2, "#ffe6ac");
  box(539, 108, 14, 4, side);
  box(543, 103, 6, 6, dark);
  box(545, 76, 2, 28, side);
  box(546, 69, 1, 35, "#83acfb");
  for (const y of [70, 82, 99]) {
    halo(ctx, 546, y, 5, "#ff507bab");
    box(546, y, 1, 1, "#ff978a");
  }
  tower(574, 168, 26, side, dark);
  // The rooftop frame stays fixed as the Kenmore Square CITGO sign turns.
  for (const dx of [-7, 0, 7]) box(sign.x + dx, sign.y, 1, 27, dark);
  box(sign.x - 10, 162, 21, 1, side);
  box(573, 167, 28, 2, dark);
  tower(606, 134, 20, side, dark);
  box(607, 132, 18, 2, glass);
  box(609, 130, 13, 2, side);
  for (let x = 609; x < 625; x += 3) box(x, 135, 1, 88, "#050c2699");

  for (let x = 0; x < width; x += 15) {
    const y = 196 + Math.floor(random() * 35);
    box(x+3, y-4, 11, 5, dark);
    tower(x, y, 18, side, dark);
  }

  // Keep the posts visible in moonlight when the bulbs are off.
  box(0, 241, width, 9, "#040d27");
  const glints = [];
  for (let x = 0; x < width; x++) {
    const tree = Math.round(4 + 3 * sinWave(x) + 5 * random());
    box(x, 242-tree, 1, tree, dark);
    if (random() < 0.55) glints.push([x, pick(lights)]);
    if (x % 13 === 0) {
      box(x, lampY, 1, 8, dark);
      box(x-1, lampY, 2, 1, "#354b73");
    }
  }
  function sinWave(x) {
    return Math.sin(x / 4) + Math.sin(x / 7);
  }

  // Cache both banks with exactly the same water texture. Only the first
  // few rows of reflections change when the lamps switch.
  const waterSeed = seed;
  function reflect(rows) {
    seed = waterSeed;
    box(0, shore, width, rows, gradient(shore, height, ["#17408c", "#091e51", "#050916"]));
    for (let y = 0; y < rows; y++) {
      ctx.globalAlpha = Math.max(0, 0.95 - y/118);
      const shift = Math.round((random()-0.5) * (4 + y/5));
      ctx.drawImage(canvas, 0, shore-1-y, width, 1, shift, shore+y, width, 1);
      for (let x = 0; x < width; x += 5) {
        const light = random();
        const color = light < 0.08 ? "#72bdff99" : light < 0.12 ? "#ffc570bb" : "#040e36aa";
        box(x+random()*6, shore+y, 1+Math.floor(random()*8), 1, color);
      }
    }
    ctx.globalAlpha = 1;
    return {
      bank: ctx.getImageData(0, shore - bankDepth, width, bankDepth),
      reflection: new Uint32Array(ctx.getImageData(0, shore, width, bankDepth).data.buffer),
    };
  }

  const off = reflect(bankDepth);
  for (const [x, color] of glints) box(x, 248, 2, 1, color);
  for (let x = 0; x < width; x += 13) {
    halo(ctx, x, lampY, 8, "#ff9c50bf");
    box(x-1, lampY, 2, 1, "#ffeaab");
  }
  return { off, on: reflect(height - shore) };
}

const hero = document.querySelector(".hero");
const launch = hero.querySelector(".launch-firework");
const lampButton = hero.querySelector(".river-lights");
const fireworks = hero.querySelector(".fireworks");
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const canvas = hero.querySelector("canvas");
const { width, height } = canvas;
const windowMap = canvas.cloneNode();
const banks = paintBoston(canvas, windowMap.getContext("2d"));
launch.hidden = false;
lampButton.hidden = false;

// The overlay shares the canvas transform, including the parallax while scrolling.
const overlay = canvas.cloneNode();
canvas.after(overlay);
const lights = overlay.getContext("2d");

function lightWindows(x, y) {
  lights.drawImage(windowMap, 0, 0);
  const mask = lights.createRadialGradient(x, y, 8, x, y, 55);
  mask.addColorStop(0, "#fff");
  mask.addColorStop(1, "#fff0");
  lights.globalCompositeOperation = "destination-in";
  lights.fillStyle = mask;
  lights.fillRect(0, 0, width, shore);
  lights.globalCompositeOperation = "source-over";
}

const features = [
  { draw: drawMoon, duration: 1100, inside: ({ x, y }) => Math.hypot(x - moon.x, y - moon.y) < 25 },
  { draw: traceDipper, duration: 1350, inside: ({ x, y }) => dipper.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 17) },
  { draw: drawSign, duration: 820, inside: ({ x, y }) => Math.abs(x - sign.x) < 22 && Math.abs(y - sign.y) < 23 },
];
let skyPoint;
let skyFrame;
let lastTime;
let tapTimer;

// Brighten only existing stars, keeping each at its original coordinates.
function twinkle(point, now) {
  let active = false;
  for (const [x, y] of stars) {
    const distance = Math.hypot(x - point.x, y - point.y);
    if (distance >= 35) continue;
    active = true;
    lights.globalAlpha = (1 - distance / 35) * (0.7 + 0.3 * Math.sin(now / 430 + x));
    halo(lights, x, y, 6, "#89d6ffcc");
    lights.fillStyle = "#effaff";
    lights.fillRect(x - 1, y, 3, 1);
    lights.fillRect(x, y - 1, 1, 3);
  }
  lights.globalAlpha = 1;
  return active;
}

function animateSky(now) {
  skyFrame = null;
  const dt = Math.max(0, now - lastTime);
  lastTime = now;
  lights.clearRect(0, 0, width, shore);
  if (skyPoint && skyPoint.y > 100) lightWindows(skyPoint.x, skyPoint.y);
  let moving = skyPoint && skyPoint.y < 135 && twinkle(skyPoint, now);
  for (const feature of features) {
    const target = skyPoint && feature.inside(skyPoint) ? 1 : 0;
    const step = dt / feature.duration;
    const value = feature.value ?? 0;
    const t = target ? Math.min(1, value + step) : Math.max(0, value - step);
    feature.value = t;
    if (t !== target) moving = true;
    if (t || feature.draw === drawSign) feature.draw(lights, t * t * (3 - 2 * t));
  }
  if (moving) skyFrame = requestAnimationFrame(animateSky);
}

function setSky(point, tap = false) {
  clearTimeout(tapTimer);
  skyPoint = point;
  if (tap) tapTimer = setTimeout(() => setSky(null), 2500);
  if (!skyFrame) {
    lastTime = performance.now();
    skyFrame = requestAnimationFrame(animateSky);
  }
}
drawSign(lights, motion.matches ? 0 : 1);

// Sample the original reflections each frame so waves never smear the pixel art.
const city = canvas.getContext("2d");
const river = city.getImageData(0, shore, width, height - shore);
const pixels = new Uint32Array(river.data.buffer);
const still = pixels.slice();
const waves = [];
const lifetime = 3600;
let hover;
let lampChange;

function toggleLamps(x) {
  const on = lampButton.getAttribute("aria-pressed") !== "true";
  lampButton.setAttribute("aria-pressed", String(on));
  lampChange = { x, start: performance.now(), target: on ? banks.on : banks.off };
  if (!motion.matches) drawRiver(performance.now());
}

// Send the change out from the selected lamp, including the reflected light
// sampled by the ripples. A second tap can reverse a switch in progress.
function updateLamps(now) {
  const { x, start, target } = lampChange;
  const radius = motion.matches ? 10 + Math.max(0, now - start) * 0.8 : width;
  const left = Math.max(0, Math.floor(x - radius));
  const right = Math.min(width, Math.ceil(x + radius));
  city.putImageData(target.bank, 0, shore - bankDepth, left, 0, right - left, bankDepth);
  for (let row = 0; row < target.reflection.length; row += width) {
    still.set(target.reflection.subarray(row + left, row + right), row + left);
  }
  if (left === 0 && right === width) lampChange = null;
}

// Paint once so the sails, mast, and hull can rock together about the waterline.
function makeBoat() {
  const hull = document.createElement("canvas");
  hull.width = 32;
  hull.height = 34;
  const c = hull.getContext("2d");
  c.translate(16, 3);
  for (let i = 0; i < 26; i++) {
    const w = Math.floor(i * 0.46);
    c.fillStyle = i === 21 ? "#73b3ff" : "#d4e8ff";
    c.fillRect(-w, i, w, 1);
    if (i > 6) {
      c.fillStyle = "#7898e9";
      c.fillRect(2, i, w - 2, 1);
    }
  }
  c.fillStyle = "#071637";
  c.fillRect(0, -3, 1, 30);
  c.fillRect(-14, 27, 28, 2);
  c.fillRect(-11, 29, 21, 2);
  c.fillStyle = "#ff8068";
  c.fillRect(1, -3, 5, 1);
  c.fillRect(1, -2, 3, 1);
  c.fillStyle = "#ffdf99";
  c.fillRect(-11, 26, 2, 1);
  c.fillRect(-8, 26, 2, 1);
  return hull;
}
const sailboat = makeBoat();

function drawBoat(x, time, swell) {
  const y = shore + 38 + 1.7 * Math.sin(time / 0.95) - 3.5 * swell;
  city.save();
  city.translate(x, y);
  // Broken bands of moonlit sail follow the hull across the water.
  for (let i = 0; i < 14; i++) {
    const shift = 3 * Math.sin(i * 2.4 + time);
    city.fillStyle = i % 3 ? "#accfff5c" : "#799bff50";
    city.fillRect(shift - 7 + i / 3, 2 + i * 2, 11 - i / 2, 1);
  }
  city.rotate(0.045 * Math.sin(time / 1.12) + 0.1 * swell);
  city.drawImage(sailboat, -16, -33);
  city.restore();
}

// Perspective flattens each circular wave into an ellipse on the Charles.
function ripple({ x, y, start }, now, boatX) {
  const age = (now - start) / lifetime;
  const radius = 86 * age;
  function crest(distance) {
    const d = radius - distance;
    if (d <= 0 || d >= 42) return 0;
    return Math.sin(d * 0.27) * (1 - d / 42) * (1 - age);
  }
  const top = Math.max(0, Math.floor(y - radius / 3));
  const bottom = Math.min(river.height - 1, Math.ceil(y + radius / 3));
  const left = Math.max(0, Math.floor(x - radius));
  const right = Math.min(width - 1, Math.ceil(x + radius));

  for (let row = top; row <= bottom; row++) {
    const dy = (row - y) * 3;
    for (let col = left; col <= right; col++) {
      const dx = col - x;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const wave = crest(distance);
      if (!wave || !distance) continue;
      const u = col + Math.round(3 * wave * dx / distance);
      const v = row + Math.round(1.5 * wave * dy / distance);
      if (u < 0 || u >= width || v < 0 || v >= river.height) continue;

      // Displace the reflection and catch a little moonlight at the crest.
      const i = row * width + col;
      pixels[i] = still[v * width + u];
      if (wave > 0) {
        river.data[i * 4] += 38 * wave;
        river.data[i * 4 + 1] += 68 * wave;
        river.data[i * 4 + 2] += 90 * wave;
      }
    }
  }
  // The hull rides one long swell instead of tracking every small ripple.
  const distance = Math.max(0, Math.hypot(boatX - x, (36 - y) * 1.5) - 14);
  const swell = (radius - distance) / 64;
  if (swell <= 0 || swell >= 1) return 0;
  return Math.sin(swell * Math.PI * 2) * Math.sin(swell * Math.PI) * (1 - age);
}

function drawRiver(now) {
  const time = motion.matches ? now / 1000 : 0;
  const boatX = boat + 13 * Math.sin(time / 3.4);
  if (!hover && !waves.length && !lampChange && motion.matches) {
    // At rest only the sailboat and its reflection need repainting.
    city.putImageData(river, 0, shore, boat - 34, 0, 68, 74);
    drawBoat(boatX, time, 0);
    return;
  }
  if (lampChange) updateLamps(now);
  while (waves.length && now - waves[0].start >= lifetime) waves.shift();
  if (hover) {
    const last = waves.at(-1);
    const moving = last && Math.hypot(hover.x - last.x, hover.y - last.y) > 14;
    if (!last || now - last.start > (moving ? 480 : 2400)) {
      waves.push({ ...hover, start: now });
    }
  }
  pixels.set(still);
  let lift = 0;
  for (const wave of waves) lift += ripple(wave, now, boatX);
  city.putImageData(river, 0, shore);
  drawBoat(boatX, time, Math.tanh(lift));
}

// Keep the boat moving gently without animating offscreen or in reduced motion.
let visible = true;
let frame;
let lastPaint = 0;
function animateRiver(now) {
  if (now - lastPaint >= 32) {
    drawRiver(now);
    lastPaint = now;
  }
  frame = requestAnimationFrame(animateRiver);
}
function syncRiver() {
  cancelAnimationFrame(frame);
  if (!visible) return;
  drawRiver(performance.now());
  if (motion.matches) frame = requestAnimationFrame(animateRiver);
}
syncRiver();
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncRiver();
}).observe(canvas);

let press;
let lastTap;

function leaveScene() {
  press = null;
  lastTap = null;
  hover = null;
  if (skyPoint) setSky(null);
}

function scenePoint(event, rect = canvas.getBoundingClientRect()) {
  return {
    x: (event.clientX - rect.left) * width / rect.width,
    y: (event.clientY - rect.top) * height / rect.height,
  };
}

hero.addEventListener("pointermove", event => {
  if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 12) press = null;
  if (!motion.matches || event.pointerType !== "mouse") return;
  if (event.target.closest("a, button")) return leaveScene();
  const { x, y } = scenePoint(event);
  if (x < 0 || x >= width || y < 0 || y >= height) return leaveScene();
  if (y >= shore) {
    if (skyPoint) setSky(null);
    hover = { x, y: y - shore };
  } else {
    hover = null;
    setSky({ x, y });
  }
});
hero.addEventListener("pointerleave", event => {
  if (event.pointerType === "mouse") leaveScene();
});
hero.addEventListener("pointercancel", leaveScene);
window.addEventListener("scroll", leaveScene, { passive: true });
window.addEventListener("blur", leaveScene);
motion.addEventListener("change", () => {
  leaveScene();
  cancelAnimationFrame(skyFrame);
  skyFrame = null;
  for (const feature of features) feature.value = 0;
  lights.clearRect(0, 0, width, shore);
  drawSign(lights, motion.matches ? 0 : 1);
  waves.length = 0;
  syncRiver();
  fireworks.replaceChildren();
});

// Read the original pointer. A phone may omit the later click or report it
// as a mouse click. Never let that second event trigger another action.
hero.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest("a, button")) {
    press = null;
    lastTap = null;
    return;
  }
  press = { id: event.pointerId, x: event.clientX, y: event.clientY };
});

hero.addEventListener("pointerup", event => {
  if (!press || press.id !== event.pointerId) return;
  const start = press;
  press = null;
  if (event.target.closest("a, button") || !window.getSelection().isCollapsed) return;
  if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) return;

  const sky = canvas.getBoundingClientRect();
  const point = scenePoint(event, sky);
  const { x, y } = point;
  const inside = x >= 0 && x < width && y >= 0 && y < height;
  const touch = event.pointerType !== "mouse";
  const nearLamps = Math.abs(y - lampY) <= Math.max(12, 20 * height / sky.height);
  if (inside && nearLamps && y < shore) {
    lastTap = null;
    toggleLamps(x);
    return;
  }
  if (!motion.matches) return;

  if (touch) {
    hover = null;
    // One tap always explores. Only two nearby taps can launch a firework.
    const now = performance.now();
    if (lastTap && now - lastTap.time < 350 &&
        Math.hypot(start.x - lastTap.x, start.y - lastTap.y) < 24) {
      lastTap = null;
      launchFirework(event.clientX, event.clientY);
      return;
    }
    lastTap = { x: start.x, y: start.y, time: now };
  }

  if (inside && (touch || !hover)) {
    if (y >= shore) {
      if (skyPoint) setSky(null);
      waves.push({ x, y: y - shore, start: performance.now() });
    } else if (touch || !skyPoint) {
      setSky(point, true);
    }
  }
  if (!touch) launchFirework(event.clientX, event.clientY);
});

lampButton.addEventListener("click", () => toggleLamps(width / 2));
launch.addEventListener("click", () => {
  const sky = canvas.getBoundingClientRect();
  launchFirework(sky.left + sky.width * 0.55, sky.top + sky.height * 0.24);
});

function launchFirework(clientX, clientY) {
  if (!motion.matches) return;
  const scene = fireworks.getBoundingClientRect();
  const x = clientX - scene.left;
  const y = clientY - scene.top;

  // Retire the oldest sparks first so rapid taps always get a new burst.
  while (fireworks.childElementCount > 80) fireworks.firstElementChild.remove();
  const color = ["#8eeaff", "#ffd492", "#efb2ff"][Math.floor(Math.random() * 3)];
  for (let i = 0; i < 40; i++) {
    const spark = document.createElement("span");
    spark.style.left = x + "px";
    spark.style.top = y + "px";
    spark.style.color = i % 3 ? color : "#fff";
    fireworks.append(spark);

    const angle = i * Math.PI / 20;
    const distance = 42 + Math.random() * 72;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    // The burst slows as the embers fall and fade.
    const duration = 1600 + Math.random() * 550;
    const path = [0, 0.15, 0.32, 0.52, 0.75, 1].map(t => {
      const spread = 1 - (1 - t) ** 3;
      const fall = 16 * (t * duration / 1000) ** 2;
      return {
        offset: t,
        transform: `translate(${dx * spread}px, ${dy * spread + fall}px) scale(${1 - 0.65 * t})`,
        opacity: Math.min(1, (1 - t) * 1.8),
      };
    });
    const animation = spark.animate(path, { duration });
    animation.onfinish = animation.oncancel = () => spark.remove();
  }
}
