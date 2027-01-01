const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const num = (n) => String(n).padStart(2, '0');
const urlFor = (i) => '#case-p' + num(i + 1);
const pageFor = (i) => 'projets/p' + num(i + 1) + '.html';
const icon = (id) => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// Menu et repère de lecture
const header = $('header');
const menu = $('.menu');
const sections = $$('main section,footer');
function toggleMenu(open) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleMenu(!header.classList.contains('expanded'));
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
header.addEventListener('focusout', (e) => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) toggleMenu(false);
});
function trackSection() {
  header.classList.toggle('scrolled', scrollY > 35);
  const inDossier = document.body.classList.contains('dossier') ||
    $('#dossier').getBoundingClientRect().top <= header.offsetHeight + 1;
  document.body.classList.toggle('reading-dossier', inDossier && !document.body.classList.contains('dossier'));
  const end = inDossier && scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const section = !inDossier
    ? $('#top')
    : end
      ? $('footer')
      : sections.filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.32).pop();
  for (const a of $$('header a[href]')) {
    if (a.hash === '#' + section?.id && !a.matches('.logo')) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', trackSection, { passive: true });
window.addEventListener('resize', trackSection);
trackSection();

// Une demande de mission renvoie au même projet que dans le catalogue.
function contactFor(project) {
  return $('.mailrow a').href + '?subject=' + encodeURIComponent('Échange sur une mission · ' + project.name);
}
const examples = {
  0: 'J’ai défini les règles de calcul avec les exploitants d’un site nucléaire. Nous avons vérifié ensemble les cas où une intervention est mal renseignée.',
  1: 'Sur une presse de quarante ans, mon modèle compare chaque cycle aux habitudes de l’équipe. Les techniciens règlent le seuil d’alerte.',
  3: 'J’ai installé un contrôle par caméra sur la ligne. Le modèle repère les défauts et l’opérateur tranche quand le résultat est incertain.',
  6: 'J’ai automatisé le rapprochement des données de maintenance, de production et de qualité. Si un fichier manque, le script suspend la publication.',
};
const needs = $$('.needs button');
function selectNeed(button) {
  for (const other of needs) other.setAttribute('aria-pressed', other === button);
  const i = Number(button.dataset.project);
  const project = projects[i];
  const demo = {
    0: ['#demo', 'Tester la démo'],
    1: ['#simulation', 'Tester la démo'],
    3: [urlFor(3), 'Inspecter 10 pièces'],
    6: [urlFor(6), 'Estimer mon gain'],
  }[i];
  $('.answer').innerHTML = `
    <div class="plate-head micro"><span>${project.name}</span><span>${project.info[0]} · ${project.info[2]}</span></div>
    <div class="evidence">${blueprint(i)}
      <div><strong>${project.result}</strong> ${project.caption}</div>
    </div>
    <p>${examples[i]}</p>
    <div class="stack">${project.info[3]}</div>
    <div class="caseActions">
      <a href="${urlFor(i)}">Voir le projet ${icon('ne')}</a>
      ${demo ? `<a href="${demo[0]}"${i > 1 ? ' data-try' : ''}>${icon('play')} ${demo[1]}</a>` : ''}
      <a href="${contactFor(project)}">En discuter ${icon('ne')}</a>
    </div>`;
}
needs.forEach((button, i) => {
  button.insertAdjacentHTML('beforeend', icon('right'));
  button.onclick = () => selectNeed(button);
  button.onkeydown = (event) => {
    const direction = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    const next = needs[(i + direction + needs.length) % needs.length];
    next.focus();
    selectNeed(next);
  };
});
selectNeed(needs[0]);

// Index et dessins
function plate(i) {
  const p = projects[i];
  return `<div class="plate-head micro"><span>P.${num(i + 1)} / ${p.field}</span><span>${p.info[0]}</span></div>
    ${blueprint(i)}
    <div class="metric"><strong>${p.result}</strong><span>${p.caption}</span></div>`;
}
const preview = $('.preview');
function showPlate(i) {
  if (preview.hash === urlFor(i) && preview.firstChild) return;
  preview.href = urlFor(i);
  preview.innerHTML = plate(i);
  preview.dataset.scene = i;
  document.dispatchEvent(new Event('scenechange'));
  $$('.entry').forEach((el, j) => el.classList.toggle('current', i === j));
}
$('.gallery').innerHTML = projects
  .map(
    (p, i) => `<a class="entry" href="${urlFor(i)}">
    <span class="micro">${num(i + 1)}</span>
    <div><h3>${p.name}</h3><small>${p.result} ${p.caption}</small></div>
    ${icon('ne')}</a>`,
  )
  .join('');
$$('.entry').forEach((el, i) => {
  el.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') showPlate(i);
  };
  el.onfocus = () => showPlate(i);
});
showPlate(0);
const projectIds = projects.map((_, i) => i);
function groupFor(key) {
  return key && key !== 'all' ? projectIds.filter(i => projects[i].filter.includes(key)) : projectIds;
}
function filterProjects(key) {
  const group = groupFor(key);
  $$('.filters button').forEach(el => el.setAttribute('aria-pressed', el.dataset.filter === key));
  $$('.entry').forEach((el, i) => (el.hidden = !group.includes(i)));
  $('#projets sup').textContent = num(group.length);
  showPlate(group[0]);
}
for (const filter of $$('.filters button')) filter.onclick = () => filterProjects(filter.dataset.filter);
$('.allCases').onclick = () => filterProjects('all');

