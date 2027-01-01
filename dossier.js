// Les liens HTML pointent vers des pages lisibles même si le film ne s’initialise pas.
(() => {
  if (!document.body.classList.contains('enhanced')) return;
  for (const logo of document.querySelectorAll('a.logo')) logo.href = '#top';
  // Le lien de navigation vers le laboratoire représente aussi ses trois ateliers pleine page.
  const lab = document.querySelector('#mainNav a[href="#laboratoire"]');
  const currentLab = () => {
    if (!document.body.classList.contains('dossier') || !lab) return;
    if (['moteur', 'simulation', 'demo'].some(id => {
      const rect = document.getElementById(id).getBoundingClientRect();
      return rect.top <= innerHeight * .32 && rect.bottom > innerHeight * .32;
    })) lab.setAttribute('aria-current', 'location');
  };
  window.addEventListener('scroll', currentLab, {passive: true});
  window.addEventListener('resize', currentLab);
  currentLab();
})();


// La lecture vidéo fonctionne indépendamment du défilement et de WebGL.
(() => {
  const welcome = document.querySelector('#filmWelcome');
  const cinema = document.querySelector('#cinema');
  const video = cinema.querySelector('video');
  const timer = cinema.querySelector('#videoTime');
  const status = cinema.querySelector('#videoStatus');
  const showStatus = message => {
    status.hidden = !message;
    status.textContent = message;
  };
  video.addEventListener('playing', () => showStatus(''));
  video.addEventListener('error', () => showStatus('Vidéo indisponible. Le parcours 3D reste accessible ci-dessous.'));
  const stamp = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  video.addEventListener('timeupdate', () => {
    if (Number.isFinite(video.duration)) timer.textContent = stamp(video.currentTime) + ' / ' + stamp(video.duration);
  });
  const interactive = () => {
    welcome.close();
    cinema.close();
    document.dispatchEvent(new Event('filmstart'));
  };
  cinema.addEventListener('close', () => video.pause());
  cinema.querySelector('button').onclick = () => cinema.close();
  cinema.querySelector('a').onclick = () => cinema.close();
  cinema.querySelector('#switch3d').onclick = interactive;
  let localMovie;
  document.addEventListener('watchvideo', async () => {
    welcome.close();
    cinema.showModal();
    showStatus('');
    video.focus({ preventScroll: true });
    // Un serveur statique ou le cache hors ligne peut ignorer les requêtes Range.
    // Le navigateur sait se déplacer librement dans le fichier complet.
    if (/^https?:/.test(video.src)) {
      timer.textContent = 'Chargement…';
      try {
        localMovie ??= fetch(video.src).then(async response => {
          if (!response.ok) throw new Error('Film indisponible');
          return URL.createObjectURL(await response.blob());
        });
        video.src = await localMovie;
      } catch {
        localMovie = null;
        timer.textContent = '';
      }
      if (!cinema.open) return;
    }
    video.currentTime = 0;
    video.play().catch(error => {
      if (!cinema.open || error.name === 'AbortError') return;
      timer.textContent = '';
      showStatus(error.name === 'NotAllowedError' ? 'Appuyez sur Lecture pour démarrer.' :
        'Vidéo indisponible. Le parcours 3D reste accessible ci-dessous.');
    });
  });
  welcome.querySelector('#watchNow').onclick = () => document.dispatchEvent(new Event('watchvideo'));
  welcome.querySelector('#interactiveDay').onclick = interactive;
  if ((!location.hash || location.hash === '#top') && document.body.classList.contains('enhanced')) {
    welcome.querySelector('img').src = document.querySelector('#filmFallback').content.querySelector('[data-id="3"]').src;
    welcome.querySelector('.welcomeClose').onclick = () => welcome.close();
    welcome.querySelector('a').addEventListener('click', () => welcome.close());
    welcome.addEventListener('keydown', event => event.stopPropagation());
    window.addEventListener('hashchange', () => welcome.close(), { once: true });
    welcome.showModal();
  }
})();

// La scène 3D est téléchargée seulement quand le visiteur atteint le moteur.
(() => {
  let motorLoaded = false;
  const loadMotor = () => {
    if (motorLoaded || document.querySelector('script[data-motor-bundle],script[data-inline-3d]')) return;
    motorLoaded = true;
    const script = document.createElement('script');
    script.src = 'assets/moteur.min.js';
    script.defer = true;
    script.dataset.motorBundle = 'true';
    script.onerror = () => { script.remove(); motorLoaded = false; film.dataset.fallback = 'true'; console.warn('Moteur 3D indisponible'); };
    document.head.append(script);
  };
  const viewer = document.querySelector('.viewer');
  if (viewer && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { io.disconnect(); loadMotor(); }
    }, { rootMargin: '220px 0px' });
    io.observe(viewer);
  }
  const film = document.querySelector('.film');
  document.querySelector('#filmWelcome').addEventListener('close', () => {
    if (!document.body.classList.contains('dossier')) loadMotor();
  });
  document.querySelector('#palier details')?.addEventListener('toggle', event => {
    if (event.target.open) loadMotor();
  });
  document.addEventListener('filmframe', () => {
    if (film?.getBoundingClientRect().bottom > 0 && Number(film.dataset.p) > 0.05) loadMotor();
  });
  const pack = document.querySelector('#offlinePack');
  const status = document.querySelector('#offlineStatus');
  if (pack && 'serviceWorker' in navigator && document.querySelector('link[rel="manifest"]')) {
    pack.hidden = false;
    pack.addEventListener('click', async () => {
      pack.disabled = true;
      if (status) status.textContent = 'Préparation du dossier hors ligne…';
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if (!registration?.active) throw new Error('Cache indisponible');
        const channel = new MessageChannel();
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            channel.port1.close();
            reject(new Error('Téléchargement interrompu'));
          }, 30000);
          channel.port1.onmessage = event => {
            clearTimeout(timeout);
            channel.port1.close();
            if (event.data?.ok) resolve();
            else reject(new Error('Échec du téléchargement'));
          };
          registration.active.postMessage({ type: 'cache-all' }, [channel.port2]);
        });
        if (status) status.textContent = 'Dossier et modèles disponibles hors ligne.';
        pack.hidden = true;
      } catch { pack.disabled = false; if (status) status.textContent = 'Téléchargement impossible pour le moment.'; }
    });
  }
})();
