import { el, icon } from '../utils/dom.js';

/**
 * Casse harmonisée à l'affichage (les intitulés officiels restent intacts dans les données) :
 * - segment tout en capitales → « Phrase », sigles conservés (ex. EPT-R3O) ;
 * - segment long où chaque mot porte une majuscule → « Phrase » ;
 * - les noms courts (Ma Planète Verte, Mousow Koungo) ne sont pas touchés.
 */
const isAcronym = (w) => /\d|-/.test(w) && w === w.toUpperCase();

function sentence(words) {
  return words.map((w, i) => {
    if (isAcronym(w)) return w;
    const lower = w.toLocaleLowerCase('fr-FR');
    return i === 0 ? lower.charAt(0).toLocaleUpperCase('fr-FR') + lower.slice(1) : lower;
  }).join(' ');
}

export function displayTitle(title) {
  return title.split(' — ').map((segment) => {
    const words = segment.split(' ');
    const letters = segment.replace(/[^\p{L}]/gu, '');
    const allCaps = letters.length > 3 && letters === letters.toLocaleUpperCase('fr-FR');
    const long = words.filter((w) => w.length > 3);
    const titleCase = words.length > 3 && long.every((w) => w.charAt(0) === w.charAt(0).toLocaleUpperCase('fr-FR'));
    return allCaps || titleCase ? sentence(words) : segment;
  }).join(' — ');
}

/**
 * Autres projets (accueil) : une liste typographique, séparée par des filets.
 * Le domaine en petit au-dessus du titre ; toute la ligne est un lien, la flèche n'apparaît qu'au survol.
 */
export function projectList(projets, domainesById) {
  return projets.map((p) => {
    const domain = domainesById.get(p.domains?.[0]);
    const meta = [p.zone, p.projectStatus === 'en-cours' ? 'en cours' : null].filter(Boolean).join(', ');
    return el('li', { class: 'plist__item' },
      el('a', { class: 'plist__link', href: `/projets/#${p.slug}` },
        el('span', { class: 'plist__text' },
          domain ? el('span', { class: 'plist__domain' }, domain.shortTitle ?? domain.title) : null,
          el('span', { class: 'plist__title' }, displayTitle(p.title)),
          meta ? el('span', { class: 'plist__meta' }, meta.charAt(0).toUpperCase() + meta.slice(1)) : null,
        ),
        icon('arrow-right', 'icon plist__go'),
      ),
    );
  });
}