// Une adresse partageable par étude. Les flèches remplacent l’adresse courante.
const dialog = $('dialog');
let active = 0;
const quality = $('#quality');
// Cas d'école locaux. Les données de démonstration sont indépendantes des résultats des projets.
const experiments = [
  gmaoDemo, thresholdDemo, documentDemo, null, ocrDemo, trackingDemo, reportingDemo, energyDemo, offlineDemo,
];

function slider(id, title, min, max, initial, unit) {
  return `<label class="setting" for="${id}">${title}<b></b>
    <input id="${id}" type="range" min="${min}" max="${max}" value="${initial}" data-unit="${unit}">
  </label>`;
}
function controls(demo, refresh) {
  const inputs = $$('input[type="range"]', demo);
  const update = () => {
    for (const input of inputs) {
      const text = input.value + input.dataset.unit;
      input.setAttribute('aria-valuetext', text);
      $('b', input.parentNode).textContent = text;
    }
    refresh(...inputs.map(input => input.valueAsNumber));
  };
  for (const input of inputs) input.oninput = update;
  return update;
}
const precise = value => value.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
function labIntro(title, instruction, kind = 'Simulation · Données fictives') {
  return `<small>${kind}</small><h3 id="exerciseTitle" tabindex="-1">${title}</h3><p>${instruction}</p>`;
}
function actions(options, key = '') {
  return `<div class="labActions">${options.map(([value, name]) =>
    `<button type="button" value="${value}" aria-pressed="${value === key}">${name}</button>`
  ).join('')}</div>`;
}
function choose(panel, callback) {
  const buttons = $$('button', panel);
  for (const button of buttons) button.onclick = () => {
    for (const other of buttons) other.setAttribute('aria-pressed', other === button);
    callback(button.value, button);
  };
}
function gmaoDemo(demo) {
  const modes = [
    ['missing', 'Signaler le manque'],
    ['zero', 'Forcer à zéro'],
    ['filled', 'Lire le rapport'],
  ];
  demo.innerHTML = labIntro('Écrire une règle de calcul', 'Le registre indique 45, 75 et 120 min pour trois interventions. Il manque la durée du moteur. Quelle règle publier ?') + `
    <dl class="labRule">
      <div><dt>Source</dt><dd>Registre GMAO et compte rendu du moteur</dd></div>
      <div><dt>Périmètre</dt><dd>4 interventions terminées</dd></div>
      <div><dt>Formule</dt><dd>Somme des durées ÷ nombre d’interventions</dd></div>
      <div><dt>Si une valeur manque</dt><dd>Afficher N/D, puis faire relire le rapport</dd></div>
    </dl>
    ${actions(modes, 'missing')}<output aria-live="polite">N/D · Le test de recette bloque la publication.</output>`;
  const outcomes = {
    missing: 'N/D · Le test de recette bloque la publication.',
    zero: '60 min · La moyenne est sous-estimée de 15 minutes par rapport à la valeur vérifiée.',
    filled: '75 min · Le rapport confirme 60 min pour le moteur. Les quatre durées sont renseignées.',
  };
  choose($('.labActions', demo), key => { $('output', demo).textContent = outcomes[key]; });
}
function thresholdDemo(demo) {
  const histories = {
    cycle: [18, 19, 42, 23, 28, 38, 63, 67, 72, 78, 82, 91, 96],
    huile: [14, 17, 18, 22, 26, 31, 44, 54, 68, 78, 88, 98, 100],
    pression: [14, 13, 14, 16, 15, 17, 16, 18, 23, 44, 48, 65, 98],
    pic: [16, 17, 71, 22, 18, 20, 17, 15, 18, 19, 16, 15, 17],
  };
  const causes = [['cycle', 'Cycle plus long'], ['huile', 'Huile plus chaude'], ['pression', 'Perte de pression'], ['pic', 'Pic transitoire']];
  let key = 'cycle';
  const point = (score, i) => [5 + i * 44, 106 - score];
  demo.innerHTML = labIntro('À quel moment lancer l’alerte ?', 'Choisissez une série de 13 mesures espacées de 6 heures puis ajustez le seuil du score.') + `
    ${actions(causes, key)}
    <svg class="history" viewBox="0 0 538 116" aria-hidden="true">
      <path d="M5 6H533M5 56H533M5 106H533" stroke="#fff3"/>
      <polyline fill="none" stroke="#9cdcff" stroke-width="2.5"/>
      <line x1="5" x2="533" stroke="#ff995c" stroke-dasharray="6 4" stroke-width="2"/>
      <circle r="5" fill="#ff823d" stroke="white" stroke-width="2"/>
    </svg>
    <div class="axis"><span>−72 h</span><span>−36 h</span><span data-end>Arrêt</span></div>
    ${slider('threshold', 'Seuil de dérive', 25, 100, 60, ' / 100')}
    <output for="threshold" aria-live="polite"></output>`;
  const update = controls(demo, value => {
    const scores = histories[key];
    const peak = Math.max(...scores);
    const first = scores.findIndex(score => score >= value);
    const mark = $('circle', demo);
    $('polyline', demo).setAttribute('points', scores.map(point).join(' '));
    $('[data-end]', demo).textContent = key === 'pic' ? 'Fin du suivi' : 'Arrêt';
    for (const attr of ['y1', 'y2']) $('line', demo).setAttribute(attr, 106 - value);
    mark.style.display = first < 0 ? 'none' : '';
    let result;
    if (first < 0) result = `Aucune alerte. Le score maximal est de ${peak} sur 100.`;
    else {
      const [x, y] = point(scores[first], first);
      mark.setAttribute('cx', x);
      mark.setAttribute('cy', y);
      if (first === 2 && (key === 'cycle' || key === 'pic'))
        result = `Alerte transitoire à −60 h. Le score atteint ${scores[2]} puis redescend à ${scores[3]} six heures plus tard.`;
      else if (first === 12)
        result = 'Alerte au moment de l’arrêt. L’équipe n’a plus de temps pour anticiper.';
      else result = `Alerte ${72 - 6 * first} h avant l’arrêt. Le score atteint ${scores[first]} sur 100.`;
    }
    $('output', demo).textContent = result;
  });
  choose($('.labActions', demo), value => {
    key = value;
    update();
  });
  update();
}
function documentDemo(demo) {
  demo.innerHTML = labIntro('Vérifier la source de la réponse', 'Interrogez un extrait du manuel de la presse. Comparez une réponse citée et un refus quand la source manque.') + `
    ${actions([['motor', 'Repère du moteur'], ['repair', 'Dernière réparation']])}
    <article class="labPaper" hidden>
      <small>Extrait reconstitué · Page 18 · Figure B</small>
      <p>Ensemble entraînement. <mark>Repère du moteur M–204</mark>. Voir la figure B pour l’emplacement du moteur sur le plan d’ensemble.</p>
    </article>
    <output aria-live="polite">Choisissez une question.</output>`;
  choose($('.labActions', demo), key => {
    const known = key === 'motor';
    $('article', demo).hidden = !known;
    $('output', demo).textContent = known
      ? 'Le moteur porte le repère M–204, d’après la figure B en page 18.'
      : 'Le manuel ne date aucune réparation. Consultez l’historique des interventions dans la GMAO.';
  });
}
function ocrDemo(demo) {
  demo.innerHTML = labIntro('Du scan vers la GMAO', 'Le repère attendu commence par M et se termine par trois chiffres. Contrôlez l’extraction avant l’export.') + `
    <div class="labSplit">
      <article class="labPaper"><small>Document source reconstitué</small><p>Rapport d’intervention<br>Réducteur / repère <strong>M–204</strong><br>Temps passé · 60 min</p></article>
      <article class="labData"><small>Extraction structurée</small><p><code>repère = "<mark>M–2O4</mark>"</code><br><span data-confidence>Confiance · 64 %</span><br><code>durée_min = 60</code></p></article>
    </div>
    <div class="labActions"><button type="button" data-export>Exporter</button><button type="button" data-validate>Valider le repère</button></div>
    <output aria-live="polite">Le repère doit être vérifié avant export.</output>`;
  let valid = false;
  $('[data-validate]', demo).onclick = () => {
    valid = true;
    $('mark', demo).textContent = 'M–204';
    $('[data-confidence]', demo).textContent = 'Repère validé par l’opérateur';
    $('output', demo).textContent = 'Conforme. Le repère M–204 contient trois chiffres. L’export est prêt.';
  };
  $('[data-export]', demo).onclick = () => {
    $('output', demo).textContent = valid
      ? 'Export accepté. La durée est rattachée au repère M–204.'
      : 'Export bloqué. Le champ M–2O4 contient la lettre O au lieu du chiffre zéro.';
  };
}
function trackingDemo(demo) {
  demo.innerHTML = labIntro('Retrouver les expéditions d’un lot', 'Scannez les bobines du lot L–28. Essayez un second scan avant d’ouvrir le rappel.') + `
    <div class="labActions"><button type="button" value="04">Scanner 04</button><button type="button" value="05">Scanner 05</button>
    <button type="button" value="recall">Simuler un rappel</button><button type="button" value="reset">Réinitialiser</button></div>
    <ul class="labEvents" aria-label="Expéditions à examiner" hidden></ul>
    <output aria-live="polite">Aucune bobine enregistrée.</output>`;
  const items = new Set();
  const records = {
    '04': 'Bobine 04 · Ligne 01 · Expédition E–614',
    '05': 'Bobine 05 · Ligne 03 · Expédition E–620',
  };
  const list = $('.labEvents', demo);
  const output = $('output', demo);
  function reveal() {
    list.innerHTML = [...items].map(id => `<li>${records[id]}</li>`).join('');
    list.hidden = items.size === 0;
  }
  for (const button of $$('button', demo)) button.onclick = () => {
    const key = button.value;
    if (key === 'recall') {
      reveal();
      output.textContent = items.size
        ? `Lot L–28 · ${items.size} expédition${items.size > 1 ? 's' : ''} à examiner sur la base des scans.`
        : 'Aucune expédition trouvée. Scannez une bobine du lot L–28.';
    } else if (key === 'reset') {
      items.clear();
      list.hidden = true;
      output.textContent = 'Aucune bobine enregistrée.';
    } else {
      const duplicate = items.has(key);
      items.add(key);
      if (!list.hidden) reveal();
      output.textContent = `${duplicate ? 'Doublon ignoré.' : 'Scan enregistré.'} Total des bobines distinctes · ${items.size}.`;
    }
  };
}
function reportingDemo(demo) {
  demo.innerHTML = labIntro('Produire le rapport, même avec une source absente', 'Comparez deux exécutions du même rapport.') + `
    ${actions([['normal', 'Journée normale'], ['incomplete', 'CSV qualité absent']], 'normal')}
    <div class="labReport" aria-live="polite"></div>
    <h4>Estimer le gain net de votre équipe</h4>
    <p>Temps avant automatisation moins le temps de contrôle qui reste à faire.</p>
    ${slider('minutes', 'Saisie quotidienne', 0, 180, 40, ' min')}
    ${slider('days', 'Jours de saisie par an', 1, 365, 220, ' jours')}
    ${slider('reviewMinutes', 'Vérifications par jour', 0, 180, 5, ' min')}
    <output for="minutes days reviewMinutes" aria-live="polite"></output>`;
  const showReport = key => {
    const missing = key === 'incomplete';
    $('.labReport', demo).innerHTML = `<article class="labPaper"><small>Rapport de 7 h · Exemple fictif</small>
      <p>GMAO et ERP rapprochés · 18 interventions terminées<br>Qualité · ${missing ? 'CSV absent. Indicateur suspendu.' : '5 contrôles sur 5 renseignés.'}</p>
      <p class="labNote">${missing ? 'Publication des chiffres qualité bloquée. Alerte envoyée à l’équipe.' : 'Contrôles réussis. PDF et Excel diffusés, journal archivé.'}</p></article>`;
  };
  choose($('.labActions', demo), showReport);
  showReport('normal');
  controls(demo, (minutes, days, review) => {
    const total = minutes * days / 60;
    const saved = (minutes - review) * days / 60;
    const estimate = saved < 0
      ? `${precise(-saved)} h de charge annuelle supplémentaire`
      : `${precise(saved)} h économisées par an`;
    $('output', demo).textContent = `${precise(total)} h de saisie avant automatisation · ${estimate}, après contrôle.`;
  })();
}
function energyDemo(demo) {
  const phases = { before: [4, 4, 8, 8, 8, 7, 4, 4], after: [4, 4, 4, 4, 4, 4, 4, 4] };
  const navyGrid = 'M28 30H508 M28 65H508 M28 100H508';
  const stepPlot = values => {
    const y = value => 100 - value * 7;
    return 'M28 100' + values.map((value, i) => `V${y(value)}H${28 + (i + 1) * 60}`).join('') + 'V100';
  };
  demo.innerHTML = labIntro('Comparer deux nuits de veille', 'Les deux séries représentent 8 h de veille avec un seuil simulé de 5 kW.') + `
    ${actions([['before', 'Avant intervention'], ['after', 'Après intervention']], 'before')}
    <svg class="history energyPlot" viewBox="0 0 538 116" aria-hidden="true">
      <path d="${navyGrid}" stroke="#fff4"/>
      <path data-load fill="#e6804930" stroke="#ff995c" stroke-width="2.5"/>
      <path d="M28 65H508" stroke="#9cdcff" stroke-width="1.5" stroke-dasharray="4 5"/>
      <text x="0" y="34" fill="#bed4e0" font-size="12">10</text>
      <text x="8" y="69" fill="#bed4e0" font-size="12">5</text>
      <text x="8" y="104" fill="#bed4e0" font-size="12">0</text>
    </svg>
    <div class="axis"><span>22 h</span><span>2 h</span><span>6 h</span></div>
    <output aria-live="polite"></output>`;
  const update = key => {
    const values = phases[key];
    const sum = values.reduce((total, value) => total + value, 0);
    const excess = values.reduce((total, value) => total + Math.max(0, value - 5), 0);
    $('[data-load]', demo).setAttribute('d', stepPlot(values));
    $('output', demo).textContent = key === 'before'
      ? `${sum} kWh en huit heures, dont ${excess} kWh au-dessus du seuil. Le compresseur tourne encore hors production.`
      : `${sum} kWh en huit heures et aucun dépassement du seuil après correction. Écart de 15 kWh dans cet exemple fictif.`;
  };
  choose($('.labActions', demo), update);
  update('before');
}
function offlineDemo(demo) {
  demo.innerHTML = labIntro('Synchroniser une fiche après une coupure', 'Votre fiche d’atelier existe sur deux appareils. Modifiez la note hors ligne, puis reconnectez-vous.') + `
    <div class="labActions"><button type="button" value="local">Modifier hors ligne</button><button type="button" value="sync">Retrouver le réseau</button></div>
    <div class="labSplit" hidden>
      <article class="labData"><small>Appareil local · v. 3</small><p>Compteur relevé à 14 h · 1 206 h.</p></article>
      <article class="labData"><small>Version serveur · v. 3</small><p>Pièce de rechange réservée à 14 h 12.</p></article>
    </div>
    <div class="labActions" hidden><button type="button" value="merge">Conserver les deux notes</button><button type="button" value="server">Conserver la note serveur</button></div>
    <output aria-live="polite">Hors ligne · Fiche atelier L–12, version 2.</output>`;
  let pending = false;
  const output = $('output', demo);
  const comparison = $('.labSplit', demo);
  const resolution = $$('.labActions', demo)[1];
  for (const button of $$('button', demo)) button.onclick = () => {
    if (button.value === 'local') {
      pending = true;
      output.textContent = 'Modification locale enregistrée · version 3 en attente de synchronisation.';
    } else if (button.value === 'sync') {
      output.textContent = pending
        ? 'Deux personnes ont modifié la version 2. Comparez les notes avant de synchroniser.'
        : 'Aucune modification locale en attente.';
      comparison.hidden = resolution.hidden = !pending;
      if (pending) $('button', resolution).focus({ preventScroll: true });
    } else {
      output.textContent = button.value === 'merge'
        ? 'Version 4 synchronisée. Le relevé du compteur et la réservation de pièce sont conservés.'
        : 'Version serveur conservée. Le relevé local n’a pas été transmis.';
      pending = false;
      comparison.hidden = resolution.hidden = true;
      $('button[value="local"]', demo).focus({ preventScroll: true });
    }
  };
}
function experiment(i) {
  const demo = document.createElement('section');
  demo.className = 'tryCase';
  demo.setAttribute('aria-labelledby', 'exerciseTitle');
  $('.casebody .lead').after(demo);
  experiments[i](demo);
}

