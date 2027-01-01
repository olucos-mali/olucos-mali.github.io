import { el, svgEl } from '../utils/dom.js';

/**
 * Carte du Mali en points (assets/images/carte-mali-points.svg)
 * et liste des lieux d'intervention documentés (data/lieux.json).
 *
 * La projection reprend exactement celle qui a servi à générer la carte :
 * équirectangulaire, corrigée par cos(latitude moyenne).
 */
const MAP = { lon0: -12.25, lat1: 25.05, k: 0.953585652308238, width: 1582.952, height: 1505 };

/** Coordonnées dans le repère de la carte (unités du viewBox SVG). */
function project(lat, lon) {
  return { x: (lon - MAP.lon0) * MAP.k * 100, y: (MAP.lat1 - lat) * 100 };
}

function position(lat, lon) {
  const { x, y } = project(lat, lon);
  return { left: `${(x / MAP.width) * 100}%`, top: `${(y / MAP.height) * 100}%` };
}

/**
 * Lignes fines tracées depuis le siège vers les lieux éloignés (arc régulier, toujours bombé du même côté).
 * Les lieux tout proches du siège n'ont pas de ligne : elles formeraient un nœud illisible.
 * Elles se dessinent une à une quand la carte arrive à l'écran (voir components.css).
 */
function renderRoutes(canvas, lieux) {
  const siege = lieux.find((l) => l.kind === 'siege');
  if (!siege) return;
  const from = project(siege.lat, siege.lon);
  const svg = svgEl('svg', {
    class: 'map-routes',
    viewBox: `0 0 ${MAP.width} ${MAP.height}`,
    'aria-hidden': 'true',
    focusable: 'false',
  });
  const MIN_DISTANCE = 250; // unités de la carte (environ 2,5 degrés)
  lieux.filter((l) => l !== siege).forEach((lieu) => {
    const to = project(lieu.lat, lieu.lon);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    if (Math.hypot(dx, dy) < MIN_DISTANCE) return;
    // Point de contrôle : milieu du segment, décalé perpendiculairement (vers le nord-ouest)
    const bend = 0.4;
    const cx = (from.x + to.x) / 2 + dy * bend;
    const cy = (from.y + to.y) / 2 - dx * bend;
    const path = svgEl('path', {
      class: `map-route map-route--${lieu.kind}`,
      d: `M${from.x.toFixed(1)} ${from.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`,
      pathLength: '1',
      'data-place': lieu.id,
    });
    // La ligne part un peu avant que son lieu s'allume (même cadence que les points)
    path.style.setProperty('--rdelay', `${Math.max(0, 200 + lieux.indexOf(lieu) * 380 - 650)}ms`);
    svg.append(path);
  });
  canvas.append(svg);
}

export function renderMap(canvas, lieux, { routes = false } = {}) {
  if (!canvas) return;
  canvas.querySelectorAll('.map-marker, .map-routes').forEach((n) => n.remove());
  if (routes) renderRoutes(canvas, lieux);
  lieux.forEach((lieu, index) => {
    const marker = el('span', {
      class: `map-marker map-marker--${lieu.kind} map-marker--label-${lieu.label}`,
      'aria-hidden': 'true',
      dataset: { place: lieu.id },
    },
      el('span', { class: 'map-marker__dot' }),
      el('span', { class: 'map-marker__label' }, lieu.name),
    );
    Object.assign(marker.style, position(lieu.lat, lieu.lon));
    // Les lieux s'allument un à un, dans l'ordre des données (le siège d'abord) ;
    // avec les lignes, les zones éloignées s'allument au bout de leur ligne
    marker.style.setProperty('--mdelay', `${200 + index * 380}ms`);
    canvas.append(marker);
  });
}

/** Lieux documentés (siège et actions), avec le détail de chaque action. */
export function renderPlaces(lieux, projetsBySlug) {
  return lieux.filter((lieu) => lieu.kind !== 'zone').map((lieu) =>
    el('li', { class: `place place--${lieu.kind}`, dataset: { place: lieu.id } },
      el('h3', { class: 'place__name' },
        el('span', { class: 'place__dot', 'aria-hidden': 'true' }),
        lieu.name,
      ),
      el('ul', { class: 'place__items', role: 'list' },
        lieu.items.map((item) => {
          const projet = item.project && projetsBySlug.get(item.project);
          return el('li', {},
            item.text,
            projet ? [' ', el('a', { class: 'place__link', href: `/projets/#${projet.slug}` },
              'Voir le projet', el('span', { class: 'visually-hidden' }, ` ${projet.title}`))] : null,
          );
        }),
      ),
    ),
  );
}

/** Zones d'intervention sans détail publié : leur nom seul, rien d'autre n'est affirmé. */
export function renderZones(lieux) {
  return lieux.filter((lieu) => lieu.kind === 'zone').map((lieu) =>
    el('li', { class: 'zone-chip', dataset: { place: lieu.id } },
      el('span', { class: 'zone-chip__ring', 'aria-hidden': 'true' }),
      lieu.name,
    ),
  );
}

/** Survol ou focus d'un lieu dans la liste → son point (et sa ligne) s'allument sur la carte. */
export function linkPlacesToMap(list, canvas) {
  if (!list || !canvas) return;
  const highlight = (id) => canvas.querySelectorAll('.map-marker, .map-route')
    .forEach((m) => m.toggleAttribute('data-active', !!id && m.dataset.place === id));
  list.addEventListener('pointerover', (e) => highlight(e.target.closest('[data-place]')?.dataset.place));
  list.addEventListener('pointerleave', () => highlight(null));
  list.addEventListener('focusin', (e) => highlight(e.target.closest('[data-place]')?.dataset.place));
  list.addEventListener('focusout', () => highlight(null));
}

/** Met en pause la pulsation des lieux quand la carte n'est pas à l'écran. */
export function pauseMapWhenHidden(canvas) {
  if (!canvas || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => {
    canvas.toggleAttribute('data-offscreen', !entry.isIntersecting);
  }).observe(canvas);
}
