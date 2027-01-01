/** Animations GSAP propres à l'accueil : discrètes, désactivées sans `motion.js` (mouvement réduit). */
import { getMotion } from './motion.js';

/** Léger effet de parallaxe sur la photo du hero pendant le défilement. */
export function initHeroParallax(photo) {
  const motion = getMotion();
  const hero = photo?.closest('.hero');
  if (!motion || !hero) return;
  const { gsap } = motion;

  gsap.to(photo, {
    yPercent: 8,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });
}

/**
 * Anime chaque nombre de `nodes` de 0 jusqu'à sa valeur, lue dans son propre texte
 * (seule source du chiffre validé : rien n'est dupliqué ni deviné).
 */
export function initCountUp(nodes) {
  const motion = getMotion();
  if (!motion || !nodes.length) return;
  const { gsap } = motion;

  nodes.forEach((node) => {
    const finalText = node.textContent;
    const target = Number(finalText.replace(/\D/g, ''));
    if (!Number.isFinite(target) || target <= 0) return;

    // Le chiffre final reste en place, invisible : il fixe la largeur quelle que soit
    // la police (chargée ou non). Le compteur s'affiche par-dessus, sans rien décaler.
    // Les lecteurs d'écran lisent uniquement la valeur finale.
    const ghost = document.createElement('span');
    ghost.className = 'count-up__ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = finalText;

    const live = document.createElement('span');
    live.className = 'count-up__live';
    live.setAttribute('aria-hidden', 'true');
    live.textContent = '0';

    const spoken = document.createElement('span');
    spoken.className = 'visually-hidden';
    spoken.textContent = finalText;

    node.replaceChildren(ghost, live, spoken);

    const counter = { value: 0 };
    gsap.to(counter, {
      value: target,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: { trigger: node, start: 'top 85%', once: true },
      onUpdate: () => { live.textContent = Math.round(counter.value).toLocaleString('fr-FR'); },
      onComplete: () => { live.textContent = finalText; },
    });
  });
}
