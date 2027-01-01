import { el, icon } from '../utils/dom.js';

/** Domaine mis en avant (carte sombre) : la prévention des drogues, cœur de la mission. */
const FEATURED = 'prevention';

const linkLabel = (n) => (n === 1 ? 'Voir le projet' : `Voir les ${n} projets`);

const corner = () => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'domain-card__corner');
  svg.setAttribute('viewBox', '0 0 120 100');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M120 100H10C25 55 68 24 120 10V100Z');
  path.setAttribute('fill', 'currentColor');
  svg.append(path);
  return svg;
};

/**
 * Domaines d'intervention (accueil) : grille de cartes, le dernier domaine en bandeau.
 * Chaque domaine mène à la page Projets filtrée, avec le nombre réel de projets publiés ;
 * un domaine sans projet publié n'affiche pas de lien (rien n'est promis).
 */
export function renderDomaines(domaines, projets = []) {
  const count = (id) => projets.filter((p) => p.domains?.includes(id)).length;
  const last = domaines.length - 1;

  return domaines.map((d, i) => {
    const n = count(d.id);
    const titleId = `domaine-${d.slug}-titre`;
    const variant = i === last && domaines.length > 1
      ? ' domain-card--banner'
      : d.id === FEATURED ? ' domain-card--featured' : '';

    const link = n > 0
      ? el('a', {
        class: 'domain-card__link',
        href: `/projets/?domaine=${encodeURIComponent(d.slug)}`,
        'aria-describedby': titleId,
      },
      el('span', { class: 'domain-card__link-text' }, linkLabel(n)),
      el('span', { class: 'domain-card__link-icon', 'aria-hidden': 'true' }, icon('arrow-right')))
      : null;

    return el('li', { class: `domain-card${variant}`, id: `domaine-${d.slug}` },
      variant.includes('banner') ? null : corner(),
      el('span', { class: 'domain-card__icon' }, icon(d.icon)),
      el('div', { class: 'domain-card__body' },
        el('h3', { class: 'domain-card__title', id: titleId }, d.title),
        el('p', { class: 'domain-card__text' }, d.summary),
      ),
      link,
    );
  });
}
