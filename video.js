// Video muti dell'impaginazione: partono solo quando si vedono, si fermano con un tocco.
{
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const vista = new IntersectionObserver((voci) => voci.forEach(({ target: v, isIntersecting }) => {
  if (!isIntersecting) v.pause(); else if (!calmo && !v.dataset.fermo) v.play().catch(() => {});
}), { threshold: 0.25 });
document.querySelectorAll('figure.vid video').forEach((v) => {
  const b = document.createElement('button');
  const scrivi = () => { const va = !v.paused; b.className = va ? 'va' : ''; b.setAttribute('aria-label', va ? 'Ferma il video' : 'Fai partire il video'); };
  b.type = 'button';
  b.onclick = () => { if (v.paused) { v.dataset.fermo = ''; v.play().catch(() => {}); } else { v.dataset.fermo = '1'; v.pause(); } };
  v.onplay = v.onpause = scrivi; scrivi(); v.after(b); vista.observe(v);
});
}
