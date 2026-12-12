'use strict';

(() => {
  // Approximate guide locations, ordered from the villa out to the rest of the island.
  const places = [
    {"key":"villa","title":["1111 Pearl Court","1111 Pearl Court"],"kicker":["Your villa","Tu villa"],"photo":"private-infinity-pool","caption":["Two king suites upstairs, a private pool off the living room and a covered terrace for dining outside.","Dos suites con cama king en la planta alta, piscina privada junto a la sala y una terraza techada para comer al aire libre."],"x":631,"y":320,"point":[16.3738193,-86.4642563],"url":"https://www.google.com/maps/search/?api=1&query=16.3738193%2C-86.4642563"},
    {"key":"golf","title":["Black Pearl","Black Pearl"],"kicker":["Golf","Golf"],"photo":"black-pearl-fairway-hills","caption":["Follow the fairways through the hills of Pristine Bay. Check tee times, rentals and green fees with the club.","Recorre las colinas de Pristine Bay. Consulta con el club los horarios, el alquiler de equipo y las tarifas."],"x":633,"y":319,"point":[16.3748045,-86.4631227],"url":"https://www.google.com/maps/search/?api=1&query=Black+Pearl+Golf+Course+Pristine+Bay+Roatan"},
    {"key":"beach","title":["Pristine Bay Beach Club","Club de playa de Pristine Bay"],"kicker":["By the water","Junto al mar"],"photo":"beach-club-pool-aerial","caption":["A pool by the sea, separate from the villa’s pool. Ask the club about visitor access and day passes.","Una piscina frente al mar, distinta a la de la villa. Consulta con el club el acceso y los pases de día."],"x":629,"y":314,"point":[16.37545,-86.46532],"url":"https://www.google.com/maps/search/?api=1&query=Black+Pearl+Golf+Course+Pristine+Bay+Roatan"},
    {"key":"scuba","title":["Scuba Shop","Scuba Shop"],"kicker":["Diving","Buceo"],"illustration":"shore-scuba.svg","caption":["Plan a dive from Pristine Bay. Ask the dive shop about training, equipment and conditions.","Planea una inmersión desde Pristine Bay. Consulta con la tienda los cursos, el equipo y las condiciones del mar."],"x":628,"y":317,"point":[16.3760625,-86.4661875],"url":"https://www.google.com/maps/search/?api=1&query=The+Scuba+Shop+Pristine+Bay+Roatan&query_place_id=ChIJR_5rdCflaY8RB-NiU4wyJ5A"},
    {"key":"brewery","title":["Roatán Island Brewing Co.","Roatán Island Brewing Co."],"kicker":["Local beer","Cerveza local"],"illustration":"shore-brewery.svg","caption":["Check the hours at Roatán Island Brewing before heading to the brewery.","Consulta el horario de Roatán Island Brewing antes de visitar la cervecería."],"x":600,"y":339,"point":[16.3598672,-86.4847093],"url":"https://www.google.com/maps/search/?api=1&query=Roatan+Island+Brewing+Company"},
    {"key":"gardens","title":["Carambola Botanical Gardens","Jardín Botánico Carambola"],"kicker":["In the garden","Entre jardines"],"illustration":"shore-gardens.svg","caption":["Spend a little time inland in the botanical gardens. Check visiting hours and entry fees before you go.","Dedica un rato al jardín botánico. Consulta los horarios de visita y el precio de la entrada antes de ir."],"x":473,"y":392,"point":[16.3241069,-86.5718005],"url":"https://www.google.com/maps/search/?api=1&query=Carambola+Botanical+Gardens+Roatan"},
    {"key":"dinner","title":["West End","West End"],"kicker":["Waterfront dining","Una mesa junto al mar"],"illustration":"shore-dinner.svg","caption":["From Pristine Bay, head west for waterfront restaurants in West End. Check menus, hours and reservations before you go.","Desde Pristine Bay, dirígete al oeste para comer frente al mar en West End. Consulta el menú, los horarios y las reservas antes de salir."],"x":443,"y":419,"point":[16.3054,-86.5936],"url":"https://www.google.com/maps/search/?api=1&query=restaurants+West+End+Roatan"},
    {"key":"westbay","title":["West Bay Beach","Playa de West Bay"],"kicker":["Beach day","Día de playa"],"illustration":"shore-westbay.svg","caption":["Explore the western end of Roatán. Check beach access and arrange your return to Pristine Bay.","Explora el extremo oeste de Roatán. Consulta el acceso a la playa y organiza tu regreso a Pristine Bay."],"x":435,"y":468,"point":[16.2727698,-86.6003885],"url":"https://www.google.com/maps/search/?api=1&query=West+Bay+Beach+Roatan"},
    {"key":"park","title":["Arch’s Iguana & Marine Park","Arch’s Iguana & Marine Park"],"kicker":["Family outing","Excursión en familia"],"illustration":"shore-park.svg","caption":["Look up the park’s visitor information, opening hours and admission before making the trip.","Consulta los horarios, el precio de la entrada y la información para visitantes antes de salir."],"x":667,"y":344,"point":[16.3571639,-86.4412618],"url":"https://www.google.com/maps/search/?api=1&query=Archs+Iguana+and+Marine+Park+Roatan"}
  ];
  const one = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const html = document.documentElement;
  const text = pair => pair[html.lang === 'es' ? 1 : 0];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const room = one('#map-room'), home = one('.atlas-anchor'), atlas = one('#atlas');
  const select = one('.places'), field = one('.streets'), base = one('.map-base');
  const player = one('.day-player');
  const status = one('.chart-status');
  const menu = one('#navigation');
  // The local chart and these ordinary links work without a street-map script.
  const visits = {
    villa: ['Villa tour', 'Ver la villa', 'villa-and-amenities/#villa'],
    golf: ['Tee times', 'Horarios de salida', 'https://theclubroatan.com/golf/#tee-time-calendar'],
    beach: ['Day passes', 'Pases de día', 'https://theclubroatan.com/day-passes/#day-pass-booking'],
    scuba: ['Dive shop', 'Centro de buceo', 'https://scuba.shop/'],
    brewery: ['Brewery', 'Cervecería', 'https://roatanislandbrewing.com/']
  };
  const directions = one('.directions');
  const actions = document.createElement('div');
  const visit = document.createElement('a');
  actions.className = 'place-actions';
  visit.className = 'place-visit';
  visit.rel = 'noreferrer';
  directions.before(actions);
  actions.append(visit, directions);
  select.autocomplete = 'off';
  // Keep the native selector until the complete, keyboard-operable picker is ready.
  const picker = document.createElement('dialog');
  let browse;
  if (typeof picker.showModal === 'function') {
    picker.id = 'place-picker';
    picker.setAttribute('aria-labelledby','picker-title');
    picker.innerHTML = '<div class="picker-head"><h3 id="picker-title"></h3><button type="button"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="picker-list"></div>';
    document.body.append(picker);
    const close = picker.querySelector('button'), list = picker.querySelector('.picker-list');
    browse = document.createElement('button');
    browse.type = 'button';
    browse.className = 'browse-places';
    browse.setAttribute('aria-haspopup','dialog');
    browse.setAttribute('aria-controls', picker.id);
    browse.setAttribute('aria-expanded','false');
    const caption = select.nextElementSibling;
    caption.removeAttribute('aria-hidden');
    browse.append(caption);
    select.after(browse);
    select.hidden = true;
    const rows = places.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      const image = new Image(40, 40);
      image.alt = '';
      image.decoding = 'async';
      image.loading = 'lazy';
      image.fetchPriority = 'low';
      image.addEventListener('error', () => { image.hidden = true; }, {once:true});
      b.append(image, document.createElement('span'));
      b.addEventListener('click', () => { choose(i); picker.close(); });
      list.append(b);
      return b;
    });
    function align() {
      if (!picker.open) return;
      const rect = browse.getBoundingClientRect();
      const left = Math.min(innerWidth-picker.offsetWidth-14, rect.left+(rect.width-picker.offsetWidth)/2);
      const top = Math.min(innerHeight-picker.offsetHeight-14, rect.top-12);
      picker.style.setProperty('--panel-left', Math.max(14, left) + 'px');
      picker.style.setProperty('--panel-top', Math.max(14, top) + 'px');
    }
    function focusPlace(i) {
      const b = rows[(i + rows.length) % rows.length];
      b.focus({preventScroll:true});
      const box = b.getBoundingClientRect(), view = list.getBoundingClientRect();
      if (box.top < view.top || box.bottom > view.bottom)
        list.scrollTop += box.top - view.top - (view.height - box.height) / 2;
    }
    let typed = '', lastKey = 0;
    function openPicker() {
      if (picker.open) return;
      typed = '';
      one('#picker-title').textContent = text(['Explore places', 'Explorar lugares']);
      close.setAttribute('aria-label', text(['Close places', 'Cerrar lugares']));
      rows.forEach((b,i) => {
        const p = places[i], image = b.firstElementChild;
        if (!image.hasAttribute('src')) image.src = '/island/' + (p.illustration || p.photo + '-240.webp');
        b.lastElementChild.textContent = text(p.title);
        b.setAttribute('aria-current', String(i === selected));
        b.autofocus = i === selected;
      });
      browse.setAttribute('aria-expanded','true');
      picker.showModal();
      align();
      focusPlace(selected);
    }
    browse.addEventListener('click', openPicker);
    browse.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      openPicker();
    });
    close.addEventListener('click', () => picker.close());
    picker.addEventListener('click', e => {
      if (e.target !== picker) return;
      const r = picker.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) picker.close();
    });
    const normal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    picker.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
      const index = rows.indexOf(e.target);
      const moves = {ArrowDown:index+1, ArrowUp:index < 0 ? -1 : index-1, Home:0, End:rows.length-1};
      let next = moves[e.key];
      if (e.key.length === 1 && e.key !== ' ') {
        const now = performance.now();
        typed = (now - lastKey > 700 ? '' : typed) + normal(e.key);
        lastKey = now;
        next = rows.findIndex(b => normal(b.textContent).startsWith(typed));
        if (next === -1) return;
      }
      if (!Number.isInteger(next)) return;
      e.preventDefault();
      focusPlace(next);
    });
    picker.addEventListener('close', () => {
      if (picker.open) return;
      browse.setAttribute('aria-expanded','false');
      if (browse.getClientRects().length && (room.open || !one('dialog[open]')))
        browse.focus({preventScroll:true});
    });
    const dismiss = () => { if (picker.open) picker.close(); };
    window.addEventListener('resize', align);
    window.addEventListener('popstate', dismiss);
    window.addEventListener('pagehide', dismiss);
    room.addEventListener('close', dismiss);
  }
  function placeLinks(p) {
    const link = visits[p.key];
    visit.hidden = !link;
    if (link) {
      visit.textContent = text(link);
      visit.href = link[2].startsWith('https:') ? link[2] : text(['/','/es/']) + link[2];
    } else visit.removeAttribute('href');
    directions.href = p.url;
    directions.querySelector('span').textContent = link ? 'Google Maps'
      : text(p.key === 'dinner' ? ['Restaurants on Google Maps', 'Restaurantes en Google Maps']
        : ['Open in Google Maps', 'Abrir en Google Maps']);
  }
  const pressed = (btn, value) => btn.setAttribute('aria-pressed', String(value));
  let scenePlace = {home:1, villa:0, bay:2, island:1}[html.dataset.current] ?? 0;
  let selected = scenePlace, opener, map, loading = false, street = false;
  let timer, remaining, observer, tileDeadline, playing = false, failed = false;
  const markers = [];
  function playerLabel() {
    if (!player) return;
    pressed(player, playing);
    player.querySelector('span').textContent = text(playing ? ['Pause slideshow','Pausar'] : ['Play slideshow','Ver presentación']);
  }
  function stopPlay() {
    if (!playing) return;
    playing = false;
    clearTimeout(timer);
    timer = null;
    playerLabel();
  }
  if (player) {
    const parts = all('.chapter');
    // Start the next six seconds only once the guest can actually see this photo.
    function advance() {
      if (!playing) return;
      const current = parts.findIndex(b => b.getAttribute('aria-pressed') === 'true');
      parts[(current + 1) % parts.length].click();
    }
    document.addEventListener('island:scene', () => {
      if (!playing) return;
      if (--remaining <= 0) return stopPlay();
      timer = setTimeout(advance, 6200);
    });
    document.addEventListener('island:scene-error', stopPlay);
    player.addEventListener('click', () => {
      if (playing) return stopPlay();
      playing = true;
      remaining = parts.length;
      playerLabel();
      advance();
    });
    for (const event of ['pointerdown','keydown','click','focusin']) {
      document.addEventListener(event, e => {
        if (e.isTrusted && (!player.contains(e.target) || e.key === 'Escape')) stopPlay();
      }, true);
    }
    document.addEventListener('visibilitychange', stopPlay);
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) stopPlay();
    }).observe(player);
  }

  // The island illustration is local. No map library or tiles are requested until Street map.
  const offset = p => 'translate(' + p.x + 'px,' + p.y + 'px)';
  const pin = one('.island-fix');
  function choose(id, move = true, remember = true) {
    selected = (id + places.length) % places.length;
    const p = places[selected], region = selected < 4 ? 0 : selected;
    if (remember) {
      const url = room.open ? '#map/' + p.key : location.href;
      history.replaceState({...history.state, islandPoint:selected}, '', url);
    }
    select.value = String(selected);
    one('.place-choice span').textContent = text(['Explore places', 'Explorar lugares']);
    if (browse) browse.setAttribute('aria-label', one('.place-choice span').textContent + ' · ' + text(p.title));
    one('.place-kind').textContent = text(p.kicker);
    one('.place-story h3').textContent = text(p.title);
    one('.place-blurb').textContent = text(p.caption);
    placeLinks(p);
    const frame = one('.atlas-photo');
    // Use the real property shots where available. Locations without a
    // verified photo have a distinct illustrated print, never another venue.
    if (frame.dataset.place !== p.key) {
      const picture = new Image();
      picture.loading = room.open ? 'eager' : 'lazy';
      picture.alt = '';
      const url = p.illustration ? '/island/' + p.illustration : '/island/' + p.photo + '-800.webp';
      if (p.photo) {
        const path = '/island/' + p.photo;
        const sources = path + '-800.webp 800w, ' + path + '-1600.webp 1600w';
        picture.sizes = '(max-width:760px) max(100vw,490px), (max-width:1250px) 780px, max(34vw,100svh)';
        if (room.open) picture.srcset = responsiveSources(sources);
        else picture.dataset.srcset = sources;
      }
      if (frame.firstElementChild) nearbyPhotos.forget(frame.firstElementChild);
      // Never pass the previous destination off as the next one. Leave the
      // chart, name and directions usable if even the small rendition fails.
      picture.addEventListener('error', () => {
        if (frame.firstElementChild !== picture) return;
        if (p.photo && picture.currentSrc.endsWith('-1600.webp')) {
          picture.removeAttribute('srcset');
          picture.src = url;
          return;
        }
        picture.hidden = true;
        frame.dataset.place = '';
      });
      if (room.open) picture.src = url;
      else {
        picture.dataset.src = url;
        nearbyPhotos.watch(picture);
      }
      frame.dataset.place = p.key;
      frame.classList.toggle('illustrated', !!p.illustration);
      frame.replaceChildren(picture);
    }
    for (const b of all('.landmark')) pressed(b, Number(b.dataset.place) === region);
    for (const wire of all('[data-wire]')) wire.classList.toggle('active', Number(wire.dataset.wire) === region);
    for (const dot of all('.coast-dot')) dot.dataset.current = String(Number(dot.dataset.spot) === region);
    pin.style.transform = offset(p);
    one('.island-trace').setAttribute('d', region === 0 ? '' :
      'M631 320 Q' + ((631+p.x)/2) + ' ' + (Math.min(p.y,320)-60) + ' ' + p.x + ' ' + p.y);
    if (street && map) {
      if (move) centerPlace();
      drawMarkers();
    }
  }
  function translate() {
    select.replaceChildren(...places.map((p,i) => new Option(text(p.title), String(i))));
    playerLabel();
    choose(selected, false, false);
    if (failed) status.textContent = failureMessage();
    nameRange();
    if (map) {
      for (const [key, words] of [['in',['Zoom in','Acercar']],['out',['Zoom out','Alejar']]]) {
        const zoom = one('.leaflet-control-zoom-' + key);
        zoom.title = text(words);
        zoom.setAttribute('aria-label', zoom.title);
      }
      drawMarkers();
    }
  }
  const nearbyZoom = 14;
  const range = document.createElement('button');
  range.type = 'button';
  range.className = 'map-range';
  range.hidden = true;
  field.append(range);
  let overview = false;
  function nameRange() {
    range.textContent = overview ? text(['Back to place','Volver al lugar']) : text(['Wider view','Ver la zona']);
    range.title = overview ? text(places[selected].title) : text(['Show the area around all nine places','Ver la zona de los nueve lugares']);
  }
  function seeArea() {
    if (!map || !street || !base.clientWidth) return;
    overview = true;
    nameRange();
    map.stop();
    map.fitBounds(places.map(p=>p.point), {
      paddingTopLeft:[79,74], paddingBottomRight:[44,45], animate:false, maxZoom:13
    });
    drawMarkers();
  }
  range.addEventListener('click', () => {
    if (overview) centerPlace();
    else seeArea();
  });
  function centerPlace() {
    if (!street || !map || !base.clientWidth) return;
    overview = false;
    nameRange();
    map.invalidateSize({animate:false});
    const p = places[selected], z = selected < 4 ? nearbyZoom : 13;
    map.stop();
    if (reduce.matches || !map.getZoom() || !map.getBounds().pad(.35).contains(p.point))
      map.setView(p.point, z, {animate:false});
    else map.flyTo(p.point, z, {duration: .56});
  }
  // The four Pristine Bay destinations occupy a few pixels at neighbourhood
  // scale. Keep their true coordinates, leading out to separate touch targets.
  const fan = [[-11,41],[42,12],[9,-40],[-42,-12]];
  function drawMarkers() {
    if (!street || !map || !map.getZoom()) return;
    const occupied = [];
    const order = [selected, ...places.map((_,i) => i).filter(i => i !== selected)];
    const offsets = places.map(p=>map.latLngToLayerPoint(p.point));
    const grouped = map.getZoom() >= 13 && map.getZoom() <= 16;
    for (const i of order) {
      const m = markers[i], p = places[i], origin = offsets[i];
      const delta = i < 4 && grouped ? fan[i] : [0,0];
      const pos = origin.add(delta);
      if (occupied.some(other => Math.abs(other.x-pos.x)<44 && Math.abs(other.y-pos.y)<44)) {
        m.remove();
        continue;
      }
      occupied.push(pos);
      if (!map.hasLayer(m)) m.addTo(map);
      const el = m.getElement();
      el.title = text(p.title);
      el.setAttribute('aria-label', text(p.title));
      pressed(el,i === selected);
      const [dx,dy] = delta;
      el.style.marginLeft = (dx-22)+'px';
      el.style.marginTop = (dy-22)+'px';
      el.style.setProperty('--stem',Math.hypot(dx,dy)+'px');
      el.style.setProperty('--bearing',Math.atan2(-dy,-dx)+'rad');
    }
  }
  function mode(on) {
    street = on;
    if (!on) clearTimeout(tileDeadline);
    field.hidden = !on;
    one('.reef-field').hidden = on;
    pressed(one('.chart-mode'), !on);
    pressed(one('.street-mode'), on);
    failed = false;
    range.hidden = !on || !map;
    status.textContent = '';
    if (on && map) { centerPlace(); drawMarkers(); }
  }
  function failureMessage() {
    return text(['Street map unavailable. Use Google Maps below. ', 'Mapa de calles no disponible. Usa Google Maps. ']);
  }
  function unavailable() {
    loading = false;
    clearTimeout(tileDeadline);
    // Discard the failed layer and restore the chart. A retry requests fresh tiles.
    if (map) {
      const previous = map;
      observer?.disconnect();
      map = null;
      markers.length = 0;
      previous.off('moveend', drawMarkers);
      previous.remove();
    }
    if (!street) return;
    mode(false);
    failed = true;
    status.textContent = failureMessage();
  }
  function startMap() {
    loading = false;
    if (!street) return;
    const L = window.L;
    if (!L) return unavailable();
    map = L.map(base, {scrollWheelZoom:false,zoomControl:false,attributionControl:false,
      fadeAnimation:!reduce.matches, zoomAnimation:!reduce.matches, markerZoomAnimation:!reduce.matches});
    L.control.zoom({position:'bottomleft'}).addTo(map);
    range.hidden = false;
    const symbols = ['house','flag','pool','scuba','brew','garden','moon','sun','wildlife'];
    const art = {
        scuba:'<path d="M2 8q10-3 20 0l-1 7q-3 4-7 0l-2-2-2 2q-4 4-7 0zM5 9v3m14-3v3M4 6V2"/>',
        brew:'<path d="M4 7h13v14H4zM17 9h2q5 3 0 8h-2M8 10v8m5-8v8M5 7a2 2 0 0 1 2-4q4-4 7 0a2 2 0 0 1 2 4"/>',
        garden:'<path d="M3 21 16 8M6 18Q0 6 21 3q-1 19-15 15"/>',
        wildlife:'<path d="M2 16q6-15 17-7l3 4-6 1-5-1-6 3zm9-3-3 5h4M5 10 4 7m5 0V4m4 3 1-3"/><circle cx="17" cy="10" r=".6"/>'
    };
    places.forEach((p,i) => {
      const id = symbols[i];
      const glyph = '<svg aria-hidden="true" viewBox="0 0 24 24">'+(art[id] || '<use href="#'+id+'"/>')+'</svg>';
      const icon = L.divIcon({className:'coast-pin', html:'<span>'+glyph+'</span>', iconSize:[44,44]});
      const m = L.marker(p.point,{icon,keyboard:true,title:text(p.title),riseOnHover:true});
      // A pin the guest can click is already in view. Do not slide the
      // adjacent pins away from the pointer when comparing destinations.
      m.on('click', () => { if (map) { map.stop(); choose(i, false); } });
      markers.push(m);
    });
    centerPlace();
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      referrerPolicy:'strict-origin', maxZoom:19
    });
    const owner = map;
    let loaded = 0;
    tiles.on('loading', () => {
      loaded = 0;
      clearTimeout(tileDeadline);
      tileDeadline = setTimeout(() => {
        if (street && map === owner && !loaded) unavailable();
      }, 12000);
    });
    tiles.on('tileload', () => {
      if (map !== owner) return;
      clearTimeout(tileDeadline);
      loaded++;
      status.textContent = '';
    });
    tiles.on('load', () => {
      if (map === owner && !loaded && !base.querySelector('.leaflet-tile-loaded')) {
        queueMicrotask(() => { if (map === owner && !loaded) unavailable(); });
      }
    });
    tiles.addTo(map);
    map.on('moveend', drawMarkers);
    observer = new ResizeObserver(() => {
      if (map && base.clientWidth) {
        map.invalidateSize({animate:false});
        if (overview) seeArea();
      }
    });
    observer.observe(base);
    translate();
  }
  one('.street-mode').addEventListener('click', () => {
    mode(true);
    if (map || loading) return;
    if (window.L) return startMap();
    loading = true;
    status.textContent = text(['Loading streets… ', 'Cargando calles… ']);
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = 'anonymous';
    const timeout = setTimeout(unavailable,12000);
    script.onload = () => { clearTimeout(timeout); if (loading) startMap(); };
    script.onerror = () => { clearTimeout(timeout); unavailable(); };
    document.head.append(script);
  });
  one('.chart-mode').addEventListener('click', () => mode(false));
  select.addEventListener('change', () => choose(Number(select.value)));
  one('.go-back').addEventListener('click', () => choose(selected-1));
  one('.go-next').addEventListener('click', () => choose(selected+1));
  room.addEventListener('scroll', () => room.classList.toggle('scrolled', room.scrollTop > 5));
  for (const b of all('.landmark')) {
    const i = Number(b.dataset.place), p = places[i];
    b.addEventListener('click', () => choose(i));
    // The dot and its large labeled button select the same location.
    const dot = document.createElement('span');
    dot.className = 'coast-dot';
    dot.setAttribute('aria-hidden','true');
    dot.dataset.spot = i;
    dot.style.left = (p.x-320)/9 + '%';
    dot.style.top = (p.y-100)/4.5 + '%';
    dot.addEventListener('click', () => b.click());
    one('.plot').append(dot);
  }
  atlas.addEventListener('keydown', e => {
    if (e.target.closest('.streets,select') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      choose(selected + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  function expand() {
    if (menu.open) menu.close();
    if (room.open) return;
    home.style.minHeight = home.clientHeight + 'px';
    room.append(atlas);
    room.showModal();
    room.scrollTop = 0;
    one('.return-map').focus({preventScroll:true});
    centerPlace();
  }
  for (const open of all('[data-map]')) open.addEventListener('click', () => {
    opener = menu.open ? one('.hamburger') : open;
    if (open.dataset.map === 'scene') { mode(false); choose(scenePlace, false, false); }
    islandPanels.enter('#map/' + places[selected].key);
    expand();
  });
  one('.return-map').addEventListener('click', () => room.close());
  room.addEventListener('close', () => {
    if (room.open) return;
    home.append(atlas);
    home.style.minHeight = '';
    (opener || one('.lens') || one('.atlas-expand')).focus({preventScroll:true});
    centerPlace();
    if (location.hash.startsWith('#map/')) islandPanels.leave();
  });
  document.addEventListener('island:scene', e => {
    scenePlace = [1,0,6][e.detail];
    if (!room.open && !Number.isInteger(history.state?.islandPoint)) choose(scenePlace, true, false);
  });
  document.addEventListener('island:language', translate);
  translate();
  // A shared URL, a reload, and Forward must all choose the same place.
  // Keep the select, photo, description and links in sync even after form restoration.
  function restoreMap() {
    const id = places.findIndex(p => location.hash === '#map/' + p.key);
    if (id >= 0) {
      if (id !== selected) choose(id, true, false);
      expand();
    } else {
      if (room.open) room.close();
      const point = history.state?.islandPoint;
      if (Number.isInteger(point) && places[point] && point !== selected) choose(point, true, false);
    }
    requestAnimationFrame(() => { select.value = String(selected); });
  }
  window.addEventListener('popstate', restoreMap);
  window.addEventListener('pageshow', restoreMap);
  restoreMap();
  html.classList.add('map-ready');
})();
