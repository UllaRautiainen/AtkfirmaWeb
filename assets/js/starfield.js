(function () {
  const canvas = document.getElementById("starfield");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stars = [];
  let shooting = [];
  let w = 0, h = 0, dpr = 1;
  let mouseX = 0, mouseY = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((w * h) / 2800);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.4 + 0.2,
      depth: Math.random() * 0.8 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.005,
      hue: Math.random() < 0.15 ? (Math.random() < 0.5 ? 190 : 265) : 0,
    }));
    if (reduced) draw(0);
  }

  function spawnShootingStar() {
    shooting.push({
      x: Math.random() * w * 0.8 + w * 0.2,
      y: Math.random() * h * 0.4,
      vx: -(Math.random() * 6 + 6),
      vy: Math.random() * 3 + 2,
      life: 1,
    });
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const scrollY = window.scrollY;
    for (const s of stars) {
      const twinkle = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(s.phase + t * s.speed * 0.1);
      const px = (s.x + mouseX * s.depth * 12) % w;
      const py = (((s.y - scrollY * s.depth * 0.15 + mouseY * s.depth * 12) % h) + h) % h;
      ctx.beginPath();
      ctx.arc(px, py, s.r * s.depth + 0.2, 0, Math.PI * 2);
      ctx.fillStyle = s.hue
        ? `hsla(${s.hue}, 100%, 75%, ${twinkle})`
        : `rgba(255, 255, 255, ${twinkle})`;
      ctx.fill();
    }
    for (const m of shooting) {
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 12, m.y - m.vy * 12);
      grad.addColorStop(0, `rgba(255,255,255,${m.life})`);
      grad.addColorStop(1, "rgba(0,229,255,0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 12, m.y - m.vy * 12);
      ctx.stroke();
      m.x += m.vx;
      m.y += m.vy;
      m.life -= 0.012;
    }
    shooting = shooting.filter((m) => m.life > 0);
  }

  function loop(t) {
    if (Math.random() < 0.004) spawnShootingStar();
    draw(t);
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX / w - 0.5;
    mouseY = e.clientY / h - 0.5;
  });
  if (reduced) window.addEventListener("scroll", () => draw(0), { passive: true });

  resize();
  if (!reduced) requestAnimationFrame(loop);
})();
