/** Initialisation commune à toutes les pages. */
import { initNav } from './components/nav.js';
import { initMotion } from './components/motion.js';

export function initSite() {
  initNav();
  initMotion();
  document.querySelectorAll('[data-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
}
