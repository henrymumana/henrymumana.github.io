const shore = 250;
const boat = 470;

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
  function glow(x, y, radius, color) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, radius);
    fill.addColorStop(0, color);
    fill.addColorStop(1, color.slice(0, 7) + "00");
    box(x - radius, y - radius, radius * 2, radius * 2, fill);
  }
  function star(x, y, color) {
    box(x - 1, y, 3, 1, color);
    box(x, y - 1, 1, 3, color);
    glow(x, y, 5, "#91d4ff80");
  }

  // Sky, stars, and the illuminated edges of clouds.
  box(0, 0, width, height, gradient(0, shore, ["#040d28", "#0a2462", "#1244a1", "#227de6", "#80cdff"]));
  for (let i = 0; i < 440; i++) {
    const x = random() * width;
    const y = random() * 189;
    ctx.globalAlpha = 0.25 + random() * 0.75;
    if (i % 23 === 0) star(x, y, "#fff");
    else box(x, y, 1, 1, "#c3e6ff");
  }
  ctx.globalAlpha = 1;
  const cx = 452;
  const cy = 89;
  glow(cx, cy, 89, "#429dff88");
  glow(cx, cy, 32, "#77d7ff77");
  for (let y = -18; y <= 18; y++) {
    for (let x = -18; x <= 18; x++) {
      if (x*x + y*y < 210 && (x-6)**2 + (y+5)**2 > 170) {
        box(cx + x, cy + y, 1, 1, "#e6fbff");
      }
    }
  }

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
    glow(546, y, 5, "#ff507bab");
    box(546, y, 1, 1, "#ff978a");
  }
  tower(574, 168, 26, side, dark);
  tower(606, 134, 20, side, dark);
  box(607, 132, 18, 2, glass);
  box(609, 130, 13, 2, side);
  for (let x = 609; x < 625; x += 3) box(x, 135, 1, 88, "#050c2699");

  for (let x = 0; x < width; x += 15) {
    const y = 196 + Math.floor(random() * 35);
    box(x+3, y-4, 11, 5, dark);
    tower(x, y, 18, side, dark);
  }

  // Trees, the riverbank, and a line of street lamps.
  box(0, 241, width, 9, "#040d27");
  for (let x = 0; x < width; x++) {
    const tree = Math.round(4 + 3 * sinWave(x) + 5 * random());
    box(x, 242-tree, 1, tree, dark);
    if (random() < 0.55) box(x, 248, 2, 1, pick(lights));
    if (x % 13 === 0) {
      box(x, 239, 1, 8, dark);
      glow(x, 239, 8, "#ff9c50bf");
      box(x-1, 239, 2, 1, "#ffeaab");
    }
  }
  function sinWave(x) {
    return Math.sin(x / 4) + Math.sin(x / 7);
  }

  // Mirror narrow strips of the skyline, broken up by ripples.
  box(0, shore, width, height-shore, gradient(shore, height, ["#17408c", "#091e51", "#050916"]));
  for (let y = 0; y < height-shore; y++) {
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

  // The boat's reflection moves with the water, independently of the hull.
  for (let i = 0; i < 15; i++) box(boat-8+random()*12, 282+i*2, 6, 1, "#accfff5c");
}

const hero = document.querySelector(".hero");
const launch = hero.querySelector(".launch-firework");
const fireworks = hero.querySelector(".fireworks");
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const canvas = hero.querySelector("canvas");
const { width, height } = canvas;
const windowMap = canvas.cloneNode();
paintBoston(canvas, windowMap.getContext("2d"));
launch.hidden = false;

// A stationary layer of windows only lights up where there are buildings.
const overlay = canvas.cloneNode();
canvas.after(overlay);
const lights = overlay.getContext("2d");
let windowsLit = false;

function lightWindows(x, y) {
  windowsLit = true;
  lights.drawImage(windowMap, 0, 0);
  const mask = lights.createRadialGradient(x, y, 8, x, y, 55);
  mask.addColorStop(0, "#fff");
  mask.addColorStop(1, "#fff0");
  lights.globalCompositeOperation = "destination-in";
  lights.fillStyle = mask;
  lights.fillRect(0, 0, width, shore);
  lights.globalCompositeOperation = "source-over";
}

// Sample the original reflections each frame so waves never smear the pixel art.
const city = canvas.getContext("2d");
const river = city.getImageData(0, shore, width, height - shore);
const pixels = new Uint32Array(river.data.buffer);
const still = pixels.slice();
const waves = [];
const lifetime = 1600;
let hover;
let frame;

