// Le moteur illustre trois besoins, chacun relié à un cas de terrain.
const notes = [
  [
    'Documenter l’intervention',
    'J’ai automatisé la lecture de 1 200 rapports par an. Les informations rejoignent la GMAO sans seconde saisie.',
    4,
  ],
  [
    'Anticiper l’arrêt',
    'Sur une presse hydraulique, mon modèle Python repère les dérives de pression, de température et de temps de cycle. Les équipes gagnent en moyenne 36 heures pour intervenir.',
    1,
  ],
  [
    'Suivre le parc en GMAO',
    'En milieu nucléaire, j’ai défini avec les exploitants les données et les règles de calcul de douze indicateurs de maintenance.',
    0,
  ],
];
const pins = $$('.pins button'),
  note = $('.explanation');
function hideNote(restore = false) {
  const active = pins.find((el) => el.getAttribute('aria-expanded') === 'true');
  if (restore) active?.focus({ preventScroll: true });
  active?.setAttribute('aria-expanded', 'false');
  note.hidden = true;
}
pins.forEach((pin, i) => {
  pin.onclick = () => {
    const wasOpen = pin.getAttribute('aria-expanded') === 'true';
    hideNote();
    if (wasOpen) return;
    pin.setAttribute('aria-expanded', 'true');
    $('strong', note).textContent = notes[i][0];
    $('p', note).textContent = notes[i][1];
    $('a', note).href = urlFor(notes[i][2]);
    note.hidden = false;
  };
});
$('button', note).onclick = () => hideNote(true);
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.pins,.explanation')) hideNote();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !note.hidden) hideNote(true);
});
$('.toolbar').addEventListener('click', () => hideNote());

// Jeu de données fictif, distinct des historiques du site.
const orders = $$('.records [data-min]');
function simulate(mode) {
  const values = orders.map((row) => {
    let duration = Number(row.dataset.min);
    if (row.matches('.incomplete') && mode !== 'filled') duration = mode === 'missing' ? null : 0;
    row.style.setProperty('--duration', ((duration || 0) / 120) * 100 + '%');
    $('b', row).textContent = duration === null ? 'Manquant' : duration + ' min';
    return duration;
  });
  const average = values.includes(null) ? null : values.reduce((a, b) => a + b, 0) / values.length;
  $('.logbook').dataset.state = mode;
  $('#average').textContent = average === null ? 'N/D' : average + ' min';
  $('#reason').textContent = {
    missing: 'Une durée manque. La moyenne reste indisponible pour éviter un résultat trompeur.',
    zero: 'Le zéro fait baisser la moyenne de 15 minutes. L’intervention a pourtant bien eu lieu.',
    filled:
      'Le rapport indique 60 minutes pour le moteur. Les quatre durées sont connues, le calcul est fiable.',
  }[mode];
  $$('.scenario button').forEach((button) =>
    button.setAttribute('aria-pressed', mode === button.dataset.value),
  );
}
$$('.scenario button').forEach((button) => (button.onclick = () => simulate(button.dataset.value)));
simulate('missing');

// Images de synthèse du même flasque. La comparaison de pixels, volontairement
// simple ici, illustre la couverture du contrôle et la revue par un opérateur.
function flange() {
  const c = document.createElement('canvas');
  c.width = c.height = 320;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const tau = 2 * Math.PI;
  function finish(angle, stops) {
    const grad = ctx.createConicGradient(angle, 160, 160);
    stops.forEach((v, i) => grad.addColorStop(i / (stops.length - 1), v));
    return grad;
  }
  const polish = finish(-0.35, [
    '#727c8a',
    '#f7faff',
    '#929dad',
    '#dce3ed',
    '#727c8a',
    '#fafcff',
    '#8f9aab',
    '#e9eff2',
    '#727c8a',
  ]);
  const edge = finish(1.4, ['#222d38', '#f1f3f5', '#666f7c', '#2d3542', '#fafcff', '#222d38']);
  function disk(x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }
  disk(160, 160, 151, edge);
  disk(160, 160, 143, polish);
  for (let i = 0; i < 120; i++) {
    ctx.strokeStyle = i % 2 ? '#ffffff37' : '#10192822';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(160, 160, 23 + i, 0, tau);
    ctx.stroke();
  }
  disk(160, 160, 87, edge);
  disk(160, 160, 81, polish);
  disk(160, 160, 64, edge);
  const drill = (x, y, r) => {
    const bevel = ctx.createLinearGradient(x, y - r, x, y + r);
    bevel.addColorStop(0, '#2b3544');
    bevel.addColorStop(0.52, '#9097a9');
    bevel.addColorStop(1, '#fafcff');
    disk(x, y, r + 4, bevel);
    ctx.globalCompositeOperation = 'destination-out';
    disk(x, y, r, '#000');
    ctx.globalCompositeOperation = 'source-over';
  };
  drill(160, 160, 54);
  for (let i = 0; i < 8; i++)
    drill(160 + 112 * Math.sin((i * tau) / 8), 160 + 112 * Math.cos((i * tau) / 8), 14);
  return c;
}
const master = flange(),
  reference = master.getContext('2d').getImageData(0, 0, 320, 320).data;
