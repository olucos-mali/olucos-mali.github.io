/**
 * Pont vers GSAP + ScrollTrigger + Lenis (assets/js/vendor/, chargés en scripts
 * classiques avant ce module, donc disponibles ici via `window`).
 * Entièrement désactivé en mouvement réduit : le site fonctionne sans eux
 * (voir assets/js/utils/reveal.js pour les apparitions au défilement, inchangées).
 */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let motion = null;

export function initMotion() {
  if (reduceMotion) return null;
  const { gsap, ScrollTrigger, Lenis } = window;
  if (!gsap || !ScrollTrigger || !Lenis) return null;

  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  motion = { gsap, ScrollTrigger, lenis };
  return motion;
}

/** `null` en mouvement réduit ou si les scripts n'ont pas chargé : les appelants doivent s'en abstenir proprement. */
export function getMotion() {
  return motion;
}
