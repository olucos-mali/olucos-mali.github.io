import { el, icon } from '../utils/dom.js';
import { picture } from './picture.js';
import { projectWeeks } from './project-feature.js';

const DATE = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/* Les points montrent l'avancement ; le texte visible ne le répète pas.
   Pour les lecteurs d'écran (points masqués), l'avancement est dit en texte caché. */
function weeksLabel(w) {
  if (w.before) return [`Démarrage prévu le ${DATE.format(w.start)}`];
  if (w.after) return [`Lancé le ${DATE.format(w.start)}, ${w.total} semaines`];
  return [el('span', { class: 'visually-hidden' }, `Semaine ${w.current} sur ${w.total}. `), `Lancé le ${DATE.format(w.start)}`];
}

/**
 * Projet à la une (accueil) : carte sarcelle profond, la photo en haut qui se fond
 * dans la couleur, les faits publiés dessous. Rien n'est ajouté aux données.
 */
export function projectLead(projet) {
  const weeks = projectWeeks(projet);
  const href = `/projets/#${projet.slug}`;

  return el('article', { class: 'plead' },
    projet.coverImage
      ? el('div', { class: 'plead__media' },
          picture(projet.coverImage, { className: 'plead__picture', sizes: '(min-width: 64rem) 36rem, 100vw' }))
      : null,
    el('div', { class: 'plead__body on-dark' },
      el('h3', { class: 'plead__title' }, projet.title),
      projet.keyFigure
        ? el('p', { class: 'plead__figure' },
            el('span', { class: 'plead__value' }, projet.keyFigure.value),
            el('span', { class: 'plead__label' }, projet.keyFigure.label))
        : el('p', { class: 'plead__summary' }, projet.summary),
      projet.consortium ? el('p', { class: 'plead__partners' }, projet.consortium) : null,
      weeks
        ? el('div', { class: 'ptimeline plead__timeline', dataset: { current: weeks.current } },
            el('div', { class: 'ptimeline__dots', 'aria-hidden': 'true' },
              Array.from({ length: weeks.total }, (_, i) =>
                el('span', {
                  class: `ptimeline__dot${i < weeks.current ? ' is-done' : ''}${i === weeks.current - 1 ? ' is-now' : ''}`,
                  style: `--i:${i}`,
                }))),
            el('p', { class: 'ptimeline__label' }, ...weeksLabel(weeks)))
        : null,
      el('a', { class: 'button button--light plead__cta', href },
        'Découvrir le projet',
        el('span', { class: 'visually-hidden' }, ` ${projet.title}`),
        icon('arrow-right')),
    ),
  );
}