function partImage(scratched) {
  const image = document.createElement('canvas');
  image.width = image.height = 320;
  const ctx = image.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(master, 0, 0);
  if (scratched) {
    ctx.save();
    ctx.translate(160, 160);
    ctx.rotate(((1 + 2 * Math.floor(Math.random() * 8)) * Math.PI) / 8);
    ctx.strokeStyle = '#202532';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-2, -143);
    ctx.lineTo(-7, -118);
    ctx.lineTo(-3, -102);
    ctx.lineTo(-10, -73);
    ctx.stroke();
    ctx.translate(4, 0);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#f7fbff';
    ctx.stroke();
    ctx.restore();
  }
  return image;
}
function defectBounds(canvas) {
  const d = canvas.getContext('2d').getImageData(0, 0, 320, 320).data;
  let count = 0, minX = 320, maxX = 0, minY = 320, maxY = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (Math.abs(d[i] - reference[i]) <= 70) continue;
    count++;
    const pixel = i / 4;
    const x = pixel % 320;
    const y = Math.floor(pixel / 320);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  return count > 100 ? [minX, minY, maxX, maxY] : null;
}
const tray = $('.tray'),
  report = $('.report'),
  inspect = $('.inspect'),
  review = $('.review'),
  modes = $$('.modes button');
const sample = [1, 8];
let batch = [],
  problem,
  phase,
  scanTimer;
