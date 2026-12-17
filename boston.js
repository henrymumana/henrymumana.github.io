// A pixel-art view of Back Bay across the Charles. Reuse the same seed so
// changing the light never moves a building or a cloud.
function paintBoston(canvas, sunset, windows) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  const shore = 250;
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

  // Sky, stars and the illuminated edges of clouds.
  box(0, 0, width, height, gradient(0, shore, sunset
    ? ["#0a1538", "#303c87", "#a366aa", "#ff9478", "#ffda8a"]
    : ["#040d28", "#0a2462", "#1244a1", "#227de6", "#80cdff"]));
  for (let i = 0; i < 440; i++) {
    const x = random() * width;
    const y = random() * 189;
    ctx.globalAlpha = (0.25 + random() * 0.75) * (sunset ? 0.3 : 1);
    if (i % 23 === 0) star(x, y, "#fff");
    else box(x, y, 1, 1, "#c3e6ff");
  }
  ctx.globalAlpha = 1;
  const cx = 452;
  const cy = sunset ? 150 : 89;
  glow(cx, cy, 89, sunset ? "#ffb269d0" : "#429dff88");
  glow(cx, cy, 32, sunset ? "#ffe187aa" : "#77d7ff77");
  for (let y = -18; y <= 18; y++) {
    for (let x = -18; x <= 18; x++) {
      if (sunset ? x*x + y*y < 320 : x*x + y*y < 210 && (x-6)**2 + (y+5)**2 > 170) {
        box(cx + x, cy + y, 1, 1, sunset ? "#fff2ae" : "#e6fbff");
      }
    }
  }

  for (let i = 0; i < 38; i++) {
    const x = random() * width;
    const y = 101 + random() * 113;
    const size = 14 + random() * 68;
    const shade = sunset ? "#562d77" : "#08298c";
    const rim = sunset ? "#ffd296" : "#7cceff";
    for (let j = 0; j < size; j++) {
      const thickness = Math.sin(Math.PI * j / size);
      const h = Math.round((3 + Math.sin(j / 7) + random() * 2) * thickness);
      const level = y - j * 0.07;
      box(x+j, level-h, 1, h+1, shade + "42");
      if (random() < 0.8) box(x+j, level, 1, 1, rim + "75");
    }
  }

  // Far blocks, spires and windows.
  const dark = "#071637";
  const side = sunset ? "#382356" : "#142b68";
  const glass = sunset ? "#805481" : "#20559f";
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
    box(x, y, 13, shore-y, sunset ? "#9c577e" : "#3879c5");
    box(x+4, y-3, 7, 3, sunset ? "#93517b" : "#3674bf");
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

  // Trees, the riverbank and a line of street lamps.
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

  // A small sailboat on the Charles.
  const boat = 470;
  for (let i = 0; i < 26; i++) {
    const w = Math.floor(i*0.46);
    box(boat-w, 250+i, w, 1, "#bcd7ff");
    if (i > 6) box(boat+2, 250+i, w-2, 1, "#7898e9");
  }
  box(boat, 248, 1, 30, dark);
  box(boat-14, 277, 28, 2, dark);
  box(boat-11, 279, 21, 2, dark);
  for (let i = 0; i < 15; i++) box(boat-8+random()*12, 282+i*2, 6, 1, "#accfff5c");
}

const canvas = document.querySelector(".skyline canvas");
const panel = document.querySelector(".boston");
const clock = panel.querySelector("time");
const time = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York", hour: "numeric", minute: "2-digit",
});

function tick() {
  clock.textContent = time.format(new Date());
  setTimeout(tick, 60000 - Date.now() % 60000);
}

