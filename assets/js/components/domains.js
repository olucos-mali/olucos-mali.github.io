import { el, icon } from '../utils/dom.js';

/** Domaine phare (grande carte avec photo) : la prévention des drogues, cœur de la mission. */
const FEATURED = 'prevention';

/**
 * Photo du domaine phare. La légende dit exactement ce que montre l'image
 * (le message d'Olucos Mali lors d'une journée AGRI-BOOST), sans la faire passer pour autre chose.
 */
const FEATURED_PHOTO = {
  name: 'agriboost-intervenant',
  widths: [640, 1080],
  width: 1080,
  height: 630,
  /* Grand écran : carte verticale, recadrage dédié (net, agrandi proprement en 2x depuis l'original) */
  portrait: { name: 'agriboost-intervenant-portrait', widths: [480, 960] },
  alt: "Un intervenant prend la parole devant le kakémono d'Olucos Mali « Nous agissons pour un Mali sans stupéfiants ».",
  caption: 'Le message d\'Olucos Mali, « Nous agissons pour un Mali sans stupéfiants », lors de la journée AGRI-BOOST du 10 octobre 2026.',
};

/** Ordre d'affichage sur l'accueil : le domaine phare d'abord (ordre de lecture = ordre visuel), puis par familles. */
const ORDER = ['prevention', 'protection', 'vbg', 'sante', 'reinsertion', 'autonomisation', 'formation'];
const rank = (d) => { const i = ORDER.indexOf(d.id); return i === -1 ? ORDER.length : i; };

const linkLabel = (n) => (n === 1 ? 'Voir le projet' : `Voir les ${n} projets`);

function featuredMedia({ name, widths, width, height, alt, caption, portrait }) {
  const srcset = (file, list, ext) => list.map((w) => `/assets/images/photos/${file}-${w}.${ext} ${w}w`).join(', ');
  const set = (ext) => srcset(name, widths, ext);
  const sizes = '92vw';
  const wide = '(min-width: 64rem)';
  const portraitSources = portrait
    ? ['avif', 'webp', 'jpg'].map((ext) => el('source', {
      media: wide,
      type: ext === 'jpg' ? 'image/jpeg' : `image/${ext}`,
      srcset: srcset(portrait.name, portrait.widths, ext),
      sizes: '26rem',
    }))
    : [];
  return el('figure', { class: 'domain-card__media' },
    el('picture', {},
      ...portraitSources,
      el('source', { type: 'image/avif', srcset: set('avif'), sizes }),
      el('source', { type: 'image/webp', srcset: set('webp'), sizes }),
      el('img', {
        src: `/assets/images/photos/${name}-${widths.at(-1)}.jpg`,
        srcset: set('jpg'), sizes, width, height, alt, loading: 'lazy', decoding: 'async',
      }),
    ),
    el('figcaption', { class: 'domain-card__caption' }, caption),
  );
}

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
 * Domaines d'intervention (accueil) : le domaine phare en grande carte, les six autres en grille.
 * Chaque domaine mène à la page Projets filtrée, avec le nombre réel de projets publiés.
 * Un domaine sans projet publié propose d'écrire à l'ONG (sujet pré-rempli), sans rien promettre.
 */
export function renderDomaines(list, projets = []) {
  const domaines = [...list].sort((a, b) => rank(a) - rank(b));
  const count = (id) => projets.filter((p) => p.domains?.includes(id)).length;
  return domaines.map((d) => {
    const n = count(d.id);
    const titleId = `domaine-${d.slug}-titre`;
    const featured = d.id === FEATURED;

    const href = n > 0
      ? `/projets/?domaine=${encodeURIComponent(d.slug)}`
      : `/contact/?sujet=${encodeURIComponent(d.title)}`;
    const link = el('a', { class: 'domain-card__link', href, 'aria-describedby': titleId },
      el('span', { class: 'domain-card__link-text' }, n > 0 ? linkLabel(n) : 'Nous contacter'),
      el('span', { class: 'domain-card__link-icon', 'aria-hidden': 'true' }, icon('arrow-right')));

    return el('li', { class: featured ? 'domain-card domain-card--featured' : 'domain-card', id: `domaine-${d.slug}` },
      featured ? featuredMedia(FEATURED_PHOTO) : null,
      featured ? corner() : null,
      el('span', { class: 'domain-card__icon' }, icon(d.icon)),
      el('div', { class: 'domain-card__body' },
        el('h3', { class: 'domain-card__title', id: titleId }, d.title),
        el('p', { class: 'domain-card__text' }, d.summary),
      ),
      link,
    );
  });
}