function adjacentCase(step) {
  const group = groupFor(history.state?.filter);
  return group[(group.indexOf(active) + step + group.length) % group.length];
}
function renderCase(i, jumpToExercise = false) {
  quality.hidden = true;
  $('h3', quality)?.removeAttribute('id');
  document.body.append(quality);
  active = i;
  const p = projects[i];
  clearTimeout(shareTimer);
  $('.bar span').textContent = caseNumber();
  $('.casebody').innerHTML = `
    <h2 id="caseTitle">${p.title}</h2>
    <div class="caseResult"><strong>${p.result}</strong> ${p.caption}</div>
    <dl class="facts">${['Période', 'Rôle', 'Durée', 'Outils'].map((key, j) => `<div><dt class="micro">${key}</dt><dd>${p.info[j]}</dd></div>`).join('')}</dl>
    <p class="lead">${p.intro}</p>
    <details class="caseProof"><summary>Comment lire le résultat ?</summary><p>${p.proof}</p></details>
    <div class="sheet" data-scene="${i}">${blueprint(i)}<div class="metric micro">${p.name}</div></div>
    <h3>Ce que j’ai livré</h3><ul>${p.actions.map((action) => `<li>${action}</li>`).join('')}</ul>
    <ol class="flow">${p.flow.map((s, j) => (j % 2 ? '' : `<li><strong>${s}</strong><small>${p.flow[j + 1]}</small></li>`)).join('')}</ol>
    <h3>Sur le terrain</h3>${p.story.map((s) => `<p>${s}</p>`).join('')}
    <h3>Mes choix techniques</h3><ul>${p.choices.map((s) => `<li>${s}</li>`).join('')}</ul>
    <div class="caseActions"><a href="${contactFor(p)}">Parlons de votre besoin ${icon('ne')}</a>
      <a class="cv" href="${$('.navCV').href}" download="CV-ob.pdf">Mon CV ${icon('download')}</a>
      <a href="#projets" class="backToProjects">Tous les projets ${icon('right')}</a>
      ${location.protocol.startsWith('http') ? `<a href="${pageFor(i)}">Page à partager ${icon('ne')}</a>` : ''}
    </div>
    <button class="nextCase">Projet suivant <strong>${projects[adjacentCase(1)].name}</strong> ${icon('right')}</button>`;
  if (i === 3) {
    $('.casebody .lead').after(quality);
    quality.hidden = false;
    $('h3', quality).id = 'exerciseTitle';
    $('h3', quality).tabIndex = -1;
  } else experiment(i);
  $('.nextCase').onclick = () => stepCase(1);
  $('.backToProjects').onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  if (jumpToExercise) {
    const heading = $('#exerciseTitle', dialog);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  document.dispatchEvent(new Event('scenechange'));
}
function syncCase() {
  const exerciseHash = location.hash.match(/^#case-(p\d{2})-exercice$/i);
  const cleanHash = exerciseHash ? '#case-' + exerciseHash[1].toLowerCase() : location.hash;
  const i = projects.findIndex((_, j) => urlFor(j) === cleanHash);
  if (i >= 0) renderCase(i, Boolean(history.state?.exercise || exerciseHash));
  else if (dialog.open) dialog.close();
}
function stepCase(step) {
  const i = adjacentCase(step);
  history.replaceState(history.state, '', urlFor(i));
  renderCase(i);
  if (!dialog.contains(document.activeElement)) $('.close').focus({ preventScroll: true });
}
function exitCase() {
  if (history.state?.study) history.back();
  else {
    history.replaceState(null, '', '#projets');
    dialog.close();
    document.querySelector('#projets')?.scrollIntoView({ behavior: 'instant' });
    document.querySelector('.entry.current, .entry')?.focus({ preventScroll: true });
  }
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[data-study], a[href^="#case-"]');
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const raw = link.dataset.study ? '#case-' + link.dataset.study : link.hash;
  if (!/^#case-p\d{2}(?:-exercice)?$/i.test(raw)) return;
  e.preventDefault();
  const filter = link.closest('.catalog') ? $('.filters [aria-pressed="true"]').dataset.filter : 'all';
  const exercise = link.hasAttribute('data-try') || /-exercice$/i.test(raw);
  history.pushState({ study: true, filter, exercise }, '', raw);
  syncCase();
});
$('.bar .prev').onclick = () => stepCase(-1);
$('.bar .next').onclick = () => stepCase(1);
$('.close').onclick = exitCase;
dialog.oncancel = (e) => {
  e.preventDefault();
  exitCase();
};
dialog.onclick = (e) => {
  const box = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
  )
    exitCase();
};
window.addEventListener('hashchange', syncCase);
document.addEventListener('keydown', (e) => {
  if (dialog.open) {
    if (e.target.matches('input, select, textarea, [contenteditable]')) return;
    if (e.key === 'ArrowRight') stepCase(1);
    if (e.key === 'ArrowLeft') stepCase(-1);
  } else if (e.key === 'Escape' && header.classList.contains('expanded')) {
    toggleMenu(false);
    menu.focus();
  }
});
let shareTimer;
const caseNumber = () => 'Projet ' + num(active + 1) + ' / ' + num(projects.length);
const share = $('.shareCase');
share.hidden = !location.protocol.startsWith('http') || !navigator.clipboard?.writeText;
$('.bar span').setAttribute('role', 'status');
share.onclick = async () => {
  const id = active;
  try {
    await navigator.clipboard.writeText(new URL(pageFor(id), location.href).href);
    if (active !== id) return;
    $('.bar span').textContent = 'Lien copié';
  } catch {
    $('.bar span').textContent = 'Copie refusée';
  }
  clearTimeout(shareTimer);
  shareTimer = setTimeout(() => ($('.bar span').textContent = caseNumber()), 2200);
};
syncCase();

// Vue éclatée de la méthode
$('.machine').innerHTML = blueprint(-1);
const steps = $$('.steps details');
function markStep(i) {
  $$('.layer').forEach((g, j) => g.classList.toggle('lit', i === j));
}
steps.forEach((detail, i) => {
  detail.ontoggle = () => {
    if (detail.open)
      steps.forEach((el) => {
        if (el !== detail) el.open = false;
      });
    markStep(steps.findIndex((el) => el.open));
  };
});
markStep(0);

let confirmation;
$('#copyEmail').onclick = async () => {
  const label = $('.mailrow [role=status]');
  const address = $('.mailrow a');
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    label.textContent = 'Adresse copiée';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address.firstChild);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    label.textContent = document.execCommand('copy') ? 'Adresse copiée' : 'Adresse sélectionnée';
  }
  clearTimeout(confirmation);
  confirmation = setTimeout(() => (label.textContent = ''), 2600);
};
if (
  'serviceWorker' in navigator &&
  location.protocol.startsWith('http') &&
  document.querySelector('link[rel=manifest]')
) {
  navigator.serviceWorker.register('./sw.js').catch(console.warn);
}
