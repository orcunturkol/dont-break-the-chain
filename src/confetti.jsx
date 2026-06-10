// confetti.jsx — lightweight canvas confetti burst from a screen point.
// Usage: window.burstConfetti(x, y, colors)

(function () {
  let canvas = null, ctx = null, particles = [], raf = null;

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }
  function resize() {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst(x, y, colors) {
    ensureCanvas();
    colors = colors && colors.length ? colors : ["#F76B15", "#0EA5A4", "#7C3AED", "#EC4899", "#E0A100"];
    const N = 46;
    for (let i = 0; i < N; i++) {
      const ang = (Math.PI * 2 * i) / N + Math.random() * 0.5;
      const speed = 4 + Math.random() * 9;
      particles.push({
        x, y,
        vx: Math.cos(ang) * speed * (0.6 + Math.random() * 0.8),
        vy: Math.sin(ang) * speed - (4 + Math.random() * 4),
        g: 0.32 + Math.random() * 0.12,
        size: 6 + Math.random() * 8,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.4,
        color: colors[(Math.random() * colors.length) | 0],
        life: 1,
        decay: 0.008 + Math.random() * 0.01,
        shape: Math.random() < 0.5 ? "rect" : "circle",
      });
    }
    if (!raf) tick();
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter(p => p.life > 0 && p.y < window.innerHeight + 40);
    for (const p of particles) {
      p.vy += p.g;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= p.decay;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === "rect") {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (particles.length > 0) {
      raf = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      raf = null;
    }
  }

  window.burstConfetti = burst;
})();
