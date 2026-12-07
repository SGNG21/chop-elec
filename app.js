/* Chop'Elec : maquette interactive. Aucune donnée n'est envoyée : tout est simulé côté navigateur. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  let ticking = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------------- données ---------------- */
  const ICONS = {
    cable: '<path d="M3 7h7a4 4 0 0 1 4 4v2a4 4 0 0 0 4 4h3"/><path d="M3 4.5v5M21 14.5v5"/>',
    panel: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M4 9h16M4 15h16M7 6v1M9.5 6v1M12 6v1M7 12v1M9.5 12v1M12 12v1M15 12v1"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/>',
    plug: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="5"/><path d="M10 12h.01M14 12h.01" stroke-width="2.2"/>',
    spark: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.2 3.2M15.8 15.8 19 19M5 19l3.2-3.2M15.8 8.2 19 5"/>',
    wrench: '<path d="M14.5 6.5a4 4 0 0 0 5.2 4.9L21 13l-3 3-1.6-1.3a4 4 0 0 0-4.9-5.2L5 17l2 2 7.5-7.5M14.5 6.5 17 4l3 3-2.5 2.5"/>',
    intercom: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><rect x="9" y="6" width="6" height="5" rx="1"/><path d="M9.5 14.5h5M9.5 17h5"/>',
    fan: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.5"/><path d="M12 10.5C12 7 13.5 5 16 5.5M13.5 12.5c3 1.8 3.8 4.3 2 6M10.5 12.8c-3 1.7-5.6 1-6-1.5"/>',
    gate: '<path d="M3 21V5M21 21V5M3 8h18M3 18h18M7 8v10M11 8v10M15 8v10M19 8v10"/>',
    camera: '<path d="M3 8h12l3 3v3l-3 3H3z"/><path d="M18 11l3-2v8"/><circle cx="9" cy="12.5" r="2"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><path d="M12 19.5h.01" stroke-width="2.4"/>',
    arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    alert: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4.5M12 17.5h.01"/>',
    flame: '<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-4.6 4.7-6.6 4.2-11.4 3 1.6 5 4.4 4.8 7.6 1-.6 1.6-1.6 1.8-2.9 1.7 1.6 3.2 4 3.2 6.7 0 3.8-3.1 6.6-7 6.6Z"/>',
    power: '<path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m4.5 12.5 4.5 4.5L19.5 6.5"/>',
    phone: '<path d="M5 3h3.5l1.5 4.5-2 1.5a11 11 0 0 0 7 7l1.5-2L21 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
  };
  const ico = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

  const services = [
    ['Installation électrique', 'Neuf, extension, dépendance ou local professionnel.', 'cable', 'derivation-pierre-1280'],
    ['Tableau électrique', 'Remplacement, ajout de circuits, protections différentielles.', 'panel', 'tableau-neuf-960'],
    ['Rénovation électrique', 'Remise à niveau d\'une installation ancienne, y compris après sinistre.', 'layers', 'incendie-1-apres'],
    ['Éclairage', 'Réglettes LED, projecteurs de cour, éclairage intérieur.', 'bulb', 'poutres-led-1080'],
    ['Prises & interrupteurs', 'Ajout, déplacement, prises extérieures étanches, plaque de cuisson.', 'plug', 'prise-pierre-1080'],
    ['Dépannage électrique', 'Panne, disjoncteur qui saute, prise qui chauffe.', 'wrench', 'prise-angle-800'],
    ['Interphonie & vidéophonie', 'Interphones et visiophones, reprise de liaisons.', 'intercom', 'incendie-2-apres'],
    ['Ventilation', 'Raccordement et remplacement de ventilation mécanique.', 'fan', 'gaine-technique-382'],
    ['Motorisation de portail', 'Alimentation, motorisation et commandes.', 'gate', 'grange-nuit-1280'],
    ['Vidéosurveillance', 'Caméras, alimentation et cheminements soignés.', 'camera', 'cour-nuit-1280'],
    ['Équipements connectés', 'Commandes à distance et scénarios d\'éclairage.', 'wifi', 'salon-led-800', true],
  ];

  const zonesDef = [
    ['Aillant-sur-Tholon', 1, 40], ['Joigny', 13, 19], ['Auxerre', 19, 115], ['Toucy', 16, 194],
    ['Charny Orée de Puisaye', 20, 276], ['Appoigny', 11, 96], ['Villeneuve-sur-Yonne', 24, 352],
  ];

  const faqs = [
    ['Où intervient Chop\'Elec ?', 'Chop\'Elec est installé à Montholon (Aillant-sur-Tholon), dans l\'Yonne. La zone d\'intervention couvre les communes alentour, jusqu\'à Auxerre, Joigny et Toucy. Pour une commune plus éloignée, demandez simplement.'],
    ['Comment obtenir un devis ?', 'Utilisez l\'assistant de devis : quelques questions sur votre besoin, la possibilité d\'ajouter des photos du chantier, puis vos coordonnées. Vous pouvez aussi appeler directement le 06 13 47 62 76.'],
    ['Puis-je envoyer des photos de mon installation ?', 'Oui, jusqu\'à 6 photos dans l\'assistant de devis. Une photo du tableau électrique et de la zone concernée aide beaucoup à préparer la visite.'],
    ['Intervenez-vous en urgence ?', 'Pour une panne, utilisez le parcours panne ou appelez directement. La fiche Google indique une disponibilité 24h/24 : elle doit être confirmée avec l\'artisan avant d\'être affichée comme un engagement.'],
    ['Travaillez-vous pour les professionnels et les agriculteurs ?', 'Oui : locaux professionnels, façades, bâtiments agricoles et granges figurent parmi les réalisations présentées.'],
    ['Qui réalise les travaux ?', 'Alban, l\'électricien fondateur de Chop\'Elec, entreprise créée en 2025. Les avis clients citent régulièrement son écoute et la propreté de son travail.'],
  ];

  /* ---------------- routeur de la maquette ---------------- */
  const views = $$('main.view');
  const header = $('.hd');
  let current = 'accueil';
  function show(name) {
    current = name;
    views.forEach(v => { v.hidden = v.dataset.view !== name; });
    $$('.mq a').forEach(a => a.removeAttribute('aria-current'));
    const l = $(`.mq a[data-route="${name}"]`); if (l) l.setAttribute('aria-current', 'page');
    layout(); onScroll();
  }
  function route(first) {
    const h = decodeURIComponent(location.hash.slice(1));
    closeMenu();
    if (['prestation', 'devis', 'panne'].includes(h)) {
      show(h); window.scrollTo({ top: 0, behavior: 'instant' }); return;
    }
    const wasOther = current !== 'accueil';
    if (wasOther) show('accueil');
    const t = h && h !== 'accueil' ? document.getElementById(h) : null;
    if (t && $('[data-view="accueil"]').contains(t)) t.scrollIntoView({ behavior: wasOther || first ? 'instant' : 'smooth' });
    else if (wasOther || h === 'accueil') window.scrollTo({ top: 0, behavior: 'instant' });
  }
  addEventListener('hashchange', () => route(false));

  /* ---------------- menu mobile & modale ---------------- */
  const burger = $('.burger'), menu = $('#menu');
  function closeMenu() { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Ouvrir le menu'); document.body.style.overflow = ''; }
  burger.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open; burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    document.body.style.overflow = open ? 'hidden' : '';
    onScroll();
  });

  const cb = $('#cb'); let cbOpener = null;
  function openCb(e) { cbOpener = e && e.currentTarget; cb.hidden = false; $('.cb__ok').hidden = true; $('#cbForm').hidden = false; $('#cbErr').textContent = ''; document.body.style.overflow = 'hidden'; $('#cbForm input').focus(); }
  function closeCb() { cb.hidden = true; document.body.style.overflow = ''; if (cbOpener) cbOpener.focus(); }
  $$('[data-open-callback]').forEach(b => b.addEventListener('click', openCb));
  $$('[data-close]', cb).forEach(b => b.addEventListener('click', closeCb));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!cb.hidden) closeCb(); else if (!menu.hidden) closeMenu(); }
    if (e.key === 'Tab' && !cb.hidden) {
      const f = $$('button:not([hidden]),input,a[href]', cb).filter(x => x.offsetParent !== null);
      if (!f.length) return; const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  $('#cbForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.currentTarget, nom = f.nom.value.trim(), tel = f.tel.value.replace(/\D/g, '');
    if (!nom || tel.length < 10) { $('#cbErr').textContent = 'Indiquez votre nom et un numéro de téléphone valide (10 chiffres).'; return; }
    f.hidden = true; $('.cb__ok').hidden = false; $('.cb__ok .btn').focus();
  });

  /* ---------------- calques « cover » alignés sur l'image ---------------- */
  function layout() {
    $$('[data-cover]').forEach(el => {
      const p = el.parentElement, W = p.clientWidth, H = p.clientHeight; if (!W || !H) return;
      const a = parseFloat(el.dataset.aspect), px = parseFloat(el.dataset.posX), py = parseFloat(el.dataset.posY);
      let w, h; if (W / H > a) { w = W; h = W / a; } else { h = H; w = H * a; }
      Object.assign(el.style, { width: w + 'px', height: h + 'px', left: (W - w) * px + 'px', top: (H - h) * py + 'px' });
    });
    $$('.hero__wires path').forEach(p => { p.style.setProperty('--len', p.getTotalLength()); });
    resize3d();
  }
  addEventListener('resize', layout);

  /* ---------------- scènes pilotées par le défilement ---------------- */
  const sceneP = el => { const r = el.getBoundingClientRect(), t = el.offsetHeight - innerHeight; return t <= 0 ? 1 : clamp(-r.top / t); };
  const hero = $('#hero'), heroLit = $('.hero__lit'), heroMeter = $('.hero__meter b');
  const wires = $$('.hw'); const spark = $('.hero__spark'); const hss = $$('.hs');
  let intro = reduced ? 1 : 0;
  if (!reduced) { const t0 = performance.now(); (function f(t) { intro = smooth(0, 1, (t - t0) / 2400) * 0.3; onScroll(); if (intro < 0.2999) requestAnimationFrame(f); })(t0); }

  function updHero() {
    const p = reduced ? 1 : sceneP(hero);
    const lightP = reduced ? 1 : Math.max(intro, smooth(0.18, 0.78, p));
    heroLit.style.setProperty('--m', lerp(-30, 112, lightP) + '%');
    const wp = reduced ? 1 : smooth(0, 0.5, p);
    wires.forEach(w => { const L = parseFloat(w.style.getPropertyValue('--len')) || 2000; w.style.strokeDasharray = L; w.style.strokeDashoffset = L * (1 - wp); });
    if (wires[0] && !reduced) {
      const L = parseFloat(wires[0].style.getPropertyValue('--len')) || 2000;
      const pt = wires[0].getPointAtLength(L * wp); spark.setAttribute('cx', pt.x); spark.setAttribute('cy', pt.y);
      spark.style.opacity = wp > 0.01 && wp < 0.99 ? 1 : 0;
    }
    hss.forEach(h => h.classList.toggle('on', p >= parseFloat(h.dataset.at)));
    heroMeter.style.setProperty('--p', p.toFixed(3));
  }

  const d2l = $('#lumiere'), d2lLit = $('.d2l__lit'), d2lH = $('.d2l__h'), d2lSteps = $$('.d2l__steps li');
  const words = d2lH.textContent.trim().split(/\s+/); d2lH.innerHTML = words.map(w => `<span>${w}</span>`).join(' ');
  const wspans = $$('span', d2lH);
  function updD2l() {
    const p = reduced ? 1 : sceneP(d2l);
    const spots = smooth(0.04, 0.4, p), strip = smooth(0.3, 0.7, p), tv = smooth(0.5, 0.88, p), amb = smooth(0.55, 1, p);
    d2lLit.style.setProperty('--s', (spots * 13).toFixed(2) + '%');
    d2lLit.style.setProperty('--l', (strip * 70 - 2).toFixed(1) + '%');
    d2lLit.style.setProperty('--t', (tv * 70 - 2).toFixed(1) + '%');
    d2lLit.style.setProperty('--a', (amb * 0.85).toFixed(3));
    wspans.forEach((s, i) => s.classList.toggle('on', p >= 0.1 + (i / wspans.length) * 0.7));
    d2lSteps.forEach((s, i) => s.classList.toggle('on', p >= 0.12 + i * 0.28));
  }

  /* en-tête et barre mobile */
  const mbar = $('.mbar');
  function updChrome() {
    let solid = true;
    if (current === 'accueil') solid = scrollY > hero.offsetHeight - innerHeight * 0.6;
    else if (current === 'prestation' || current === 'panne') solid = scrollY > 40;
    header.classList.toggle('is-solid', solid || !menu.hidden);
    mbar.classList.toggle('on', current !== 'devis' && current !== 'panne' && scrollY > innerHeight * 0.5);
  }

  /* ---------------- ticking scroll ---------------- */
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (current === 'accueil') { updHero(); updD2l(); updPanel(); }
      updChrome();
    });
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- reveal / draw ---------------- */
  $$('.draw').forEach(g => $$('path,rect', g).forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 40)));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal,.draw').forEach(el => reduced ? el.classList.add('in') : io.observe(el));
  const stepsOl = $('.steps'), stepsWire = $('.steps__wire'); if (stepsOl && stepsWire) stepsOl.prepend(stepsWire);

  /* ---------------- maison électrique ---------------- */
  const Z = {
    installation: ['Installation', 'Un réseau pensé pièce par pièce.', 'Neuf, extension, dépendance ou local professionnel : le câblage complet, depuis le tableau jusqu\'au dernier point d\'usage.', ['Étude des usages et des circuits', 'Cheminements apparents propres sur pierre, bois ou bardage', 'Mise en service et repérage']],
    tableau: ['Tableau électrique', 'Le cœur de l\'installation.', 'Remplacement d\'un tableau ancien, ajout de circuits, protections différentielles : un tableau lisible et prêt à évoluer.', ['Diagnostic de l\'existant', 'Disjoncteurs repérés un par un', 'Capot et finitions soignés']],
    renovation: ['Rénovation', 'Remettre une installation à niveau.', 'Maison ancienne, achat récent ou sinistre : la rénovation s\'adapte à votre budget, pièce par pièce si besoin.', ['État des lieux de l\'existant', 'Rénovation par étapes possible', 'Reprise après incendie (voir l\'avant/après)']],
    eclairage: ['Éclairage', 'La bonne lumière au bon endroit.', 'Réglettes LED sous charpente, projecteurs de cour, éclairage de pièces de vie : installé, raccordé et commandé proprement.', ['Plan d\'éclairage par zone', 'LED basse consommation', 'Interrupteurs, va-et-vient, détecteurs']],
    prises: ['Prises & interrupteurs', 'Une prise là où vous en avez besoin.', 'Ajout, déplacement et remplacement, prises extérieures étanches et raccordement de plaque de cuisson.', ['Prises extérieures étanches', 'Moulures et goulottes soignées', 'Circuits spécialisés cuisine']],
    connectes: ['Équipements connectés', 'Piloter sans complexifier.', 'Commandes à distance, programmation, scénarios d\'éclairage : raccordés à une installation saine.', ['Étude des usages à piloter', 'Commandes physiques conservées', 'Intégration au tableau']],
    ventilation: ['Ventilation', 'Un logement qui respire.', 'Installation, remplacement et alimentation électrique des systèmes de ventilation mécanique.', ['Circuit dédié et protégé', 'Remplacement de caisson', 'Contrôle à la mise en service']],
    exterieur: ['Extérieur & accès', 'Portail, interphone, caméras.', 'Alimentation et motorisation de portails, interphones et visiophones, vidéosurveillance et leurs cheminements extérieurs.', ['Câblage protégé en extérieur', 'Fixations adaptées à la pierre', 'Éclairage d\'accès en complément']],
  };
  const order = Object.keys(Z);
  const hxZ = $$('[data-z]', $('.hx')), hxRuns = $$('[data-run]'), hxPts = $$('.pt'), hxRooms = $$('.room');
  hxRuns.forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2));
  const chips = $('.hp__chips');
  chips.innerHTML = order.map(k => `<button type="button" class="hp__chip" role="tab" aria-selected="false" data-k="${k}">${Z[k][0]}</button>`).join('');
  function pick(k) {
    const [t, sub, d, l] = Z[k];
    hxZ.forEach(e => e.classList.toggle('on', e.dataset.z === k || (k === 'installation' && e.classList.contains('room'))));
    hxRooms.forEach(e => e.classList.toggle('on', k === 'installation' ? !e.classList.contains('room--out') : e.dataset.z === k));
    hxRuns.forEach(r => r.classList.toggle('on', r.dataset.run === k || r.dataset.run === 'tableau'));
    hxPts.forEach(p => p.classList.toggle('on', p.dataset.z === k));
    $$('.obj--panel').forEach(e => e.classList.add('on'));
    $$('.hp__chip').forEach(c => c.setAttribute('aria-selected', String(c.dataset.k === k)));
    const card = $('.hp__card');
    $('.hp__n', card).textContent = `Zone ${String(order.indexOf(k) + 1).padStart(2, '0')} / ${String(order.length).padStart(2, '0')}`;
    $('.hp__t', card).innerHTML = (k === 'connectes' ? '<span class="tag-confirm">Sous réserve de confirmation</span><br>' : '') + t;
    $('.hp__d', card).textContent = d;
    $('.hp__l', card).innerHTML = l.map(x => `<li>${x}</li>`).join('');
  }
  chips.addEventListener('click', e => { const b = e.target.closest('.hp__chip'); if (b) pick(b.dataset.k); });
  hxPts.forEach(p => {
    p.addEventListener('click', () => pick(p.dataset.z));
    p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(p.dataset.z); });
    p.addEventListener('focus', () => pick(p.dataset.z));
  });
  pick('tableau');

  /* ---------------- prestations ---------------- */
  const list = $('#svcList'), float = $('.svc__float'), floatImg = $('img', float);
  list.innerHTML = services.map((s, i) => `<li class="svc__row"><a href="#prestation" data-img="img/${s[3]}.webp"><span class="svc__ic">${ico(s[2])}</span><span class="svc__t">${s[0]}${s[4] ? '<small>Sous réserve</small>' : ''}</span><span class="svc__d">${s[1]}</span><span class="svc__go">${ico('arrow')}</span></a></li>`).join('');
  if (fine) {
    list.addEventListener('pointermove', e => { float.style.left = e.clientX + 40 + 'px'; float.style.top = e.clientY + 'px'; });
    $$('.svc__row a').forEach(a => {
      a.addEventListener('pointerenter', () => { floatImg.src = a.dataset.img; float.classList.add('on'); });
      a.addEventListener('pointerleave', () => float.classList.remove('on'));
    });
  }

  /* ---------------- avant / après ---------------- */
  const baFig = $('.ba__fig'), range = $('.ba__range');
  range.addEventListener('input', () => baFig.style.setProperty('--v', range.value + '%'));
  $$('.seg__b').forEach(b => b.addEventListener('click', () => {
    $$('.seg__b').forEach(x => x.classList.toggle('is-on', x === b));
    const n = b.dataset.ba;
    $('.ba__after').src = `img/incendie-${n}-apres.webp`; $('.ba__before').src = `img/incendie-${n}-avant.webp`;
    $('.ba__after').alt = n === '1' ? 'Après : boîte de dérivation neuve et conduits blancs' : 'Après : conduits neufs reprenant les liaisons, dont l\'interphone';
    $('.ba__before').alt = n === '1' ? 'Avant : câbles brûlés sur mur noirci' : 'Avant : liaisons d\'interphone et câbles brûlés';
    range.value = 50; baFig.style.setProperty('--v', '50%');
  }));

  /* ---------------- zones ---------------- */
  (function zones() {
    const svg = $('#zoneMap'), cx = 300, cy = 300, k = 9; let h = '';
    [10, 20, 30].forEach(r => { h += `<circle class="zm-ring" cx="${cx}" cy="${cy}" r="${r * k}"/><text class="zm-km" x="${cx + r * k * 0.71 + 6}" y="${cy - r * k * 0.71 - 4}">${r} km</text>`; });
    zonesDef.filter(z => z[1] > 2).forEach(([n, km, a]) => {
      const r = km * k, x = cx + r * Math.sin(a * Math.PI / 180), y = cy - r * Math.cos(a * Math.PI / 180);
      const left = x > cx + 4 ? 1 : 0, anchor = Math.abs(x - cx) < 40 ? 'middle' : left ? 'start' : 'end';
      h += `<line class="zm-line" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/><circle class="zm-dot" cx="${x}" cy="${y}" r="4.5"/><text class="zm-lbl" x="${x + (anchor === 'start' ? 10 : anchor === 'end' ? -10 : 0)}" y="${y + (anchor === 'middle' ? (y < cy ? -12 : 20) : 4)}" text-anchor="${anchor}">${n}</text>`;
    });
    h += `<circle cx="${cx}" cy="${cy}" r="16" fill="rgba(255,92,0,.2)"/><circle class="zm-home" cx="${cx}" cy="${cy}" r="8"/><text class="zm-lbl" x="${cx + 16}" y="${cy + 30}" style="fill:#fff;font-weight:700">Montholon · Aillant-sur-Tholon</text>`;
    svg.innerHTML = h;
    $('#zoneList').innerHTML = [['Montholon', 0], ...zonesDef.map(z => [z[0], z[1]])].map(([n, km]) => `<li>${n}<span>${km ? '≈ ' + km + ' km' : 'siège'}</span></li>`).join('');
  })();

  /* ---------------- FAQ ---------------- */
  $('#faqList').innerHTML = faqs.map(([q, a]) => `<details class="qa"><summary>${q}<span class="qa__ic" aria-hidden="true"></span></summary><p>${a}</p></details>`).join('');

  /* ---------------- assistant de devis ---------------- */
  const needs = [['Installation électrique', 'Neuf, extension, dépendance', 'cable'], ['Tableau électrique', 'Remplacement, nouveaux circuits', 'panel'], ['Rénovation', 'Mise à niveau, après sinistre', 'layers'], ['Éclairage', 'Intérieur, extérieur, LED', 'bulb'], ['Prises & interrupteurs', 'Ajout, déplacement, cuisine', 'plug'], ['Autre besoin', 'Interphone, portail, ventilation…', 'spark']];
  $('#optNeed').innerHTML = needs.map(n => `<label class="opt"><input type="radio" name="besoin" value="${n[0]}"><span>${ico(n[2])}${n[0]}<em>${n[1]}</em></span></label>`).join('');
  $('#optNeed').insertAdjacentHTML('afterend', '<p class="note">Une panne en cours ? <a href="#panne">Utilisez le parcours panne</a>.</p>');
  $('#communes').innerHTML = ['Montholon', 'Aillant-sur-Tholon', 'Joigny', 'Auxerre', 'Toucy', 'Charny Orée de Puisaye', 'Appoigny', 'Villeneuve-sur-Yonne'].map(c => `<option value="${c}">`).join('');
  const form = $('#wiz'), sts = $$('.wst', form), prev = $('#wizPrev'), next = $('#wizNext'), err = $('#wizErr'), bar = $('.wiz__bar i');
  let step = 1; const photos = [];
  const val = n => { const e = form.elements[n]; if (!e) return ''; if (e.length && e[0] && e[0].type === 'radio') { const c = [...e].find(x => x.checked); return c ? c.value : ''; } return (e.value || '').trim(); };
  function summary() {
    const rows = [['Besoin', val('besoin')], ['Lieu', val('bien')], ['Installation', val('age')], ['Délai', val('delai')], ['Commune', val('commune')], ['Photos', photos.length ? photos.length + ' ajoutée' + (photos.length > 1 ? 's' : '') : ''], ['Contact', val('nom')]];
    $('#sum').innerHTML = rows.map(([a, b]) => `<div><dt>${a}</dt><dd class="${b ? '' : 'empty'}">${b ? b.replace(/</g, '&lt;') : '—'}</dd></div>`).join('');
  }
  function go(n) {
    step = n; sts.forEach(s => s.classList.toggle('is-on', +s.dataset.st === n));
    bar.style.setProperty('--s', Math.min(n, 5)); err.textContent = '';
    prev.hidden = n === 1 || n === 6; next.hidden = n === 6;
    next.textContent = n === 5 ? 'Envoyer ma demande (simulé)' : 'Continuer';
    const lg = $('.wst.is-on legend, .wst.is-on h2'); if (lg) { lg.setAttribute('tabindex', '-1'); lg.focus({ preventScroll: true }); }
    const wm = $('.wiz__main'); if (wm.getBoundingClientRect().top < 60) wm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function validate() {
    if (step === 1 && !val('besoin')) return 'Choisissez le type de besoin pour continuer.';
    if (step === 2 && !val('bien')) return 'Indiquez où se situent les travaux.';
    if (step === 5) {
      if (!val('nom')) return 'Indiquez votre nom.';
      if (val('tel').replace(/\D/g, '').length < 10) return 'Indiquez un numéro de téléphone valide (10 chiffres).';
      if (!form.elements.rgpd.checked) return 'Merci de cocher la case de consentement.';
    }
    return '';
  }
  next.addEventListener('click', () => {
    const m = validate(); if (m) { err.textContent = m; return; }
    if (step === 5) {
      const payload = { source: 'chopelec (maquette)', creeLe: new Date().toISOString(), demande: { besoin: val('besoin'), lieu: val('bien'), ageInstallation: val('age') || null, delai: val('delai') || null, commune: val('commune') || null, message: val('message') || null }, contact: { nom: val('nom'), telephone: val('tel'), email: val('email') || null }, photos: photos.map(p => p.name), consentement: true, acheminement: { crm: 'Sovario CRM', rappel: 'Sovario Smart Call', statut: 'simulé : rien n\'est envoyé' } };
      $('#payload').textContent = JSON.stringify(payload, null, 2);
      go(6);
    } else go(step + 1);
  });
  prev.addEventListener('click', () => go(Math.max(1, step - 1)));
  form.addEventListener('input', summary); form.addEventListener('change', summary);
  form.addEventListener('submit', e => e.preventDefault());
  $('#wizReset').addEventListener('click', () => { form.reset(); photos.length = 0; renderThumbs(); summary(); go(1); });
  const files = $('#files'), thumbs = $('#thumbs');
  function renderThumbs() {
    thumbs.innerHTML = '';
    photos.forEach((p, i) => {
      const li = document.createElement('li'), im = document.createElement('img'), b = document.createElement('button');
      im.src = p.url; im.alt = 'Photo ajoutée : ' + p.name; b.type = 'button'; b.setAttribute('aria-label', 'Retirer la photo ' + p.name); b.innerHTML = ico('close');
      b.addEventListener('click', () => { URL.revokeObjectURL(p.url); photos.splice(i, 1); renderThumbs(); summary(); });
      li.append(im, b); thumbs.append(li);
    });
  }
  function addFiles(list) {
    [...list].filter(f => f.type.startsWith('image/')).slice(0, 6 - photos.length).forEach(f => photos.push({ name: f.name, url: URL.createObjectURL(f) }));
    renderThumbs(); summary(); files.value = '';
  }
  files.addEventListener('change', () => addFiles(files.files));
  const drop = $('.drop');
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));
  summary(); go(1);

  /* ---------------- parcours panne ---------------- */
  const FIRE = { lvl: 'hi', lbl: 'Danger immédiat', t: 'Mettez-vous en sécurité d\'abord.', steps: ['Éloignez-vous de la zone, sans rien toucher.', 'Appelez les secours : 18 (pompiers) ou 112.', 'Ne tentez pas d\'éteindre un feu électrique avec de l\'eau.', 'Une fois la situation sécurisée, contactez Chop\'Elec pour la remise en état.'], emergency: true };
  const T = {
    start: { s: 'Question 1', q: 'Que se passe-t-il ?', o: [['flame', 'Fumée, odeur de brûlé ou étincelles', 'fire'], ['power', 'Plus de courant du tout', 'all'], ['layers', 'Une partie de la maison est coupée', 'part'], ['alert', 'Un disjoncteur ou différentiel saute', 'trip'], ['plug', 'Une prise ou un interrupteur chauffe ou est abîmé', 'hot'], ['spark', 'Autre chose', 'other']] },
    fire: FIRE,
    all: { s: 'Question 2', q: 'Vos voisins ont-ils du courant ?', o: [['close', 'Non, tout le quartier est coupé', 'grid'], ['check', 'Oui, je suis le seul concerné', 'main']] },
    grid: { lvl: 'lo', lbl: 'Probablement le réseau', t: 'La panne vient sans doute du réseau.', steps: ['Débranchez les appareils sensibles pendant la coupure.', 'Signalez la panne à Enedis (numéro de dépannage sur enedis.fr).', 'Au retour du courant, rebranchez les appareils un par un.', 'Si votre tableau a aussi disjoncté, revenez ici.'] },
    main: { s: 'Question 3', q: 'Le disjoncteur de branchement (ou le différentiel) est-il abaissé ?', o: [['check', 'Oui, il est tombé', 'reset'], ['close', 'Non, ou je ne sais pas', 'call']] },
    reset: { lvl: 'mid', lbl: 'À surveiller', t: 'Réarmez une seule fois.', steps: ['Débranchez les appareils des prises concernées.', 'Remontez le différentiel, puis les disjoncteurs un par un.', 'S\'il retombe aussitôt, ne forcez pas : un défaut est présent.', 'Appelez Alban en décrivant ce que vous avez observé.'] },
    part: { lvl: 'mid', lbl: 'Circuit isolé', t: 'Un circuit est probablement tombé.', steps: ['Repérez au tableau le disjoncteur abaissé.', 'Débranchez les appareils de ce circuit.', 'Remontez le disjoncteur : s\'il tient, rebranchez les appareils un par un.', 'S\'il retombe tout de suite, laissez-le abaissé et appelez Alban.'] },
    trip: { s: 'Question 2', q: 'Cela arrive-t-il quand vous branchez un appareil précis ?', o: [['check', 'Oui, toujours le même', 'appl'], ['close', 'Non, ou je ne sais pas', 'call']] },
    appl: { lvl: 'lo', lbl: 'Probablement l\'appareil', t: 'L\'appareil est sans doute défectueux.', steps: ['Débranchez-le et ne le réutilisez pas.', 'Remontez le disjoncteur : s\'il tient, le circuit est sain.', 'Si ça saute encore sans l\'appareil, appelez Alban.'] },
    hot: { lvl: 'hi', lbl: 'À traiter vite', t: 'Cessez d\'utiliser cette prise.', steps: ['Débranchez ce qui est branché, sans forcer.', 'Coupez le disjoncteur du circuit si vous pouvez le faire sans risque.', 'Ne touchez pas à une prise noircie ou fondue.', 'Appelez Alban : une connexion qui chauffe doit être reprise.'] },
    call: { lvl: 'mid', lbl: 'Diagnostic nécessaire', t: 'Un défaut doit être recherché.', steps: ['Ne multipliez pas les essais de réarmement.', 'Laissez le circuit concerné coupé.', 'Appelez Alban en décrivant ce que vous avez observé.'] },
    other: { lvl: 'mid', lbl: 'À préciser', t: 'Décrivez-nous la situation.', steps: ['Appelez directement pour être orienté.', 'Ou laissez vos coordonnées pour être rappelé.'] },
  };
  const pn = $('#pnCard'); let hist = [];
  function renderPn(k) {
    const n = T[k]; let h = '';
    if (n.o) {
      h = `<p class="pn__step">${n.s}</p><h2 class="pn__q">${n.q}</h2><div class="pn__opts">${n.o.map(o => `<button type="button" class="pn__o" data-k="${o[2]}">${ico(o[0])}<span>${o[1]}</span>${ico('chevron', 'i ch')}</button>`).join('')}</div>`;
    } else {
      const lv = { hi: 'pn__lvl--hi', mid: 'pn__lvl--mid', lo: 'pn__lvl--lo' }[n.lvl];
      h = `<span class="pn__lvl ${lv}">${n.lbl}</span><div class="pn__res"><h3>${n.t}</h3><ol>${n.steps.map(s => `<li>${s}</li>`).join('')}</ol></div><div class="pn__acts">${n.emergency ? '<a class="btn btn--orange" href="tel:18">Appeler le 18</a><a class="btn btn--dark" href="tel:112">Appeler le 112</a>' : '<a class="btn btn--orange" href="tel:+33613476276">Appeler Alban</a><button class="btn btn--line" type="button" data-open-callback>Être rappelé</button>'}</div><div class="pn__acts" style="margin-top:10px"><a class="btn btn--line" href="#devis">Demander un devis</a><button class="btn btn--line" type="button" data-restart>Recommencer</button></div><p class="note">Maquette : les conseils sont génériques. La disponibilité 24h/24 de l'artisan doit être confirmée.</p>`;
    }
    if (hist.length && n.o) h += '<button type="button" class="pn__back" data-back>Question précédente</button>';
    pn.innerHTML = h; pn.style.animation = 'none'; pn.offsetHeight; pn.style.animation = '';
    $$('[data-open-callback]', pn).forEach(b => b.addEventListener('click', openCb));
    const f = $('.pn__q, .pn__res h3', pn); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
  }
  pn.addEventListener('click', e => {
    const o = e.target.closest('.pn__o');
    if (o) { hist.push(cur); cur = o.dataset.k; renderPn(cur); return; }
    if (e.target.closest('[data-back]')) { cur = hist.pop() || 'start'; renderPn(cur); }
    if (e.target.closest('[data-restart]')) { hist = []; cur = 'start'; renderPn(cur); }
  });
  let cur = 'start'; renderPn(cur);

  /* ---------------- tableau 3D (vue éclatée) ---------------- */
  const sec3 = $('#tableau'), canvas = $('#panelCanvas'), fb = $('.panel3d__fallback'), hint = $('.panel3d__hint');
  const p3 = $$('.p3steps li');
  let gl3 = null;
  function webgl() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } }
  function staticPanel() { canvas.hidden = true; fb.hidden = false; hint.hidden = true; sec3.classList.add('static'); p3.forEach(l => l.classList.add('on')); }

  function build3d() {
    const T3 = window.THREE;
    const renderer = new T3.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputEncoding = T3.sRGBEncoding;
    const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(30, 1, 0.1, 100), root = new T3.Group(); scene.add(root);
    scene.add(new T3.HemisphereLight(0xdfe6ee, 0x2a2e33, 0.55));
    const key = new T3.DirectionalLight(0xffffff, 0.95); key.position.set(5, 8, 9); scene.add(key);
    const rim = new T3.DirectionalLight(0x86a8ff, 0.7); rim.position.set(-8, 3, -6); scene.add(rim);
    const warm = new T3.PointLight(0xff5c00, 0.22, 24); warm.position.set(-5, -3, 6); scene.add(warm);
    const M = (c, o) => new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.05 }, o || {}));
    const white = M(0xe6e7e8), plastic = M(0xdcdee0), dark = M(0x23262a, { roughness: 0.4 }), orange = M(0xff5c00, { roughness: 0.4 });
    const copper = M(0xc97b3c, { metalness: 0.85, roughness: 0.32 }), steel = M(0xaeb3b8, { metalness: 0.8, roughness: 0.35 }), blue = M(0x2c64e0), back = M(0xcfd2d4);
    const groups = [];
    const G = (z, steps) => { const g = new T3.Group(); root.add(g); const o = { g, z, steps, edge: null, k: 0 }; groups.push(o); return o; };
    const B = (g, w, h, d, x, y, z, m) => { const me = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); me.position.set(x, y, z); g.add(me); return me; };
    const labelCache = {};
    const labelMat = t => labelCache[t] || (labelCache[t] = (() => {
      const c = document.createElement('canvas'); c.width = 160; c.height = 60; const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 160, 60); x.fillStyle = '#171A1D'; let s = 30; x.font = `700 ${s}px sans-serif`;
      while (x.measureText(t).width > 148 && s > 12) { s -= 2; x.font = `700 ${s}px sans-serif`; }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 80, 32);
      const tex = new T3.CanvasTexture(c); tex.encoding = T3.sRGBEncoding; return new T3.MeshBasicMaterial({ map: tex });
    })());

    /* boîtier */
    const box = G(-1.5, [0]);
    B(box.g, 4.7, 6.0, 0.05, 0, 0, -0.45, back);
    B(box.g, 4.7, 0.2, 0.5, 0, 2.9, -0.25, plastic); B(box.g, 4.7, 0.2, 0.5, 0, -2.9, -0.25, plastic);
    B(box.g, 0.2, 6.0, 0.5, -2.25, 0, -0.25, plastic); B(box.g, 0.2, 6.0, 0.5, 2.25, 0, -0.25, plastic);
    /* bornier */
    const born = G(-0.9, [4]);
    [1.75, 0, -1.75].forEach(y => B(born.g, 4.2, 0.14, 0.06, 0, y, -0.4, steel));
    for (let i = 0; i < 13; i++) {
      const x = -1.8 + i * 0.3;
      B(born.g, 0.27, 0.22, 0.3, x, -2.68, -0.25, M(i % 2 ? 0xf2c230 : 0x2f9e44));
      B(born.g, 0.27, 0.22, 0.3, x, 2.68, -0.25, blue);
      [-2.68, 2.68].forEach(y => { const s = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.06, 0.05, 12), steel); s.rotation.x = Math.PI / 2; s.position.set(x, y, -0.08); born.g.add(s); });
    }
    /* peignes + boucle de câbles (clin d'œil au logo) */
    const comb = G(-0.35, [3]);
    [1.75, 0, -1.75].forEach(y => {
      B(comb.g, 4.2, 0.1, 0.08, 0, y + 0.5, -0.34, copper);
      for (let i = 0; i < 14; i++) B(comb.g, 0.05, 0.42, 0.06, -1.95 + i * 0.3, y + 0.32, -0.34, copper);
    });
    ['#2C64E0', '#E2442F', '#F2C230', '#9AA0A6'].forEach((c, i) => {
      const w = 5.5 + i * 0.22, h = 7.0 + i * 0.22, r = 1.1 + i * 0.06, pts = [];
      const corners = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180], [w / 2 - r, -h / 2 + r, 270]];
      corners.forEach(([cx, cy, a0]) => { for (let s = 0; s <= 6; s++) { const a = (a0 + s * 15) * Math.PI / 180; pts.push(new T3.Vector3(cx + r * Math.cos(a), cy + r * Math.sin(a), -0.55)); } });
      comb.g.add(new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts, true), 220, 0.05, 8, true), M(c, { roughness: 0.35 })));
    });
    /* différentiels et disjoncteurs */
    const diff = G(0.5, [1]), disj = G(1.1, [2]);
    const names = ['Éclairage', 'Prises salon', 'Prises cuisine', 'Four', 'Plaque', 'Lave-linge', 'Congélateur', 'Volets', 'VMC', 'Chauffe-eau', 'Chambres', 'Prises sdb', 'Portail', 'Extérieur', 'Atelier', 'Cave', 'Interphone', 'Réserve', 'Réserve', 'Réserve', 'Cuisine', 'Lave-vaisselle', 'Sèche-linge', 'Bureau', 'Garage', 'Combles', 'Étage', 'Réserve', 'Réserve', 'Réserve'];
    [1.75, 0, -1.75].forEach((y, r) => {
      B(diff.g, 1.16, 1.5, 0.6, -1.5, y, 0, white);
      B(diff.g, 0.7, 0.16, 0.02, -1.5, y + 0.5, 0.31, dark); B(diff.g, 0.16, 0.14, 0.05, -1.25, y + 0.28, 0.32, blue);
      B(diff.g, 0.5, 0.3, 0.12, -1.5, y - 0.02, 0.34, dark); B(diff.g, 0.5, 0.04, 0.125, -1.5, y + 0.02, 0.35, orange);
      B(diff.g, 0.9, 0.2, 0.01, -1.5, y - 0.45, 0.31, labelMat('Différentiel 30 mA'));
      for (let i = 0; i < 10; i++) {
        const x = -0.75 + i * 0.3;
        B(disj.g, 0.28, 1.5, 0.6, x, y, 0, white);
        B(disj.g, 0.14, 0.38, 0.12, x, y + 0.12, 0.34, dark);
        if ((i + r) % 3 === 0) B(disj.g, 0.14, 0.06, 0.13, x, y + 0.3, 0.35, orange);
        B(disj.g, 0.25, 0.2, 0.01, x, y - 0.45, 0.31, labelMat(names[r * 10 + i]));
      }
    });
    /* plastron + porte */
    const plas = G(1.9, [0]);
    [0.875, -0.875].forEach(y => B(plas.g, 4.3, 0.25, 0.08, 0, y, 0.36, white));
    [2.75, -2.75].forEach(y => B(plas.g, 4.3, 0.3, 0.08, 0, y, 0.36, white));
    [-2.15, 2.15].forEach(x => B(plas.g, 0.2, 5.8, 0.08, x, 0, 0.36, white));
    const door = G(2.8, [0]);
    [3.0, -3.0].forEach(y => B(door.g, 4.9, 0.3, 0.12, 0, y, 0.55, plastic)); [-2.3, 2.3].forEach(x => B(door.g, 0.3, 6.3, 0.12, x, 0, 0.55, plastic));
    B(door.g, 4.9, 0.04, 0.13, 0, 2.86, 0.55, orange);
    B(door.g, 4.3, 5.7, 0.03, 0, 0, 0.55, new T3.MeshPhysicalMaterial({ color: 0x0f1317, transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0 }));
    B(door.g, 2.4, 0.22, 0.01, 0, -3.0, 0.62, labelMat('CHOP\'ELEC · tableau repéré'));
    /* contours orange du groupe actif */
    groups.forEach(o => { const b = new T3.Box3().setFromObject(o.g); const h = new T3.Box3Helper(b, 0xff5c00); h.material.transparent = true; h.material.opacity = 0; o.g.add(h); o.edge = h; });

    const st = { p: 0, e: 0, mx: 0, my: 0, tx: 0, ty: 0, raf: 0, vis: false, tp: 0 };
    function frame() {
      st.raf = 0;
      st.p += (st.tp - st.p) * 0.14; st.mx += (st.tx - st.mx) * 0.08; st.my += (st.ty - st.my) * 0.08;
      const p = st.p, e = smooth(0.08, 0.36, p) * (1 - smooth(0.84, 0.98, p));
      const step = e < 0.04 ? -1 : Math.floor(clamp((p - 0.12) / 0.72, 0, 0.999) * 5);
      let moving = Math.abs(st.tp - st.p) > 0.0008 || Math.abs(st.tx - st.mx) > 0.002 || Math.abs(st.ty - st.my) > 0.002;
      groups.forEach(o => {
        const act = o.steps.includes(step) ? 1 : 0; o.k += (act - o.k) * 0.15; if (Math.abs(act - o.k) > 0.01) moving = true;
        o.g.position.z = o.z * e; o.edge.material.opacity = o.k * 0.9;
      });
      root.rotation.y = -(0.22 + 0.38 * e) + (p - 0.5) * 0.2 + st.mx * 0.25;
      root.rotation.x = 0.14 - st.my * 0.1 - e * 0.05;
      root.position.y = -0.1;
      renderer.render(scene, cam);
      if (moving && st.vis) st.raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!st.raf) st.raf = requestAnimationFrame(frame); };
    function size() {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); cam.aspect = w / h;
      const d = Math.max(20, 17 / cam.aspect); cam.position.set(0, 0.2, d); cam.lookAt(0, 0, 0.5); cam.updateProjectionMatrix(); kick();
    }
    new IntersectionObserver(es => { st.vis = es[0].isIntersecting; if (st.vis) kick(); }).observe(sec3);
    if (fine) addEventListener('pointermove', e => { if (!st.vis) return; st.tx = e.clientX / innerWidth - 0.5; st.ty = e.clientY / innerHeight - 0.5; kick(); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); staticPanel(); });
    return { set(p) { st.tp = p; kick(); }, size, kick };
  }

  function resize3d() { if (gl3) gl3.size(); }
  function updPanel() {
    const p = sceneP(sec3);
    if (gl3) gl3.set(p);
    const step = p < 0.08 ? 0 : Math.floor(clamp((p - 0.12) / 0.72, 0, 0.999) * 5);
    if (!sec3.classList.contains('static')) p3.forEach((l, i) => l.classList.toggle('on', i === step));
    hint.style.opacity = p > 0.06 ? 0 : 1;
  }
  function init3d() {
    if (reduced || !window.THREE || !webgl()) { staticPanel(); return; }
    try { gl3 = build3d(); resize3d(); } catch (e) { console.warn('3D indisponible, vue statique', e); gl3 = null; staticPanel(); }
    updPanel();
  }

  /* ---------------- démarrage ---------------- */
  fb.hidden = true;
  const start = () => { route(true); layout(); onScroll(); };
  if (window.THREE) init3d(); else addEventListener('load', init3d);
  addEventListener('load', () => { layout(); onScroll(); });
  start();
  if (document.fonts) document.fonts.ready.then(() => { layout(); onScroll(); });
})();
