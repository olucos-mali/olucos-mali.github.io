/**
 * Diaporama photo discret : fondu enchaîné + zoom lent (CSS), une photo toutes les `interval` ms.
 *
 * Pause au survol et au focus clavier ; arrêt hors écran et onglet caché.
 * Mouvement réduit : aucun défilement, la première photo reste affichée.
 * Sans JavaScript : la première photo seule reste affichée.
 */
export function initSlideshow(root, { interval = 6000 } = {}) {
  const slides = [...(root?.querySelectorAll('.slideshow__slide') ?? [])];
  if (slides.length < 2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const caption = root.querySelector('.slideshow__caption');

  let index = 0;
  let held = false;      // survol / focus à l'intérieur
  let visible = false;   // à l'écran et onglet actif
  let timer = null;

  root.classList.add('is-ready');

  function show(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((slide, k) => {
      const active = k === index;
      slide.classList.toggle('is-active', active);
      slide.toggleAttribute('inert', !active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    if (caption) caption.textContent = slides[index].dataset.caption;
  }

  const playing = () => !held && visible;

  function restart() {
    clearTimeout(timer);
    root.classList.toggle('is-playing', playing());
    if (playing()) timer = setTimeout(() => { show(index + 1); restart(); }, interval);
  }

  root.addEventListener('pointerenter', () => { held = true; restart(); });
  root.addEventListener('pointerleave', () => { held = false; restart(); });
  root.addEventListener('focusin', () => { held = true; restart(); });
  root.addEventListener('focusout', (e) => {
    if (!root.contains(e.relatedTarget)) { held = false; restart(); }
  });

  let onScreen = false;
  const syncVisible = () => { visible = onScreen && !document.hidden; restart(); };
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; syncVisible(); }, { threshold: 0.3 })
    .observe(root);
  document.addEventListener('visibilitychange', syncVisible);

  show(0);
}
