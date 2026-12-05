'use strict';

(() => {
  const $ = (id) => document.getElementById(id);
  const degEl = $('deg');
  const cardEl = $('cardinal');
  const dial = $('dial');
  const statusEl = $('status');
  const startBtn = $('start');

  const CARDINALS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
                     'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];

  // ---- Graduations de la rose ----
  const ticks = $('ticks');
  const NS = 'http://www.w3.org/2000/svg';
  for (let a = 0; a < 360; a += 5) {
    const major = a % 30 === 0;
    const r1 = 146, r2 = major ? 128 : 136;
    const rad = (a - 90) * Math.PI / 180;
    const line = document.createElementNS(NS, 'line');
    line.setAttribute('x1', 150 + r1 * Math.cos(rad));
    line.setAttribute('y1', 150 + r1 * Math.sin(rad));
    line.setAttribute('x2', 150 + r2 * Math.cos(rad));
    line.setAttribute('y2', 150 + r2 * Math.sin(rad));
    line.setAttribute('class', major ? 'tick major' : 'tick');
    ticks.appendChild(line);
    if (major && a % 90 !== 0) {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', 150 + 116 * Math.cos(rad));
      t.setAttribute('y', 150 + 116 * Math.sin(rad));
      t.setAttribute('class', 'tick-label');
      t.textContent = a;
      ticks.appendChild(t);
    }
  }

  const setStatus = (msg, isError = false) => {
    statusEl.textContent = msg;
    statusEl.classList.toggle('error', isError);
  };

  // ---- Lissage (moyenne circulaire exponentielle) ----
  let sx = null, sy = null;
  const SMOOTH = 0.2;
  const smooth = (deg) => {
    const r = deg * Math.PI / 180;
    const x = Math.cos(r), y = Math.sin(r);
    if (sx === null) { sx = x; sy = y; }
    else { sx += SMOOTH * (x - sx); sy += SMOOTH * (y - sy); }
    return (Math.atan2(sy, sx) * 180 / Math.PI + 360) % 360;
  };

  // Rotation cumulée pour éviter que la rose fasse un tour complet en passant 359° -> 0°.
  let displayRot = 0;
  const render = (heading) => {
    const target = -heading;
    let delta = ((target - displayRot) % 360 + 540) % 360 - 180;
    displayRot += delta;
    dial.style.transform = `rotate(${displayRot}deg)`;
    const rounded = Math.round(heading) % 360;
    degEl.textContent = rounded;
    cardEl.textContent = CARDINALS[Math.round(heading / 22.5) % 16];
  };

  const screenAngle = () => {
    if (screen.orientation && typeof screen.orientation.angle === 'number') return screen.orientation.angle;
    if (typeof window.orientation === 'number') return window.orientation;
    return 0;
  };

  let gotReading = false;
  const onReading = (rawHeading) => {
    if (rawHeading == null || Number.isNaN(rawHeading)) return;
    const h = (rawHeading + screenAngle() + 360) % 360;
    if (!gotReading) {
      gotReading = true;
      setStatus('Tenez le téléphone à plat. Le triangle en haut indique votre direction.');
    }
    render(smooth(h));
  };

  // iOS Safari : webkitCompassHeading (degrés depuis le nord magnétique, sens horaire).
  const onIOS = (e) => {
    if (typeof e.webkitCompassHeading === 'number') onReading(e.webkitCompassHeading);
  };
  // Android / Chrome : alpha absolu (sens antihoraire) -> cap = 360 - alpha.
  const onAbsolute = (e) => {
    if (e.absolute === false || e.alpha == null) return;
    onReading(360 - e.alpha);
  };

  const listen = () => {
    if ('ondeviceorientationabsolute' in window) {
      window.addEventListener('deviceorientationabsolute', onAbsolute);
    } else {
      window.addEventListener('deviceorientation', (e) => {
        if (typeof e.webkitCompassHeading === 'number') onIOS(e);
        else onAbsolute(e);
      });
    }
    setTimeout(() => {
      if (!gotReading) {
        setStatus("Aucune donnée de boussole reçue. Cet appareil n'a peut-être pas de magnétomètre (c'est le cas de la plupart des ordinateurs).", true);
      }
    }, 3000);
  };

  const startGeo = () => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.watchPosition((p) => {
      $('position').hidden = false;
      $('lat').textContent = p.coords.latitude.toFixed(5) + '°';
      $('lon').textContent = p.coords.longitude.toFixed(5) + '°';
      $('acc').textContent = '± ' + Math.round(p.coords.accuracy) + ' m';
    }, () => { /* position facultative : on ignore le refus */ },
    { enableHighAccuracy: true, maximumAge: 10000 });
  };

  const start = async () => {
    startBtn.disabled = true;
    if (!window.isSecureContext) {
      setStatus('La boussole nécessite une connexion sécurisée (HTTPS).', true);
      startBtn.disabled = false;
      return;
    }
    if (!('DeviceOrientationEvent' in window)) {
      setStatus("Votre navigateur ne prend pas en charge les capteurs d'orientation.", true);
      return;
    }
    try {
      // iOS 13+ exige une autorisation explicite déclenchée par un geste.
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') {
          setStatus("Accès aux capteurs refusé. Autorisez « Mouvement et orientation » dans les réglages du navigateur.", true);
          startBtn.disabled = false;
          return;
        }
      }
    } catch (err) {
      setStatus("Impossible d'obtenir l'autorisation des capteurs : " + err.message, true);
      startBtn.disabled = false;
      return;
    }
    setStatus('Recherche du nord…');
    startBtn.hidden = true;
    listen();
    startGeo();
  };

  startBtn.addEventListener('click', start);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
})();
