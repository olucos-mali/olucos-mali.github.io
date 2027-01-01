/**
 * Défilement continu d'une liste, de droite à gauche (bandeau de logos des partenaires).
 *
 * La liste est doublée pour boucler sans à-coup ; la copie est masquée aux lecteurs d'écran (aria-hidden + inert).
 * Pause au survol, au focus clavier (le bandeau est atteignable à la tabulation) et d'un toucher
 * sur écran tactile (un second toucher relance) ; arrêt hors écran. WCAG 2.2.2.
 * Mouvement réduit ou liste trop courte : la grille fixe d'origine (avec les noms) reste en place.
 */
export function initMarquee(viewport, { speed = 40 } = {}) {
  const list = viewport?.querySelector('ul');
  if (!list) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const items = [...list.children];
  if (items.length < 4) return;

  items.forEach((item) => {
    const copy = item.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('inert', '');
    list.append(copy);
  });
  viewport.classList.add('is-marquee');

  // Clavier : le bandeau reçoit le focus, ce qui l'arrête (:focus-within)
  if (!viewport.hasAttribute('tabindex')) viewport.tabIndex = 0;
  if (!viewport.hasAttribute('aria-label')) viewport.setAttribute('aria-label', 'Logos des partenaires, défilement arrêté au focus');

  // Tactile : un toucher arrête, un autre relance
  viewport.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch') viewport.classList.toggle('is-held');
  });

  // Vitesse constante quel que soit le nombre de partenaires
  const setDuration = () => {
    viewport.style.setProperty('--marquee-duration', `${Math.round(list.scrollWidth / 2 / speed)}s`);
  };
  setDuration();
  window.addEventListener('resize', setDuration, { passive: true });

  // Hors écran : l'animation s'arrête (économie de batterie)
  new IntersectionObserver(([entry]) => {
    viewport.classList.toggle('is-offscreen', !entry.isIntersecting);
  }).observe(viewport);
}