function lot() {
  const options = [0, 2, 3, 4, 5, 6, 7, 9].filter((n) => n !== problem);
  const scratched = options[Math.floor(Math.random() * options.length)];
  tray.replaceChildren();
  batch = Array.from({ length: 10 }, (_, i) => {
    const part = document.createElement('div');
    const image = partImage(i === scratched);
    part.className = 'piece';
    part.innerHTML = '<small>' + num(i + 1) + '</small><span></span>';
    part.append(image);
    tray.append(part);
    return { part, image };
  });
  run(false);
}
function message(title, detail) {
  report.innerHTML = '<strong>' + title + '</strong><span>' + detail + '</span>';
}
function check(i) {
  const piece = batch[i];
  const { part, image } = piece;
  const suspect = piece.bounds = defectBounds(image);
  if (suspect) problem = i;
  part.className = 'piece ' + (suspect ? 'suspect' : 'ok');
  $('span', part).textContent = suspect ? '!' : '✓';
}
function run(all) {
  if (all && !tray.hidden && tray.getBoundingClientRect().top < 68)
    $('.station').scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' });
  clearTimeout(scanTimer);
  phase = all ? 'busy' : 'sample';
  problem = null;
  review.hidden = true;
  tray.hidden = false;
  modes.forEach((el, i) => el.setAttribute('aria-pressed', i === Number(all)));
  batch.forEach(({ part }) => {
    part.className = 'piece';
    $('span', part).textContent = '';
  });
  if (!all) {
    sample.forEach(check);
    message('2/10 contrôlées', 'Aucun défaut sur les deux pièces prélevées.');
    inspect.innerHTML = icon('scan') + 'Contrôler les 10 pièces';
    inspect.disabled = false;
    return;
  }
  inspect.disabled = true;
  inspect.textContent = 'Contrôle en cours…';
  message('Inspection du lot', 'Comparaison avec la pièce de référence.');
  function scan(i) {
    if (i) check(i - 1);
    if (i < 10) {
      batch[i].part.classList.add('scanning');
      if (reduced.matches) scan(i + 1);
      else scanTimer = setTimeout(() => scan(i + 1), 148);
      return;
    }
    inspect.disabled = false;
    if (problem == null) {
      phase = 'done';
      message('10/10 contrôlées', 'Aucun écart détecté.');
      inspect.textContent = 'Nouveau lot';
      return;
    }
    phase = 'flagged';
    message('10/10 contrôlées', 'Pièce ' + num(problem + 1) + ' à vérifier par l’opérateur.');
    inspect.textContent = 'Examiner la pièce ' + num(problem + 1);
  }
  scan(0);
}
modes.forEach((btn, i) => (btn.onclick = () => run(i === 1)));
$('.refresh').onclick = lot;
inspect.onclick = () => {
  if (phase === 'sample') return run(true);
  if (phase === 'done') return lot();
  if (phase === 'review') {
    run(true);
    return;
  }
  if (phase !== 'flagged') return;
  phase = 'review';
  tray.hidden = true;
  review.hidden = false;
  const piece = batch[problem];
  const image = piece.image.cloneNode();
  image.setAttribute('role', 'img');
  image.setAttribute('aria-label', 'Agrandissement de la pièce avec la zone suspecte encadrée en orange');
  const surface = image.getContext('2d');
  surface.drawImage(piece.image, 0, 0);
  const [left, top, right, bottom] = piece.bounds;
  const border = [left - 7, top - 7, right - left + 14, bottom - top + 14];
  surface.strokeStyle = '#09111a';
  surface.lineWidth = 6;
  surface.strokeRect(...border);
  surface.strokeStyle = '#ff9c5e';
  surface.lineWidth = 3;
  surface.strokeRect(...border);
  $('.closeup').replaceChildren(image);
  $('h3', review).textContent = 'Pièce ' + num(problem + 1);
  inspect.textContent = 'Revoir le contrôle';
  $('button', review).focus({ preventScroll: true });
};
$$('[data-verdict]').forEach(
  (btn) =>
    (btn.onclick = () => {
      const reject = btn.dataset.verdict === 'reject';
      const id = num(problem + 1);
      tray.hidden = false;
      review.hidden = true;
      phase = 'done';
      message(
        reject ? 'Pièce ' + id + ' isolée' : 'Rayure non écartée',
        reject
          ? 'La rayure avait échappé au prélèvement.'
          : 'La pièce ' + id + ' serait partie chez le client.',
      );
      inspect.textContent = 'Tester un autre lot';
      inspect.focus({ preventScroll: true });
    }),
);
lot();

// Parcours fictif. Chaque scénario a ses valeurs de référence, d’alerte et d’arrêt.
const pressCases = {
  cycle: {
    name: 'Allongement du cycle', signal: 2, at: 36,
    warning: [151, 53, 9.7], stop: [146, 62, 12],
  },
  huile: {
    name: 'Hausse de la température', signal: 1, at: 24,
    warning: [150, 61, 8.4], stop: [147, 73, 9.1],
  },
  pression: {
    name: 'Baisse de pression', signal: 0, at: 12,
    warning: [124, 51, 8.5], stop: [96, 54, 9.3],
  },
};
const baseline = [152, 49, 8.2];
const labels = ['Pression', 'Température', 'Durée du cycle'];
const units = ['bar', '°C', 's'];
const stationConsole = $('#simulation .console');
const picker = document.createElement('label');
picker.className = 'scenarioChooser';
picker.innerHTML = `Scénario de presse
  <select>${Object.entries(pressCases).map(([id, { name }]) => `<option value="${id}">${name}</option>`).join('')}</select>`;
