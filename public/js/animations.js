(() => {
  const canvas = document.getElementById('welcome-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, particles = [], frame = 0;
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.7);
    width = canvas.clientWidth; height = canvas.clientHeight;
    canvas.width = Math.floor(width * ratio); canvas.height = Math.floor(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = Array.from({ length: Math.min(95, Math.floor(width / 14)) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      r: Math.random() * 1.5 + .35, vx: (Math.random() - .5) * .18,
      vy: (Math.random() - .5) * .16, a: Math.random() * .5 + .15
    }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p, i) => {
      p.x += reduced ? 0 : p.vx; p.y += reduced ? 0 : p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(137,170,255,${p.a})`; ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
        if (d < 105) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.strokeStyle = `rgba(92,130,220,${(1 - d / 105) * .10})`; ctx.stroke(); }
      }
    });
    if (!reduced) frame = requestAnimationFrame(draw);
  };
  resize(); draw();
  window.addEventListener('resize', () => { cancelAnimationFrame(frame); resize(); draw(); }, { passive: true });
})();