const windowMap = canvas.cloneNode();
paintBoston(canvas, false, windowMap.getContext("2d"));
tick();
panel.hidden = false;
// Render each view just once. Fade the sunset layer over the night scene.
const dusk = canvas.cloneNode();
dusk.className = "dusk";
dusk.style.opacity = 0;
canvas.after(dusk);
let rendered = false;
const modes = panel.querySelectorAll("button");
modes.forEach((mode) => {
  mode.addEventListener("click", () => {
    if (mode.getAttribute("aria-pressed") === "true") return;
    modes.forEach((item) => item.setAttribute("aria-pressed", item === mode));
    if (!rendered) {
      paintBoston(dusk, true);
      rendered = true;
    }
    dusk.style.opacity = mode === modes[0] ? 1 : 0;
  });
});

const sky = document.querySelector(".sky");
sky.hidden = false;

// The lights share the skyline's coordinate system, including its scroll offset.
const overlay = canvas.cloneNode();
dusk.after(overlay);
const lights = overlay.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: no-preference)");
let frame;
let pointer;

function illuminate(now) {
  const { left, top, width, height } = overlay.getBoundingClientRect();
  const x = (pointer.clientX - left) * overlay.width / width;
  const y = (pointer.clientY - top) * overlay.height / height;
  lights.clearRect(0, 0, overlay.width, overlay.height);

  // Reveal a patch of windows and cast a column of light on the Charles.
  lights.drawImage(windowMap, 0, 0);
  const mask = lights.createRadialGradient(x, y, 10, x, y, 65);
  mask.addColorStop(0, "#fff");
  mask.addColorStop(1, "#fff0");
  lights.globalCompositeOperation = "destination-in";
  lights.fillStyle = mask;
  lights.fillRect(0, 0, overlay.width, overlay.height);
  lights.globalCompositeOperation = "source-over";
  lights.globalAlpha = 0.32;
  lights.fillRect(x - 65, y - 65, 130, 130);

  const t = now / 1000;
  for (let i = 0; i < 56; i++) {
    const offset = Math.sin(i * 87 + t * 1.4) * (6 + i * 0.38);
    lights.globalAlpha = (1 - i / 56) * (0.55 + 0.4 * Math.sin(i + t * 4));
    lights.fillStyle = i % 3 ? "#ffdf92" : "#cbfaff";
    lights.fillRect(Math.round(x + offset) - 3, 251 + i, 2 + i % 7, 1);
  }

  // Little four-point glints echo the star in the logo.
  lights.fillStyle = "#e9fcff";
  for (let i = 0; i < 13; i++) {
    const angle = i * 2.4 + t * 0.22;
    const radius = 9 + i * 2.8;
    const sx = Math.round(x + Math.cos(angle) * radius);
    const sy = Math.round(y + Math.sin(angle) * radius);
    lights.globalAlpha = 0.55 + 0.45 * Math.sin(3 * t + 2 * i);
    const size = i % 3 ? 1 : 2;
    lights.fillRect(sx - size, sy, 2 * size + 1, 1);
    lights.fillRect(sx, sy - size, 1, 2 * size + 1);
  }
  lights.globalAlpha = 1;
  frame = requestAnimationFrame(illuminate);
}

function dim() {
  cancelAnimationFrame(frame);
  frame = null;
  lights.clearRect(0, 0, overlay.width, overlay.height);
}

sky.addEventListener("pointermove", event => {
  if (event.pointerType === "touch" || !motion.matches) return;
  pointer = event;
  frame ??= requestAnimationFrame(illuminate);
});
sky.addEventListener("pointerleave", dim);
sky.addEventListener("pointercancel", dim);
motion.addEventListener("change", dim);

// Click or tap the sky for a burst of light. Keyboard activations land in the center.
sky.addEventListener("click", event => {
  if (sky.childElementCount >= 120) return;
  const x = event.detail ? event.offsetX : sky.clientWidth / 2;
  const y = event.detail ? event.offsetY : sky.clientHeight / 2;
  const color = ["#8eeaff", "#ffd492", "#efb2ff"][Math.floor(Math.random() * 3)];
  for (let i = 0; i < 40; i++) {
    const spark = document.createElement("span");
    spark.style.left = x + "px";
    spark.style.top = y + "px";
    spark.style.color = i % 3 ? color : "#fff";
    sky.append(spark);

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