$('.loghead', stationConsole).after(picker);
const selectedPress = $('select', picker);
selectedPress.onchange = () => scenario(0);
function displayValue(value, index) {
  return `${value.toLocaleString('fr-FR')} ${units[index]}`;
}
function scenario(stage) {
  const { signal, at, warning, stop } = pressCases[selectedPress.value];
  const signalName = labels[signal];
  const deviations = warning.map((v, i) => Math.round(Math.abs((v - baseline[i]) / baseline[i]) * 100));
  const comparison = labels.map((label, i) => `${label} ${deviations[i]} %`).join(' · ');
  const outcomes = [
    ['Cycle stable', 'Les trois mesures sont dans leur plage de référence. Faites évoluer les mesures.', [['Provoquer une dérive', 1]]],
    ['Dérive détectée', 'Quel signal s’écarte le plus de sa valeur de départ en proportion ?', [2, 0, 1].map(i => [labels[i], i === signal ? 2 : 5])],
    ['Écart confirmé', `Écarts relatifs à la référence · ${comparison}. Consultez la fiche avant de préparer la transmission.`, [['Consulter la fiche', 3], ['Attendre', 6]]],
    ['Fiche de suivi', 'Comparez les cycles récents, joignez la courbe au rapport et transmettez l’alerte à l’équipe de maintenance.', [['Préparer le rapport', 4]]],
    ['Rapport préparé', `${signalName} · ${displayValue(warning[signal], signal)} contre ${displayValue(baseline[signal], signal)} en référence. Le rapport fictif est prêt avec ${at} h d’avance et la courbe jointe.`, [['Rejouer', 0]]],
    ['Comparer les écarts', `Écarts relatifs à la référence · ${comparison}. Comparez ces pourcentages avant de choisir.`, [[signalName, 2], ['Recommencer', 0]]],
    ['Arrêt simulé', 'La dérive s’est accentuée jusqu’à l’arrêt. Revenez au moment de l’alerte pour préparer la transmission.', [['Revenir à l’alerte', 2], ['Recommencer', 0]]],
  ];
  const [state, brief, buttons] = outcomes[stage];
  const hours = stage === 0 ? 72 : stage === 6 ? 0 : at;
  const values = stage === 0 ? baseline : stage === 6 ? stop : warning;
  $('.console').classList.toggle('anomaly', stage !== 0);
  $('.readout strong').textContent = hours === 0 ? 'T = 0 h' : `T − ${hours} h`;
  $('.readout span').textContent = state;
  $('.signals').innerHTML = labels.map((label, i) =>
    `<div>${label}<strong>${displayValue(values[i], i)}</strong><small>Réf. ${displayValue(baseline[i], i)}</small></div>`
  ).join('');
  const graph = $('#trend');
  const drift = (values[signal] - baseline[signal]) / Math.abs(stop[signal] - baseline[signal]);
  const points = Array.from({ length: 109 }, (_, i) => [
    i * 5,
    67 - Math.sin(i * 0.6) * 2.4 - Math.sin(i * 1.6) * 2 - drift * 54 * Math.max(0, (i - 49) / 59) ** 1.4,
  ]);
  const line = points.map(pt => pt.join(',')).join(' ');
  const tint = stage === 0 ? '#6ef5c0' : '#ff8749';
  graph.setAttribute('aria-label', `Évolution simulée · ${signalName} · ${displayValue(baseline[signal], signal)} en référence, ${displayValue(values[signal], signal)} à la dernière mesure.`);
  graph.innerHTML = `<defs><pattern id="grid" width="27" height="27" patternUnits="userSpaceOnUse"><path d="M27 0H0V27" stroke="#90b6cd" fill="none" opacity=".34"/></pattern></defs>
    <rect width="540" height="135" fill="url(#grid)"/>
    <path d="M0 67H540" stroke="#ff9a60" stroke-dasharray="5 6" opacity=".6"/>
    <polyline fill="none" stroke="${tint}" stroke-width="2.7" points="${line}"/>
    <circle cx="536" cy="${points[108][1]}" r="4" fill="${tint}"/>`;
  $('.mission').textContent = brief;
  $('.commands').replaceChildren(
    ...buttons.map(([label, next]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.onclick = () => {
        scenario(next);
        $('.commands button').focus({ preventScroll: true });
      };
      return button;
    }),
  );
}
scenario(0);
let soundscape, ambience, bed, air, turbine, lastBeat;
function score() {
  if (!ambience || soundscape.state !== 'running') return;
  const p = Number($('.film').dataset.p),
    now = soundscape.currentTime;
  const gaussian = (centre, width) => Math.exp(-(((p - centre) / width) ** 2));
  const wind = gaussian(0, 0.63) + gaussian(9, 0.24);
  const sweep = gaussian(1.95, 0.36) + gaussian(5.77, 0.34) + gaussian(6.53, 0.22);
  const motor = gaussian(2.84, 0.36);
  ambience.pan.setTargetAtTime(0.32 * Math.sin(p * 2) + 0.32 * sweep * Math.cos(8 * p), now, 0.1);
  air.frequency.setTargetAtTime(190 + 720 * wind + 2450 * sweep, now, 0.11);
  bed.gain.setTargetAtTime(0.012 + 0.014 * wind + 0.01 * sweep + 0.028 * motor, now, 0.11);
  turbine.frequency.setTargetAtTime(48 + 36 * motor + 10 * sweep, now, 0.12);
  function cue(frequency, pan, delay, decay, gain) {
    const t = now + delay,
      voice = soundscape.createOscillator(),
      level = soundscape.createGain(),
      side = soundscape.createStereoPanner();
    voice.type = 'sine';
    voice.frequency.value = frequency;
    side.pan.value = pan;
    level.gain.setValueAtTime(0.0001, t);
    level.gain.exponentialRampToValueAtTime(gain, t + 0.012);
    level.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    voice.connect(level).connect(side).connect(soundscape.destination);
    voice.start(t);
    voice.stop(t + decay + 0.02);
  }
  if (
    p > lastBeat &&
    p - lastBeat < 0.25 &&
    !reduced.matches &&
    !document.body.classList.contains('paused')
  ) {
    for (const [beat, hz, pan, decay] of [
      [0.91, 622, -0.48, 0.29],
      [0.94, 932, -0.45, 0.42],
      [2.7, 118, 0.2, 0.52],
      [3.02, 156, -0.46, 0.21],
      [4.18, 698, -0.36, 0.16],
      [4.84, 880, 0.4, 0.21],
      [6.88, 330, 0.3, 0.43],
      [8.58, 392, -0.45, 0.8],
      [8.66, 587, 0.45, 1.3],
    ]) {
      if (lastBeat < beat && p >= beat) cue(hz, pan, 0, decay, hz < 200 ? 0.043 : 0.014);
    }
  }
  lastBeat = p;
}
async function switchSound() {
  if (!soundscape) {
    const ctx = (soundscape = new AudioContext()),
      master = ctx.createGain();
    bed = master;
    master.gain.value = 0.018;
    const pan = ctx.createStereoPanner();
    master.connect(pan).connect(ctx.destination);
    ambience = pan;
    for (const frequency of [48, 49.3, 96, 144.1, 241]) {
      const wave = ctx.createOscillator(),
        level = ctx.createGain();
      if (frequency === 48) turbine = wave;
      wave.frequency.value = frequency;
      level.gain.value = 48 / frequency;
      wave.connect(level).connect(master);
      wave.start();
    }
    const wind = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      buf = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate),
      samples = buf.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    wind.buffer = buf;
    wind.loop = true;
    air = filter;
    filter.type = 'lowpass';
    filter.frequency.value = 510;
    wind.connect(filter).connect(master);
    wind.start();
  }
  const on = $('#sound').getAttribute('aria-pressed') !== 'true';
  if (on) {
    await soundscape.resume();
    lastBeat = undefined;
    score();
  } else await soundscape.suspend();
  $('#sound').setAttribute('aria-pressed', String(on));
  $('#sound span:last-child').textContent = on ? 'Son activé' : 'Son désactivé';
}
$('#sound').onclick = switchSound;
document.addEventListener('visibilitychange', () => {
  if (soundscape && $('#sound').getAttribute('aria-pressed') === 'true')
    document.hidden ? soundscape.suspend() : soundscape.resume();
});
if (!reduced.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(
    (events) =>
      events.forEach((e) => {
        if (!e.isIntersecting) return;
        if (!document.body.classList.contains('paused'))
          e.target.animate(
            [
              { opacity: 0, translate: '0 26px' },
              { opacity: 1, translate: '0 0' },
            ],
            { duration: 760, easing: 'cubic-bezier(.15,.7,.2,1)' },
          );
        reveal.unobserve(e.target);
      }),
    { rootMargin: '0px 0px -4% 0px' },
  );
  $$('.demo-copy,.console,.logbook,.years li,.stats div,.heading,.steps,.about').forEach((el) =>
    reveal.observe(el),
  );
}

