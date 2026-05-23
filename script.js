const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");

const NEON = [
  "#ff00ff",
  "#00ffff",
  "#39ff14",
  "#ffff00",
  "#ff6600",
  "#bf00ff",
  "#ff1493",
  "#00ff00",
  "#ffffff",
];

const MAX_PARTICLES = 800;
let particles = [];
let animationId = null;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function pickShape() {
  const r = Math.random();
  if (r < 0.4) return "rect";
  if (r < 0.7) return "circle";
  if (r < 0.85) return "star";
  return "strip";
}

function createParticle(x, y, burst = false) {
  const angle = randomBetween(0, Math.PI * 2);
  const speed = burst ? randomBetween(6, 18) : randomBetween(1, 5);
  return {
    x: x ?? randomBetween(0, canvas.width),
    y: y ?? randomBetween(-40, -5),
    vx: Math.cos(angle) * speed + randomBetween(-1, 1),
    vy: Math.sin(angle) * speed + (burst ? randomBetween(-4, 2) : randomBetween(1, 4)),
    size: randomBetween(8, 18),
    color: NEON[Math.floor(Math.random() * NEON.length)],
    rotation: randomBetween(0, 360),
    spin: randomBetween(-15, 15),
    shape: pickShape(),
    opacity: 1,
    gravity: burst ? 0.2 : randomBetween(0.08, 0.18),
    drag: 0.985,
    glow: Math.random() > 0.3,
    life: burst ? randomBetween(80, 140) : randomBetween(200, 400),
  };
}

function burst(count, x, y) {
  for (let i = 0; i < count; i++) {
    if (particles.length < MAX_PARTICLES) {
      particles.push(createParticle(x, y, true));
    }
  }
}

function rain(count) {
  for (let i = 0; i < count; i++) {
    if (particles.length < MAX_PARTICLES) {
      particles.push(createParticle(randomBetween(0, canvas.width), randomBetween(-80, -10), false));
    }
  }
}

function drawStar(cx, cy, spikes, outer, inner) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outer);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
}

function drawParticle(p) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, p.opacity);
  ctx.translate(p.x, p.y);
  ctx.rotate((p.rotation * Math.PI) / 180);

  if (p.glow) {
    ctx.shadowBlur = 12;
    ctx.shadowColor = p.color;
  }

  ctx.fillStyle = p.color;

  if (p.shape === "circle") {
    ctx.beginPath();
    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.shape === "star") {
    drawStar(0, 0, 5, p.size / 2, p.size / 4);
  } else if (p.shape === "strip") {
    ctx.fillRect(-p.size / 2, -p.size / 6, p.size, p.size / 3);
    ctx.fillRect(-p.size / 6, -p.size / 2, p.size / 3, p.size);
  } else {
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
  }

  ctx.restore();
}

function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles = particles.filter((p) => p.life > 0 && p.y < canvas.height + 80);

  for (const p of particles) {
    p.vx *= p.drag;
    p.vy += p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.spin;
    p.life -= 1;
    p.opacity = Math.min(1, p.life / 60);

    drawParticle(p);
  }

  animationId = requestAnimationFrame(tick);
}

function addConfetti(count = 80, x, y) {
  burst(count, x ?? canvas.width / 2, y ?? canvas.height * 0.4);
}

function startLoop() {
  if (!animationId) {
    animationId = requestAnimationFrame(tick);
  }
}

window.addEventListener("resize", resize);
resize();
startLoop();

// Constant confetti rain
setInterval(() => rain(8), 120);
setInterval(() => rain(12), 400);

// Opening mega-burst
setTimeout(() => burst(150, canvas.width / 2, canvas.height * 0.3), 300);
setTimeout(() => burst(100, canvas.width * 0.2, canvas.height * 0.5), 500);
setTimeout(() => burst(100, canvas.width * 0.8, canvas.height * 0.5), 700);

// Random auto-bursts
setInterval(() => {
  burst(
    60,
    randomBetween(canvas.width * 0.1, canvas.width * 0.9),
    randomBetween(canvas.height * 0.1, canvas.height * 0.6)
  );
}, 2500);

document.addEventListener("click", (e) => {
  addConfetti(40, e.clientX, e.clientY);
});

document.addEventListener("mousemove", (e) => {
  if (Math.random() > 0.92) {
    if (particles.length < MAX_PARTICLES) {
      particles.push(createParticle(e.clientX, e.clientY, true));
    }
  }
});

// Initial flood
for (let i = 0; i < 120; i++) {
  particles.push(createParticle());
}
