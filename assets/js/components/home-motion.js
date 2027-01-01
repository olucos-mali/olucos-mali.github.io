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
    const target = Number(node.textContent.replace(/\D/g, ''));
    if (!Number.isFinite(target) || target <= 0) return;

    const counter = { value: 0 };

    gsap.to(counter, {
      value: target,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: { trigger: node, start: 'top 85%', once: true },
      // Au démarrage (polices chargées), réserve la largeur du chiffre final :
      // le texte autour ne se recompose pas et ne déborde pas pendant le comptage.
      onStart: () => {
        node.style.minWidth = `${node.getBoundingClientRect().width}px`;
        node.textContent = '0';
      },
      onUpdate: () => { node.textContent = Math.round(counter.value).toLocaleString('fr-FR'); },
      onComplete: () => { node.textContent = target.toLocaleString('fr-FR'); },
    });
  });
}