// The moving paths connect the four stages of the monitoring chain.
function signals() {
  const canvas = $('.dataStream canvas'),
    c = canvas.getContext('2d');
  let live = false,
    frame = 0,
    last = 0,
    clock = 0,
    w,
    h;
  function draw(now) {
    frame = 0;
    if (!live || document.hidden) return;
    const paused = reduced.matches || document.body.classList.contains('paused') || $('dialog[open]');
    if (!paused && now - last < 32) {
      request();
      return;
    }
    if (!paused) clock += Math.min(0.06, (now - last) / 1000);
    last = now;
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) {
      c.strokeStyle = i % 4 ? '#5ea4db32' : '#ff793845';
      c.beginPath();
      function at(x) {
        const t = x / w;
        return (
          h *
          (0.5 +
            (0.21 * Math.cos(6 * t + clock * 0.33 + i * 0.1) +
              0.09 * Math.sin(t * 12 - clock * 0.42 + i * 0.08) +
              0.006 * (i - 17)) *
              Math.sin(3 * Math.PI * (t - 0.055)) ** 2)
        );
      }
      for (let x = 0; x < w + 5; x += 4) c.lineTo(x, at(x));
      c.stroke();
      c.fillStyle = i % 4 ? '#92d1ff' : '#ff9048';
      for (let j = 0; j < 12; j++) {
        let x = w * ((j * 0.083333 + i * 0.127 + 0.057 * clock * (1 + (i % 7) * 0.15)) % 1);
        c.fillRect(x, at(x), i % 4 ? 1.6 : 3, 1.6);
      }
    }
    if (!paused) request();
  }
  function request() {
    if (live && !frame) frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(() => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * 1.5;
    canvas.height = h * 1.5;
    c.scale(1.5, 1.5);
    request();
  }).observe(canvas);
  new IntersectionObserver(([e]) => {
    live = e.isIntersecting;
    request();
  }).observe(canvas);
  document.addEventListener('visibilitychange', request);
  reduced.addEventListener('change', request);
  new MutationObserver(request).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(request).observe($('dialog'), { attributes: true, attributeFilter: ['open'] });
}
signals();