function drawBoat(lift) {
  city.save();
  city.translate(boat, shore + lift);
  for (let i = 0; i < 26; i++) {
    const w = Math.floor(i * 0.46);
    city.fillStyle = "#bcd7ff";
    city.fillRect(-w, i, w, 1);
    if (i > 6) {
      city.fillStyle = "#7898e9";
      city.fillRect(2, i, w - 2, 1);
    }
  }
  city.fillStyle = "#071637";
  city.fillRect(0, -2 - lift, 1, 30 + lift);
  city.fillRect(-14, 27, 28, 2);
  city.fillRect(-11, 29, 21, 2);
  city.restore();
}
drawBoat(0);

// Perspective flattens each circular wave into an ellipse on the Charles.
function ripple({ x, y, start }, now) {
  const age = (now - start) / lifetime;
  const radius = 96 * age;
  function crest(distance) {
    const d = radius - distance;
    if (d <= 0 || d >= 42) return 0;
    return Math.sin(d * 0.42) * (1 - d / 42) * (1 - age);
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
      const u = col + Math.round(5 * wave * dx / distance);
      const v = row + Math.round(2 * wave * dy / distance);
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
  return crest(Math.hypot(boat - x, (28 - y) * 3));
}

function animateRiver(now) {
  frame = null;
  while (waves.length && now - waves[0].start >= lifetime) waves.shift();
  if (hover) {
    const last = waves.at(-1);
    const moving = last && Math.hypot(hover.x - last.x, hover.y - last.y) > 14;
    if (!last || now - last.start > (moving ? 150 : 950)) {
      waves.push({ ...hover, start: now });
    }
  }
  pixels.set(still);
  let lift = 0;
  for (const wave of waves) lift += ripple(wave, now);
  city.putImageData(river, 0, shore);
  drawBoat(Math.round(-2 * Math.max(-1, Math.min(1, lift))));
  if (waves.length) frame = requestAnimationFrame(animateRiver);
}

function leaveScene() {
  hover = null;
  if (windowsLit) {
    lights.clearRect(0, 0, width, shore);
    windowsLit = false;
  }
}

function scenePoint(event, rect = canvas.getBoundingClientRect()) {
  return {
    x: (event.clientX - rect.left) * width / rect.width,
    y: (event.clientY - rect.top) * height / rect.height,
  };
}

hero.addEventListener("pointermove", event => {
  leaveScene();
  if (!motion.matches || event.pointerType === "touch" || event.target.closest("a, button")) return;
  const { x, y } = scenePoint(event);
  if (x < 0 || x >= width || y < 0 || y >= height) return;
  if (y >= shore) {
    hover = { x, y: y - shore };
    frame ??= requestAnimationFrame(animateRiver);
  } else if (y > 100) {
    lightWindows(x, y);
  }
});
hero.addEventListener("pointerleave", leaveScene);
hero.addEventListener("pointercancel", leaveScene);
window.addEventListener("scroll", leaveScene, { passive: true });
window.addEventListener("blur", leaveScene);
motion.addEventListener("change", () => {
  leaveScene();
  waves.length = 0;
  fireworks.replaceChildren();
});

// Let clicks bubble from the entire scene, keeping links and text selection native.
hero.addEventListener("click", event => {
  if (!motion.matches || event.target.closest("a")) return;
  const keyboard = event.target === launch;
  if (!keyboard && !window.getSelection().isCollapsed) return;
  const scene = fireworks.getBoundingClientRect();
  const sky = canvas.getBoundingClientRect();
  const x = (keyboard ? sky.left + sky.width * 0.55 : event.clientX) - scene.left;
  const y = (keyboard ? sky.top + sky.height * 0.24 : event.clientY) - scene.top;
  if (!keyboard && !hover) {
    const tap = scenePoint(event, sky);
    if (tap.x >= 0 && tap.x < width && tap.y >= shore && tap.y < height) {
      waves.push({ x: tap.x, y: tap.y - shore, start: performance.now() });
      frame ??= requestAnimationFrame(animateRiver);
    }
  }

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
    const distance = 28 + Math.random() * 60;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const animation = spark.animate([
      { transform: "translate(0, 0)", opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx * 1.25}px, ${dy * 1.25 + 30}px)`, opacity: 0 },
    ], { duration: 650 + Math.random() * 380, easing: "ease-out" });
    animation.onfinish = animation.oncancel = () => spark.remove();
  }
});
