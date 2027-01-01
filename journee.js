// Temps narratif, distinct de l'heure réelle et de la durée du film.
(() => {
  const film = $('.film'),
    topSection = $('#top'),
    play = $('#playDay'),
    start = $('#startFilm'),
    outro = $('.outro');
  const beats = [
    ['06:42', 'Arrivée sur site'],
    [
      '07:00',
      'Le bureau',
      'Le premier signal.',
      'Le capteur du moteur M–204 signale une hausse des vibrations. Dans cette journée fictive, je remonte le signal avant de demander une intervention.',
    ],
    [
      '07:15',
      'Les données',
      'Suivre la mesure.',
      'Je vérifie le capteur et je compare les mesures à charge comparable. J’ai appliqué une démarche similaire sur un autre équipement, une presse hydraulique.',
      'Voir le cas de la presse',
      '#case-p02',
    ],
    [
      '08:30',
      'En atelier',
      'Comprendre la machine.',
      'De retour sur M–204, la hausse se confirme. Quelle vérification demandez-vous pour orienter le diagnostic ?',
      'Manipuler le moteur',
      '#moteur',
    ],
    [
      '10:00',
      'La GMAO',
      'Du papier à la GMAO.',
      'Je cherche les dernières interventions sur M–204. Dans une mission de terrain, j’ai automatisé cette lecture pour 1 200 rapports par an. Les champs douteux restent à vérifier.',
      'Voir la lecture des rapports',
      '#case-p05',
    ],
    [
      '11:30',
      'Le développement',
      'Le rapport de 7 heures.',
      'Mon script rapproche les exports de la GMAO, de l’ERP et du service qualité. À 6 h, il vérifie les écarts avant de produire le rapport.',
      'Voir l’automatisation',
      '#case-p07',
    ],
    [
      '14:00',
      'L’IA industrielle',
      'L’IA dans l’atelier.',
      'Sur la presse hydraulique, une autre machine, le modèle a signalé les dérives avec une avance moyenne annoncée de 36 heures. Pour M–204, je transmets les mesures et la vérification à mener.',
      'Tester la simulation',
      '#simulation',
    ],
    ['16:00', 'Salle de commande'],
    ['17:30', 'Le parcours'],
    ['18:42', 'Fin de journée'],
  ];
  const moments = beats.map(([s]) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3)));
  const chapterPositions = [0, 1, 2, 3, 4, 5, 6, 7, 7.78, 9];
  const chapter = (i) => chapterPositions[Math.min(9, Math.max(i, 0))];
  const clamp = (t) => Math.max(0, Math.min(t, 1));
  const smooth = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
  const still = $('.filmstill'),
    first = still.getAttribute('src');
  const wall = $('#controlWall'),
    memories = $('#memories');
  const index = [
    'GMAO nucléaire',
    'Presse hydraulique',
    'IA documentaire',
    'Vision qualité',
    'Lecture des rapports',
    'Traçabilité',
    'Rapports automatisés',
    'Énergie',
    'Applications terrain',
  ];
  wall.innerHTML =
    '<div class="eyebrow">Salle de commande &nbsp; / &nbsp; Choisissez un projet</div><div class="monitors">' +
    index
      .map(
        (s, i) =>
          '<a href="' +
          urlFor(i) +
          '"><small>' +
          num(i + 1) +
          '</small>' +
          blueprint(i) +
          '<span>' +
          s +
          '</span>' +
          icon('ne') +
          '</a>',
      )
      .join('') +
    '</div>';
  const entries = $$('.years li');
  memories.innerHTML =
    '<div class="dates">' +
    entries
      .map((li, i) => '<button data-year="' + i + '">' + $('time', li).textContent + '</button>')
      .join('') +
    '</div><div class="yearsFilm">' +
    entries
      .map(
        (li, i) =>
          '<article>' +
          blueprint([6, 0, 1, 3, 8][i]) +
          '<div><div class="eyebrow">Parcours / ' +
          $('time', li).textContent +
          '</div><h2>' +
          $('h3', li).textContent +
          '</h2><p>' +
          $('p', li).textContent +
          '</p></div></article>',
      )
      .join('') +
    '</div>';
  const cards = beats.slice(1, 7).map(([time, name, title, copy, cta, link], i) => {
    const card = document.createElement('article');
    card.className = 'moment m' + (i + 1);
    card.innerHTML =
      '<h2>' +
      title +
      '</h2><p>' +
      copy +
      '</p>' +
      (cta ? '<a href="' + link + '">' + cta + ' ' + icon('ne') + '</a>' : '');
    if (i === 2) {
      card.classList.add('motorChoiceMoment');
      $('p', card).insertAdjacentHTML(
        'afterend',
        '<button id="chooseMotorCheck" class="filmAction filmActionPrimary" type="button" aria-haspopup="dialog" aria-controls="filmTransmission">Choisir une vérification</button>',
      );
    }
    if (i === 4)
      card.insertAdjacentHTML(
        'beforeend',
        '<div class="chain">GMAO + ERP + CSV <b>→</b> Python <b>→</b> PDF</div>',
      );
    if (i === 5)
      card.insertAdjacentHTML(
        'beforeend',
        '<div class="aiLinks"><a href="#case-p03">12 000 pages · IA documentaire</a><a href="#case-p04">Vision industrielle</a></div>',
      );
    $('#storyCards').append(card);
    return card;
  });
  const rail = $('.rail');
  const hireLink = document.createElement('a');
  hireLink.href = '#recrutement';
  hireLink.className = 'reach filmHire';
  hireLink.innerHTML = 'Accès recruteur ' + icon('ne');
  $('header .reach').after(hireLink);
  $('.replay', outro).insertAdjacentHTML(
    'beforebegin',
    '<div class="filmEndLinks"><a class="filmAction filmActionPrimary" href="#projets">Explorer les 9 projets ' +
      icon('ne') +
      '</a><button type="button" class="filmAction" id="openTransmission" aria-haspopup="dialog" aria-controls="filmTransmission">Bilan de M–204</button></div>',
  );
  const reportSteps = [
    {
      label: 'Comparer les derniers cycles',
      finding: 'À charge comparable, le niveau vibratoire reste supérieur à la référence sur trois cycles.',
      next: 'Demander un relevé vibratoire ciblé sur le palier avec l’équipe de maintenance.',
    },
    {
      label: 'Relire l’historique GMAO',
      finding: 'L’historique mentionne un remontage récent. Aucun contrôle vibratoire après remontage n’est joint.',
      next: 'Faire vérifier les conditions de remontage, puis comparer un nouveau relevé à la référence.',
    },
  ];
  const transmission = document.createElement('dialog');
  transmission.id = 'filmTransmission';
  transmission.className = 'filmBrief';
  transmission.setAttribute('aria-labelledby', 'filmBriefTitle');
  transmission.innerHTML = `
    <div class="filmBriefBar">
      <span class="micro">M–204 · Journée fictive</span>
      <button type="button" class="filmAction" data-close-brief aria-label="Fermer la fiche">${icon('close')}</button>
    </div>
    <div class="filmBriefBody"></div>`;
  document.body.append(transmission);
  const briefBody = $('.filmBriefBody', transmission);
  let check = null;
  function showBrief(mode) {
    stop();
    if (mode === 'choice') {
      briefBody.innerHTML = `
        <h2 id="filmBriefTitle">Quelle vérification demander ?</h2>
        <p>Le moteur M–204 atteint 4,8 mm/s sur le capteur de vibration. Le relevé seul ne permet pas de confirmer l’origine de l’écart.</p>
        <div class="filmBriefActions" role="group" aria-label="Vérification à mener">
          ${reportSteps.map(({ label }, i) => `<button type="button" class="filmAction" data-check="${i}" aria-pressed="${check === i}">${label}</button>`).join('')}
        </div>
        <p class="filmFinding" role="status">${check === null ? '' : reportSteps[check].finding}</p>
        <div class="filmBriefActions">
          <button type="button" class="filmAction filmActionPrimary" data-continue>Reprendre le film</button>
          <button type="button" class="filmAction" data-jump-report>Aller au bilan de 18 h 42</button>
          <a class="filmAction" href="#palier" data-inspect-bearing>Examiner le palier en 3D ↗</a>
        </div>`;
    } else {
      const selected = reportSteps[check ?? 0];
      briefBody.innerHTML = `
        <h2 id="filmBriefTitle">Transmission à l’équipe</h2>
        <p>18 h 42 · ${check === null ? 'Exemple de transmission' : 'Transmission issue de votre choix'}</p>
        <dl class="filmReport">
          <div><dt>Signal</dt><dd>Vibration élevée sur le moteur M–204. Relevé simulé de 4,8 mm/s.</dd></div>
          <div><dt>Vérification</dt><dd>${selected.finding}</dd></div>
          <div><dt>Décision</dt><dd>${selected.next} Joindre les mesures au suivi GMAO.</dd></div>
        </dl>
        <div class="filmBriefActions">
          <button type="button" class="filmAction filmActionPrimary" data-export>${icon('download')} Télécharger le bilan</button>
          <button type="button" class="filmAction" data-revisit>Revoir la vérification</button>
        </div>`;
    }
    if (!transmission.open) transmission.showModal();
  }
  $('#chooseMotorCheck').onclick = () => showBrief('choice');
  $('#openTransmission').onclick = () => showBrief('report');
  transmission.addEventListener('click', (event) => {
    const option = event.target.closest('[data-check]');
    if (event.target.closest('[data-close-brief]')) {
      transmission.close();
    } else if (option) {
      check = Number(option.dataset.check);
      for (const button of $$('[data-check]', transmission)) {
        button.setAttribute('aria-pressed', String(button === option));
      }
      $('.filmFinding', transmission).textContent = reportSteps[check].finding;
    } else if (event.target.closest('[data-inspect-bearing]')) {
      transmission.close();
      $('#palier details').open = true;
    } else if (event.target.closest('[data-continue]')) {
      transmission.close();
      toggle();
    } else if (event.target.closest('[data-jump-report]')) {
      transmission.close();
      go(chapter(9), true);
    } else if (event.target.closest('[data-revisit]')) {
      transmission.close();
      go(chapter(3), true);
    } else if (event.target.closest('[data-export]')) {
      const content = $$('.filmReport > div', transmission)
        .map(row => `${$('dt', row).textContent}\n${$('dd', row).textContent}`)
        .join('\n\n');
      const file = new Blob([`Transmission M–204 • 18 h 42\nExercice fictif\n\n${content}\n`], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(file);
      const download = document.createElement('a');
      download.href = url;
      download.download = 'Transmission-M204.txt';
      download.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });
  rail.innerHTML = beats.map(([t, label], i) =>
    `<button aria-label="${t} – ${label}" data-step="${i}"></button>`
  ).join('');
  const ticks = $$('button', rail);
  rail.setAttribute('aria-label', 'Chapitres du film');
  const frames = $('#filmFallback').content;
  const imageFor = (i) => i === 0 ? first :
    $(`[data-id="${i === 8 ? 7 : i}"]`, frames).getAttribute('src');
  const peek = document.createElement('div');
  peek.className = 'peek';
  peek.setAttribute('aria-hidden', 'true');
  peek.hidden = true;
  peek.innerHTML = '<img alt=""><div><time></time><span></span></div>';
  rail.append(peek);
  function previewChapter(i) {
    const tick = ticks[i];
    if (peek.hidden || peek.dataset.step !== String(i)) {
      peek.dataset.step = i;
      $('img', peek).src = imageFor(i);
      $('time', peek).textContent = beats[i][0];
      $('span', peek).textContent = beats[i][1];
      peek.hidden = false;
      const center = tick.offsetLeft + tick.offsetWidth / 2;
      const edge = 10 + peek.offsetWidth / 2;
      const x = rail.getBoundingClientRect().left;
      peek.style.left = Math.max(edge - x, Math.min(center, innerWidth - edge - x)) + 'px';
    }
    ticks.forEach((b, j) => b.classList.toggle('seeking', i === j));
  }
  function hidePreview() {
    peek.hidden = true;
    for (const tick of ticks) tick.classList.remove('seeking');
  }
  let running = false,
    raf = 0,
    previous = 0,
    step = 0,
    progress = 0,
    hold = 0,
    archive = null,
    saved = 0;
  const duration = 9.18,
    unit = () => Math.max(1, (topSection.offsetHeight - film.offsetHeight) / duration);
  const inFilm = () => !archive && topSection.getBoundingClientRect().bottom > film.offsetHeight / 2;
  const boundaries = [0, ...chapterPositions.slice(1).map((at,i) => (at + chapter(i)) / 2), duration];
  const pauseIcon = '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5V19M16 5V19" stroke-width="3"/></svg>';
  function updatePlayLabel(pos) {
    const label = pos >= chapter(9) - 0.02 ? 'Revoir le film' : 'Lire le film';
    if (play.title === label) return;
    play.title = label;
    play.setAttribute('aria-label', label);
  }
  function stop() {
    if (!running) return;
    running = false;
    play.innerHTML = icon('play');
    updatePlayLabel(progress);
    cancelAnimationFrame(raf);
  }
  updatePlayLabel(0);
  function tick(t) {
    if (!running) return;
    if (dialog.open || transmission.open || !inFilm()) return stop();
    const elapsed = Math.max(0, Math.min(500, t - previous));
    previous = t;
    if (hold > 0) hold -= elapsed;
    else {
      const dist = Math.abs(progress - Math.round(progress));
      const speed = progress < 1 ? 4400 : step === 8 || progress > 8.5 ? 16500 : dist < 0.24 ? 11800 : 5800;
      progress = Math.min(duration, progress + elapsed / speed);
      window.scrollTo({ top: progress * unit(), behavior: 'instant' });
      render();
    }
    if (progress >= duration) return stop();
    raf = requestAnimationFrame(tick);
  }
  function toggle() {
    if (running) return stop();
    if (progress < 0.02 || progress >= chapter(9) - 0.02) {
      check = null;
      go(0, true);
    }
    running = true;
    hold = 200;
    previous = performance.now();
    play.innerHTML = pauseIcon;
    play.setAttribute('aria-label', 'Mettre le film en pause');
    play.title = 'Mettre le film en pause';
    raf = requestAnimationFrame(tick);
  }
  function go(p, focusChapter = false) {
    stop();
    window.scrollTo({
      top: Math.max(0, Math.min(duration, p)) * unit(),
      behavior: reduced.matches || focusChapter ? 'instant' : 'smooth',
    });
    if (focusChapter) {
      render(true);
      const heading = p === 0 ? $('#intro') : p === 9 ? $('h2', outro) : $('h2', cards[p - 1]);
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  function setVisible(el, value, y = 0) {
    el.style.opacity = value;
    el.style.translate = '0 ' + y + 'px';
    el.inert = value < 0.12;
    el.style.visibility = value <= 0 ? 'hidden' : 'visible';
  }
  let last = -1;
  function render(force = false) {
    if (archive) return;
    if (!running) progress = Math.max(0, Math.min(duration, scrollY / unit()));
    const pos = progress;
    const n = chapterPositions.findIndex((at, i) => i === 9 || pos < (at + chapter(i + 1)) / 2),
      p = pos;
    if (last === pos && !force) return;
    last = pos;
    step = n;
    film.dataset.p = p;
    document.body.classList.toggle('film-in-progress', n > 0);
    if (!film.classList.contains('ready') || film.dataset.fallback) {
      const img = imageFor(n);
      if (still.getAttribute('src') !== img) still.src = img;
    }
    const min = Math.round(mixTime(pos));
    $('.clock time').textContent = num(Math.floor(min / 60)) + ':' + num(min % 60);
    $('.clock time').dateTime = $('.clock time').textContent;
    $('.clock small').textContent = beats[n][1];
    ticks.forEach((b, i) => {
      b.style.setProperty('--played', clamp((pos - boundaries[i]) / (boundaries[i + 1] - boundaries[i])));
      if (i === n) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    $('#prevShot').disabled = n === 0 && pos < 0.04;
    $('#nextShot').disabled = p >= 8.99;
    if (!running) updatePlayLabel(p);
    const intro = 1 - smooth((p - 0.12) / 0.35),
      end = smooth((p - 8.88) / 0.14);
    film.style.setProperty('--title', intro);
    film.style.setProperty('--end', end);
    setVisible($('.credits'), intro, (intro - 1) * 49);
    setVisible($('.sitePin'), intro);
    setVisible($('.follow'), intro);
    setVisible(outro, end, (1 - end) * 18);
    const transition = film.classList.contains('ready')
      ? 0
      : Math.max(0, ...[1.67, 2.53, 3.59, 5.53, 6.45, 8.71].map((c) => 1 - Math.abs(p - c) / 0.125));
    film.style.setProperty('--cut', transition * 0.72);
    film.style.setProperty(
      '--lower',
      Math.min(1, Math.max(0, 1 - Math.abs(p - Math.max(1, Math.min(6, p))) * 2)),
    );
    cards.forEach((el, i) => {
      const d = p - i - 1,
        v = 1 - smooth((Math.abs(d) - 0.235) / 0.23);
      setVisible(el, v, -d * 57);
    });
    const wallAlpha = 1 - smooth((Math.abs(p - 7) - 0.27) / 0.27);
    setVisible(wall, wallAlpha);
    const impact = smooth((p - 8.42) / 0.24);
    const total = Math.round(1400 * impact);
    $('#hours').textContent = total.toLocaleString('fr-FR') + ' h';
    setVisible($('.impact'), impact * (1 - smooth((p - 8.81) / 0.13)), 30 * (1 - impact));
    film.style.setProperty('--room', wallAlpha);
    const yearPos = pos;
    const year = Math.max(0, Math.min(4, Math.floor((yearPos - 7.695) / 0.158)));
    setVisible(memories, smooth((p - 7.48) / 0.25) * (1 - smooth((p - 8.415) / 0.1)));
    $$('.dates button').forEach((el, i) => el.setAttribute('aria-pressed', String(year === i)));
    $$('.yearsFilm article').forEach((el, i) => {
      el.inert = i !== year;
      el.classList.toggle('now', i === year);
    });
    document.dispatchEvent(new Event('filmframe'));
  }
  function mixTime(pos) {
    if (pos >= chapter(9)) return moments[9];
    const next = chapterPositions.findIndex(at => at > pos);
    const prev = next - 1;
    const fraction = (pos - chapter(prev)) / (chapter(next) - chapter(prev));
    return moments[prev] + (moments[next] - moments[prev]) * fraction;
  }
  // Un clic sélectionne un chapitre. Un glissement pilote le travelling en continu.
  let pointer = null, originX = 0, dragging = false;
  function railPosition(event) {
    const rect = rail.getBoundingClientRect();
    const x = clamp((event.clientX - rect.left) / rect.width) * ticks.length;
    const i = Math.min(ticks.length - 1, Math.floor(x));
    return { i, pos: boundaries[i] + (x - i) * (boundaries[i + 1] - boundaries[i]) };
  }
  function scrub(pos) {
    window.scrollTo({ top: pos * unit(), behavior: 'instant' });
    render();
  }
  rail.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    stop();
    pointer = event.pointerId;
    originX = event.clientX;
    dragging = false;
    rail.setPointerCapture(pointer);
    hidePreview();
  };
  rail.onpointermove = (event) => {
    if (pointer === null) {
      if (event.pointerType === 'mouse') previewChapter(railPosition(event).i);
      return;
    }
    if (pointer !== event.pointerId) return;
    if (!dragging && Math.abs(event.clientX - originX) < 3) return;
    dragging = true;
    rail.classList.add('scrubbing');
    scrub(railPosition(event).pos);
  };
  function releaseRail() {
    pointer = null;
    dragging = false;
    rail.classList.remove('scrubbing');
    hidePreview();
  }
  rail.onpointerup = (event) => {
    if (pointer !== event.pointerId) return;
    const { i, pos } = railPosition(event);
    if (dragging) scrub(pos);
    else go(chapter(i));
    releaseRail();
  };
  rail.onlostpointercapture = rail.onpointercancel = releaseRail;
  rail.onpointerleave = () => {
    if (pointer === null) hidePreview();
  };
  ticks.forEach((b, i) => {
    b.onfocus = () => { if (b.matches(':focus-visible')) previewChapter(i); };
    b.onblur = hidePreview;
    b.onclick = (event) => {
      if (event.detail === 0) {
        hidePreview();
        go(chapter(i));
      }
    };
  });
  $$('.dates button').forEach((b, i) => (b.onclick = () => go(Math.min(8.36, 7.78 + i * 0.158))));
  $('#prevShot').onclick = () => go(chapter(step - 1));
  $('#nextShot').onclick = () => go(chapter(Math.min(9, step + 1)));
  $('.follow').onclick = () => go(1);
  $('.replay').onclick = () => {
    toggle();
  };
  play.onclick = toggle;
  start.onclick = () => document.dispatchEvent(new Event(film.dataset.fallback ? 'watchvideo' : 'filmstart'));
  $('#filmVideoFallback').onclick = () => document.dispatchEvent(new Event('watchvideo'));
  new MutationObserver(() => {
    start.lastChild.textContent = film.dataset.fallback ? 'Voir la vidéo' : 'Film 3D';
  }).observe(film, { attributes: true, attributeFilter: ['data-fallback'] });
  document.addEventListener('watchvideo', stop);
  document.addEventListener('filmstart', () => {
    stop();
    progress = 0;
    toggle();
  });
  transmission.addEventListener('close', () => render(true));
  // Ignorer les petits mouvements résiduels du pavé tactile et le zoom.
  let wheelAt = 0, wheelDistance = 0;
  window.addEventListener('wheel', (event) => {
    if (!running || event.ctrlKey || !event.deltaY) return;
    if (event.timeStamp - wheelAt > 160) wheelDistance = 0;
    wheelAt = event.timeStamp;
    wheelDistance += event.deltaY * (event.deltaMode ? 40 : 1);
    if (Math.abs(wheelDistance) >= 12) stop();
  }, { passive: true });
  window.addEventListener('touchmove', stop, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || !inFilm() || e.altKey || e.ctrlKey || e.metaKey) return;
    const focused = ticks.indexOf(e.target);
    if (focused === -1 && e.target.closest('button,a,input,select,textarea,[contenteditable="true"]')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = Math.min(9, Math.max(0, (focused < 0 ? step : focused) + (e.key === 'ArrowRight' ? 1 : -1)));
      if (focused >= 0) ticks[next]?.focus({ preventScroll: true });
      go(chapter(next));
    } else if (e.key === ' ' && focused === -1) {
      e.preventDefault();
      toggle();
    } else if (['PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Escape'].includes(e.key)) {
      hidePreview();
      stop();
    }
  });
  const bookTargets = new Set([
    '#recrutement',
    '#moteur',
    '#palier',
    '#simulation',
    '#demo',
    '#projets',
    '#laboratoire',
    '#resultats',
    '#methode',
    '#profil',
    '#contact',
    '#outillage',
  ]);
  let shownHash = '';
  function route(hash, jump, returningFromCase = false) {
    if (hash.startsWith('#case-')) {
      if (archive !== null) return;
      hash = '#projets';
    }
    const target = bookTargets.has(hash) ? $(hash) : null;
    const book = Boolean(target);
    if (!jump && returningFromCase && book === archive && (!book || hash === shownHash)) return;
    if (archive === false && book) saved = progress;
    stop();
    archive = book;
    shownHash = hash;
    document.body.classList.toggle('dossier', archive);
    const home = $('#mainNav a:first-child');
    home.textContent = book && saved > 0.02 ? 'Reprendre le film' : 'Le film';
    home.href = book && saved > 0.02 ? '#resume' : '#top';
    if (!book) last = -1;
    if (archive && $('#sound').getAttribute('aria-pressed') === 'true') $('#sound').click();
    if (book) {
      target.scrollIntoView({ behavior: 'instant' });
      if (jump) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
      document.dispatchEvent(new Event('filmframe'));
    } else {
      window.scrollTo({ top: hash === '#resume' ? saved * unit() : 0, behavior: 'instant' });
      render(true);
      if (jump) {
        const focusTarget = hash === '#resume' && saved > 0.02 ? play : $('#intro');
        focusTarget.tabIndex = focusTarget === play ? 0 : -1;
        focusTarget.focus({ preventScroll: true });
      }
    }
    trackSection();
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (
      !a ||
      e.defaultPrevented ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey ||
      !(['#top', '#resume'].includes(a.hash) || (bookTargets.has(a.hash) && $(a.hash)))
    )
      return;
    e.preventDefault();
    try {
      history.pushState(null, '', a.hash);
    } catch (error) {
      // Une iframe d’aperçu peut interdire la modification de l’adresse.
      if (error.name !== 'SecurityError') throw error;
    }
    route(a.hash, true);
  });
  window.addEventListener('hashchange', (event) => {
    route(location.hash, false, new URL(event.oldURL).hash.startsWith('#case-'));
  });
  document.addEventListener('visibilitychange', () => {
    previous = performance.now();
  });
  addEventListener('scroll', () => render(), { passive: true });
  addEventListener('resize', () => render(true));
  document.body.classList.add('enhanced');
  try {
    route(location.hash, false);
    render(true);
  } catch (error) {
    document.body.classList.remove('enhanced');
    document.body.classList.add('dossier');
    throw error;
  }
})();