// Les chiffres restent lisibles dans le document pendant leur animation.
const stats = document.querySelector('.stats');
if (!reduced.matches) {
  const showFigures = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      showFigures.disconnect();
      if (document.body.classList.contains('paused')) return;
      for (let dd of stats.querySelectorAll('dd')) {
        const img = document.createElement('canvas'),
          ctx = img.getContext('2d', { willReadFrequently: true });
        const style = getComputedStyle(dd),
          w = dd.offsetWidth,
          h = dd.offsetHeight;
        img.width = w;
        img.height = h;
        img.setAttribute('aria-hidden', 'true');
        ctx.font = style.fontWeight + ' ' + style.fontSize + ' Manrope';
        ctx.textBaseline = 'middle';
        ctx.fillText(dd.firstChild.textContent, 1, h * 0.52);
        const mask = ctx.getImageData(0, 0, w, h).data,
          dots = [];
        for (let y = 0; y < h; y += 2)
          for (let x = 0; x < w; x += 2)
            if (mask[(y * w + x) * 4 + 3] > 100)
              dots.push([
                x,
                y,
                (Math.random() - 0.5) * 140,
                (Math.random() - 0.5) * 110,
                Math.random() * 0.22,
              ]);
        dd.append(img);
        dd.classList.add('forming');
        const start = performance.now();
        function gather(time) {
          const t = (time - start) / 1070;
          if (t >= 1 || document.body.classList.contains('paused') || reduced.matches) {
            img.remove();
            dd.classList.remove('forming');
            return;
          }
          ctx.clearRect(0, 0, w, h);
          ctx.fillStyle = t < 0.44 ? '#c45317' : '#121f2b';
          for (const [x, y, a, b, delay] of dots) {
            let p = Math.max(0, 1 - Math.max(0, t - delay) * 1.38) ** 2;
            ctx.fillRect(x + p * a, y + p * b, 2, 2);
          }
          requestAnimationFrame(gather);
        }
        requestAnimationFrame(gather);
      }
    },
    { threshold: 0.28 },
  );
  showFigures.observe(stats);
}

document.addEventListener('filmframe', score);
