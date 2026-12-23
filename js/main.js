const root = document.documentElement;
const $ = s => document.querySelector(s);

/* Animazioni ridotte: segue il sistema, modificabile dal pulsante */
const motion = $('#motion');
let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
try { const s = localStorage.getItem('still'); if (s) still = s === '1'; } catch {}
function apply() {
  root.classList.toggle('still', still);
  motion.textContent = still ? 'Attiva animazioni' : 'Riduci animazioni';
}
motion.onclick = () => { still = !still; apply(); try { localStorage.setItem('still', still ? '1' : '0'); } catch {} };
apply();

/* Comparsa delle sezioni e voce di menu attiva */
if ('IntersectionObserver' in window) {
  root.classList.add('js');
  const show = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('seen')), { threshold: 0.05 });
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    document.querySelectorAll('nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section').forEach(s => { show.observe(s); spy.observe(s); });
}

/* Copia email */
$('#copy').onclick = async () => {
  const mail = 'alessioferrigno815@gmail.com';
  try { await navigator.clipboard.writeText(mail); $('#status').textContent = 'Email copiata'; }
  catch { $('#status').textContent = 'Copia non riuscita. Seleziona l’indirizzo: ' + mail; }
};

/* Particelle leggere, ferme se la scheda è nascosta */
const c = $('#particles'), x = c.getContext('2d');
const dots = Array.from({ length: innerWidth < 600 ? 20 : 45 }, () => ({ x: Math.random(), y: Math.random(), v: .0001 + Math.random() * .0002, r: .6 + Math.random() * 1.2 }));
const size = () => { c.width = innerWidth; c.height = innerHeight; };
addEventListener('resize', size); size();
(function draw() {
  requestAnimationFrame(draw);
  if (still || document.hidden) return;
  x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = 'rgba(150,215,240,.45)';
  for (const d of dots) {
    d.y = (d.y - d.v + 1) % 1;
    x.beginPath(); x.arc(d.x * c.width, d.y * c.height, d.r, 0, 7); x.fill();
  }
})();
