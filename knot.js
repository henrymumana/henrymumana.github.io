// Project circular cross sections along a trefoil knot onto the canvas.
const canvas = document.querySelector("#knot");
const context = canvas.getContext("2d");
const { cos, sin, hypot, atan2, PI } = Math;

const count = 234;
const sections = Array.from({ length: count }, (_, i) => {
  const t = (2 * PI * i) / count;
  return {
    center: [sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -sin(3 * t)],
    tangent: [cos(t) + 4 * cos(2 * t), -sin(t) + 4 * sin(2 * t), -3 * cos(3 * t)],
  };
});

function draw(yaw, pitch) {
  const sinYaw = sin(yaw);
  const cosYaw = cos(yaw);
  const sinPitch = sin(pitch);
  const cosPitch = cos(pitch);

  const rotate = ([x, y, z]) => {
    const depth = z * cosYaw - x * sinYaw;
    return [
      x * cosYaw + z * sinYaw,
      y * cosPitch - depth * sinPitch,
      y * sinPitch + depth * cosPitch,
    ];
  };

  const rings = sections.map(({ center, tangent }) => {
    const [x, y, z] = rotate(center);
    const [dx, dy, dz] = rotate(tangent);
    return { x, y, z, angle: atan2(dy, dx), aspect: Math.abs(dz) / hypot(dx, dy, dz) };
  });

  context.resetTransform();
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.translate(canvas.width * 0.536, canvas.height * 0.523);
  context.rotate(0.35);
  context.scale(132, 132);
  context.lineWidth = 0.017;

  // Draw distant rings first, shading from deep blue to ice blue.
  for (const { x, y, z, angle, aspect } of rings.sort((a, b) => a.z - b.z)) {
    const light = Math.max(0, Math.min(1, (z + 1.2) / 2.4));
    context.beginPath();
    context.ellipse(x, y, 0.79 * aspect, 0.79, angle, 0, 2 * PI);
    context.fillStyle = "rgba(5, 27, 89, 0.17)";
    context.fill();
    context.strokeStyle = `rgb(${32 + 104 * light ** 3}, ${78 + 153 * light}, 255)`;
    context.stroke();
  }
}

if (context) {
  draw(0, 0);

  let yaw = 0;
  let pitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let frame;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");

  function update() {
    yaw += (targetYaw - yaw) * 0.12;
    pitch += (targetPitch - pitch) * 0.12;
    if (motion.matches && hypot(targetYaw - yaw, targetPitch - pitch) > 0.001) {
      frame = requestAnimationFrame(update);
    } else {
      yaw = targetYaw;
      pitch = targetPitch;
      frame = null;
    }
    draw(yaw, pitch);
  }

  canvas.addEventListener("pointermove", (event) => {
    if (!motion.matches || event.pointerType === "touch") return;
    targetYaw = (event.offsetX / canvas.clientWidth - 0.5) * 0.54;
    targetPitch = (0.5 - event.offsetY / canvas.clientHeight) * 0.54;
    frame ??= requestAnimationFrame(update);
  });

  function reset() {
    if (targetYaw === 0 && targetPitch === 0) return;
    targetYaw = targetPitch = 0;
    frame ??= requestAnimationFrame(update);
  }

  canvas.addEventListener("pointerleave", reset);
  motion.addEventListener("change", reset);
}
