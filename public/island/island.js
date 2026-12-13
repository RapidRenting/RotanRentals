'use strict';

// Follow the guest’s data preference on each new request. Explicit gallery zoom
// still loads the original. Static hero markup has its own density-aware sizes.
const lightPhotos = () => navigator.connection?.saveData === true
  || /^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType)
  || matchMedia('(prefers-reduced-data: reduce)').matches;
function responsiveSources(srcset) {
  if (!lightPhotos()) return srcset;
  const choices = srcset.split(',').filter(entry => Number(entry.trim().match(/(\d+)w$/)?.[1]) <= 800);
  return choices.join(',') || srcset.split(',')[0];
}
// Native lazy loading can fetch whole sections several screens away.
// Share one observer for offscreen cards, tour previews and map photographs.
const nearbyPhotos = (() => {
  function load(el) {
    if (el.dataset.poster) {
      el.poster = el.dataset.poster;
      delete el.dataset.poster;
    }
    if (el.dataset.srcset) {
      el.srcset = responsiveSources(el.dataset.srcset);
      delete el.dataset.srcset;
    }
    if (el.dataset.src) {
      el.src = el.dataset.src;
      delete el.dataset.src;
    }
  }
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(items => {
    for (const item of items) if (item.isIntersecting) {
      observer.unobserve(item.target);
      load(item.target);
    }
  }, {rootMargin:'96px 100px'}) : null;
  const watch = el => observer ? observer.observe(el) : load(el);
  document.querySelectorAll('img[data-src],video[data-poster]').forEach(watch);
  // Start the selected photograph before the jump to its section.
  for (const link of document.querySelectorAll('.outing[href^="#"]')) {
    const reveal = () => {
      const img = document.getElementById(link.hash.slice(1))?.querySelector('img[data-src]');
      if (!img) return;
      observer?.unobserve(img);
      img.loading = 'eager';
      load(img);
    };
    if (location.hash === link.hash) reveal();
    link.addEventListener('click', reveal);
  }
  return {watch, forget: el => observer?.unobserve(el)};
})();

const islandPanels = (() => {
  const one = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const paired = (en, es) => ({ en, es });
  let lang = 'en';
  const t = pair => pair[lang];
  const two = n => String(n).padStart(2, '0');
  const wrap = (n, size) => (n + size) % size;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const strings = all('[data-es]').map(el => [el, paired(el.dataset.en ?? el.textContent, el.dataset.es)]);
  const labels = all('[data-label]').map(el => [el, paired(el.dataset.englishLabel ?? el.getAttribute('aria-label'), el.dataset.label)]);
  const label = (el, title) => el.setAttribute('aria-label', title);
  const pressed = (el, state) => el.setAttribute('aria-pressed', String(state));
  const asset = slug => '/island/' + slug + '.webp';
  const photoFor = slug => villaPhotos.find(photo => photo.slug === slug);
  const tour = one('.tour');
  const gallery = one('#gallery');
  const details = one('#details');
  const menu = one('#navigation');
  const filter = one('#filter');
  const viewer = one('.viewer');
  // Property and activity facts come from the local overview and stay guides.
  // Show the villa’s own dining terrace. Restaurant links open the venues’ pages.
  const scenes = [
    {
      slug: 'pristine-bay-aerial-golf',
      title: paired(['Your villa in', 'Roatán'], ['Tu villa en', 'Roatán']),
      copy: paired('Two king suites, a private pool and room for four in Pristine Bay, near Black Pearl Golf Course.',
                   'En Pristine Bay, cerca del campo de golf Black Pearl. Dos suites con cama king, piscina privada y espacio para cuatro.'),
      action: paired('Golf at Black Pearl', 'Golf en Black Pearl'),
      alt: paired('The Black Pearl fairways and the Caribbean coast at Pristine Bay', 'Vista aérea del campo de golf Black Pearl y la costa de Pristine Bay')
    },
    {
      slug: 'infinity-edge', x: .51, y: .67,
      title: paired(['Afternoons', 'by the pool'], ['Tardes en', 'la piscina']),
      copy: paired('The living room opens straight onto the terrace. Take a swim, then have lunch in the shade.',
                   'Desde la sala sales directo a la terraza. Date un baño en la piscina y almuerza a la sombra.'),
      action: paired('View 57 photos', 'Ver 57 fotos'),
      alt: paired('A lounger and folded towel beside the villa’s infinity pool', 'Una tumbona con una toalla junto a la piscina infinita de la villa')
    },
    {
      slug: 'poolside-dining', x: .14, y: .82,
      title: paired(['Dinner on', 'the terrace'], ['Cena en', 'la terraza']),
      copy: paired('Set the table beside your pool, try The Forge at Las Verandas or head to West End for dinner by the sea.',
                   'Puedes comer junto a tu piscina, salir a cenar frente al mar en West End o probar The Forge en Las Verandas.'),
      action: paired('Where to eat', 'Dónde comer'),
      alt: paired('Outdoor dining table beside the private pool at 1111 Pearl Court', 'Mesa en la terraza junto a la piscina privada de 1111 Pearl Court')
    }
  ];
  // Coordinates on the original photographs, before cropping. The elevated
  // view links only visible landmarks. Its separate portraits lead indoors.
  const stops = [
    ['private-infinity-pool', 'Poolside', 'Piscina', [[45, 40, 4], [60, 57, 1]]],
    ['living-pool-doors', 'Living room', 'Sala', [[79, 37, 0], [7, 40, 2]], .5],
    ['main-floor-open-plan', 'Main floor', 'Planta baja', [[54, 56, 1], [83, 32, 3]], .67],
    ['primary-bedroom-balcony', 'Primary suite', 'Suite principal', [[43, 42, 4], [83, 35, 5]], .66],
    ['primary-terrace-pool-view', 'Terrace', 'Terraza', [[55, 60, 0], [34, 27, 5]]],
    ['villa-aerial-pool', 'From above', 'Vista aérea', [[15, 65, 0], [46, 44, 4], [49, 60, 2]], .16]
  ].map(([slug, en, es, pins, x = .5]) => ({ slug, name: paired(en, es), photo: photoFor(slug), pins, x, y: slug === 'private-infinity-pool' ? .73 : .5 }));
  const glimpses = [
    [['covered-pool-patio','Pool patio','Patio'], ['pergola-lounge','Pergola','Pérgola']],
    [['dining-open-plan','Dining room','Comedor'], ['poolside-dining','Outdoor table','Mesa exterior']],
    [['kitchen-island','Kitchen','Cocina'], ['entry-staircase','Entryway','Entrada']],
    [['primary-ensuite-vanity','Ensuite','Baño privado'], ['guest-bedroom-terrace','Guest suite','Suite de huéspedes']],
    [['primary-terrace','Balcony','Balcón'], ['villa-aerial-caribbean','Sea view','Vista al mar']],
    [[1], [3]]
  ];
  const groups = {
    all: paired('All photos', 'Todas las fotos'),
    outdoor: paired('Outdoors', 'Exteriores'),
    living: paired('Living & dining', 'Sala y comedor'),
    primary: paired('Primary suite', 'Suite principal'),
    guest: paired('Guest suite', 'Suite de huéspedes'),
    location: paired('Pristine Bay', 'Pristine Bay')
  };
  let scene = 0, nextScene = 0;
  let stop = 0, nextStop = 0;
  let currentPhoto = stops[0].photo, selection = villaPhotos;
  let sheet = 'golf';
  const chapters = all('.chapter');
  const scenery = one('#scenery');
  const stage = one('.tour-stage');
  const tourImage = one('.tour-image');
  const strip = one('.filmstrip');
  const pins = one('.pins');
  const galleryImage = one('.gallery-image');

  // Swap only decoded photos. A fast second selection supersedes the first request.
  const pending = new WeakMap();
  async function swap(host, slug, options, commit) {
    const img = new Image();
    pending.set(host, img);
    img.alt = '';
    img.draggable = false;
    if (options.scene !== undefined) img.dataset.scene = options.scene;
    if (options.x !== undefined) img.style.objectPosition = (options.x * 100) + '% ' + ((options.y ?? .5) * 100) + '%';
    img.sizes = options.sizes;
    const sources = options.widths.map(width => {
      const file = width === 2400 ? slug : slug + '-' + width;
      return asset(file) + ' ' + width + 'w';
    });
    const phone = matchMedia('(max-width: 760px)').matches;
    const use = options.scene !== undefined && phone ? sources.slice(0,-1) : sources;
    img.srcset = responsiveSources(use.join(', '));
    img.src = asset(slug + '-800');
    const status = options.status;
    host.setAttribute('aria-busy', 'true');
    let deadline, slow;
    if (options.scene !== undefined) {
      slow = setTimeout(() => {
        if (pending.get(host) !== img) return;
        chapters[options.scene].setAttribute('data-waiting', '');
        status.textContent = t(paired('Loading photo…','Cargando foto…'));
      }, 550);
    }
    try {
      await Promise.race([img.decode(), new Promise((_, reject) => {
        deadline = setTimeout(reject, 18000);
      })]);
    } catch {
      if (pending.get(host) !== img) return;
      if (!img.naturalWidth) {
        host.removeAttribute('aria-busy');
        status.textContent = t(paired('Photo unavailable. Please try again.', 'Foto no disponible. Inténtalo de nuevo.'));
        pending.delete(host);
        options.failed?.();
        return;
      }
    } finally {
      clearTimeout(deadline);
      clearTimeout(slow);
      if (options.scene !== undefined && pending.get(host) === img)
        chapters[options.scene].removeAttribute('data-waiting');
    }
    if (pending.get(host) !== img) return;
    pending.delete(host);
    host.removeAttribute('aria-busy');
    status.textContent = '';
    const old = host.lastElementChild;
    if (old && !reduce.matches && host !== galleryImage) {
      old.setAttribute('aria-hidden', 'true');
      host.replaceChildren(old, img);
      img.addEventListener('animationend', () => old.remove(), { once: true });
      img.addEventListener('animationcancel', () => old.remove(), { once: true });
    } else {
      host.replaceChildren(img);
    }
    img.classList.add('shown');
    commit(img);
  }

  function bindSteps(root, handler) {
    one('.previous', root).addEventListener('click', () => handler(-1));
    one('.next', root).addEventListener('click', () => handler(1));
  }
  function bindKeys(root, length, current, choose) {
    root.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target.closest('select, .enlarged .pan')) return;
      const index = { ArrowLeft: current() - 1, ArrowRight: current() + 1, Home: 0, End: length() - 1 }[event.key];
      if (index === undefined) return;
      event.preventDefault();
      choose(wrap(index, length()), event.target);
    });
  }
  // Let the browser retain vertical page scrolling and pinch zoom.
  function swipes(root, step) {
    let start = null;
    root.addEventListener('pointerdown', e => {
      start = null;
      if (!e.isPrimary || e.pointerType === 'mouse' || e.target.closest('button,a,select') || root.classList.contains('enlarged')) return;
      start = [e.pointerId, e.clientX, e.clientY];
    });
    root.addEventListener('pointercancel', () => { start = null; });
    root.addEventListener('pointerup', e => {
      if (!start || e.pointerId !== start[0]) return;
      const dx = e.clientX - start[1], dy = e.clientY - start[2];
      start = null;
      if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.55) step(dx < 0 ? 1 : -1);
    });
  }

  function describeDay(announce = false) {
    const data = scenes[scene];
    const title = t(data.title);
    scenery.lastElementChild.alt = t(data.alt);
    one('#day-title span').textContent = title[0];
    one('#day-title em').textContent = title[1];
    one('#day-copy').textContent = t(data.copy).replace('1111 Pearl Court', '1111\u00a0Pearl\u00a0Court');
    one('#story-action span').textContent = t(data.action);
    one('#story-action').setAttribute('aria-controls', scene === 1 ? 'gallery' : 'details');
    one('.day').dataset.scene = scene;
    if (announce) {
      if (history.state?.lastScene !== scene) history.replaceState({...history.state, lastScene:scene}, '');
      document.dispatchEvent(new CustomEvent('island:scene', {detail: scene}));
    }
    chapters.forEach((el, index) => pressed(el, scene === index));
    if (announce) {
      one('#day-status').textContent = title.join(' ') + ' ' + t(data.copy);
      const words = one('.words');
      words.classList.remove('arrive');
      if (!reduce.matches) {
        void words.offsetWidth;
        words.classList.add('arrive');
      }
    }
  }
  function showScene(number) {
    const index = nextScene = wrap(number, scenes.length);
    for (const part of chapters) part.removeAttribute('data-waiting');
    if (index === scene) {
      one('#day-status').textContent = '';
      pending.delete(scenery);
      scenery.removeAttribute('aria-busy');
      return;
    }
    swap(scenery, scenes[index].slug, {
      // A full-height crop of a landscape can need substantially more than 100vw.
      widths: index === 0 ? [800, 1200, 1600, 2400] : [800, 1600, 2400],
      sizes: index === 0 ? 'max(100vw, calc(178svh - 142px))' : 'max(100vw, calc(134svh - 105px))',
      scene: index, x: scenes[index].x, y: scenes[index].y,
      status: one('#day-status'),
      failed: () => {
        chapters[index].removeAttribute('data-waiting');
        nextScene = scene;
        document.dispatchEvent(new Event('island:scene-error'));
      }
    }, () => { scene = index; describeDay(true); });
  }
  if (scenery) {
    chapters.forEach((button, index) => {
      let reset;
      button.addEventListener('click', e => {
        if (e.isTrusted && !reduce.matches) {
          clearTimeout(reset);
          button.classList.add('gesture');
          reset = setTimeout(() => button.classList.remove('gesture'), 900);
        }
        showScene(index);
      });
    });
    bindSteps(one('.scene-nav'), n => showScene(nextScene + n));
    bindKeys(one('.chapters'), () => scenes.length, () => chapters.indexOf(document.activeElement), index => {
      chapters[index].focus({ preventScroll: true });
      showScene(index);
    });
    bindKeys(one('.scene-nav'), () => scenes.length, () => nextScene, showScene);
    swipes(one('.day'), n => showScene(nextScene + n));
    one('#story-action').addEventListener('click', () => {
      if (scene === 1) openGallery(photoFor(scenes[1].slug));
      else openSheet(scene === 0 ? 'golf' : 'dining');
    });
  }

  function thumbnail(slug, className, action) {
    const button = document.createElement('button');
    button.className = className;
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    if (className === 'stop') {
      img.dataset.src = asset(slug + '-240');
      nearbyPhotos.watch(img);
    } else img.src = asset(slug + '-240');
    button.append(img);
    button.addEventListener('click', action);
    return button;
  }
  const stopButtons = !tour ? [] : stops.map((point, index) => {
    const button = thumbnail(point.slug, 'stop', () => visit(index, button));
    button.querySelector('img').dataset.srcset = asset(point.slug + '-240') + ' 240w, ' + asset(point.slug + '-480') + ' 480w';
    button.querySelector('img').sizes = '(max-width: 920px) 29vw, 15vw';
    button.append(document.createElement('span'));
    one('.stops').append(button);
    return button;
  });

  // Keep the marker and its whole name tappable as one control. If the camera
  // crop cuts through a destination, dock it against the appropriate edge.
  function positionPins() {
    const img = tourImage.lastElementChild;
    if (!img?.naturalWidth || !pins.children.length) return;
    const {clientWidth:w, clientHeight:h} = stage;
    if (!w || !h) return;
    const point = stops[stop], scale = Math.max(w/img.naturalWidth, h/img.naturalHeight);
    const width = img.naturalWidth * scale, height = img.naturalHeight * scale;
    const boxes = [];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const top = 10, floor = h - (one('.view-links', pins)?.offsetHeight || 0) - 26;
    const dims = point.pins.map((_, i) => pins.children[i].offsetWidth);
    point.pins.forEach(([x, y], i) => {
      const pin = pins.children[i], size = dims[i];
      const dx = x/100 * width + (w-width) * point.x;
      const dy = y/100 * height + (h-height) * point.y;
      const options = [];
      for (const reverse of [dx > w/2, dx <= w/2]) {
        const edge = reverse ? size-22 : 22;
        const left = clamp(dx-edge, 10, w-size-10);
        // A small vertical adjustment is preferable to dropping a stop entirely.
        for (const shift of [0,-54,54,-108,108,-162,162]) {
          const y0 = clamp(dy-22+shift, top, floor-44);
          if (boxes.some(b => left < b.right+7 && left+size+7 > b.left &&
            y0 < b.top+51 && y0+51 > b.top)) continue;
          options.push({left, top:y0, reverse, cost:Math.abs(left+edge-dx) + Math.abs(y0+22-dy)});
        }
      }
      const best = options.sort((a,b) => a.cost-b.cost)[0] ||
        {left:10, top:10+i*53, reverse:false};
      pin.classList.toggle('before', best.reverse);
      pin.style.left = best.left+'px';
      pin.style.top = best.top+'px';
      boxes.push({...best,right:best.left+size});
    });
  }
  function addGlimpses() {
    const links = document.createElement('div');
    links.className = 'view-links';
    links.setAttribute('role','group');
    label(links, t(stop === 5 ? paired('Inside the villa','Dentro de la villa') : paired('Related photos','Fotos relacionadas')));
    for (const [key,en,es] of glimpses[stop]) {
      const room = typeof key === 'number' ? stops[key] : null;
      const photo = room ? room.photo : photoFor(key);
      const name = t(room ? room.name : paired(en,es));
      const b = document.createElement('button');
      b.type = 'button';
      b.className = room ? 'view-link indoor' : 'view-link close-up';
      label(b, room ? t(paired('Go to ', 'Ir a ')) + name : name + ' · ' + t(paired('Open photo','Ver foto')));
      if (room) b.dataset.stop = key;
      else {
        b.setAttribute('aria-haspopup','dialog');
        b.setAttribute('aria-controls','gallery');
        b.dataset.detail = key;
      }
      const thumb = new Image(52,40);
      thumb.alt = '';
      thumb.decoding = 'async';
      thumb.fetchPriority = 'low';
      thumb.addEventListener('error', () => { thumb.hidden = true; }, {once:true});
      if (room || !lightPhotos()) thumb.src = asset(photo.slug+'-240');
      else thumb.hidden = true;
      const title = document.createElement('span');
      title.textContent = name;
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="'+(room?'#arrow':'#zoom')+'"/></svg>';
      b.prepend(thumb,title);
      b.addEventListener('click', () => room ? visit(key) : openGallery(photo,photo.category));
      links.append(b);
    }
    pins.append(links);
  }
  function describeTour() {
    const point = stops[stop];
    if (tourImage.lastElementChild) tourImage.lastElementChild.alt = t(point.photo);
    one('.tour-caption strong').textContent = t(point.name);
    one('.tour-caption span').textContent = t(paired('View ', 'Vista ')) + (stop + 1) + t(paired(' of 6', ' de 6'));
    stopButtons.forEach((el, i) => {
      one('span', el).textContent = t(stops[i].name);
      pressed(el, i === stop);
    });
    pins.replaceChildren();
    if (!tourImage.lastElementChild) return;
    point.pins.forEach(([, , target]) => {
      const pin = document.createElement('button');
      pin.className = 'hotspot';
      pin.type = 'button';
      pin.dataset.stop = target;
      const name = t(stops[target].name);
      label(pin, t(paired('Go to ', 'Ir a ')) + name);
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const use = document.createElementNS(icon.namespaceURI, 'use');
      use.setAttribute('href', '#plus');
      icon.setAttribute('aria-hidden', 'true');
      icon.append(use);
      const tag = document.createElement('span');
      tag.textContent = name;
      pin.append(icon, tag);
      pin.addEventListener('click', () => visit(target));
      pins.append(pin);
    });
    addGlimpses();
    positionPins();
  }
  // Keep both the new view and the control that selected it in sight.
  function frameTour(control) {
    const photo = stage.getBoundingClientRect();
    const top = one('.masthead').getBoundingClientRect().bottom + 8;
    const bottom = control.getBoundingClientRect().bottom;
    // On a short desktop the full photo and thumbnail row cannot both fit.
    // Keep the top row of photo links clear of the sticky masthead.
    if (photo.top < top - 2 || (bottom > innerHeight && photo.top > top)) {
      scrollBy({top: photo.top - top, behavior:reduce.matches ? 'instant' : 'smooth'});
    }
  }
  function visit(n, control) {
    if (control) frameTour(control);
    const index = nextStop = wrap(n, stops.length);
    const item = stops[index];
    swap(tourImage, item.slug, {
      widths: [480, 800, 1600, 2400],
      sizes: '(max-width: 760px) 140vw, 100vw',
      x: item.x, y: item.y,
      status: one('#tour-status'),
      failed: () => { nextStop = stop; }
    }, () => {
      const moveFocus = pins.contains(document.activeElement);
      const previous = stop;
      stop = index;
      describeTour();
      if (moveFocus) (one('[data-stop="'+previous+'"]', pins) || one('.hotspot', pins))?.focus({preventScroll:true});
    });
  }
  if (tour) {
    new ResizeObserver(positionPins).observe(stage);
    // A density change can swap an image without resizing its containing stage.
    tourImage.addEventListener('load', positionPins, true);
    const nearby = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        nearby.disconnect();
        if (!tourImage.lastElementChild && !pending.has(tourImage)) visit(stop);
      }
    }, { rootMargin: '52px' });
    nearby.observe(stage);
    bindSteps(tour, n => visit(nextStop + n, one('.tour-tools')));
    bindKeys(tour, () => stops.length, () => nextStop, (n, target) => {
      if (target.closest('.stop')) stopButtons[n].focus({ preventScroll: true });
      visit(n, target.closest('.stop') ? stopButtons[n] : one('.tour-tools'));
    });
    swipes(stage, n => visit(nextStop + n));
  }

  const sheets = {
    golf: {
      photo: 'black-pearl-fairway-hills',
      kicker: paired('Morning · Pristine Bay', 'Mañana · Pristine Bay'),
      title: paired('Black Pearl Golf Course', 'Campo de golf Black Pearl'),
      main: paired('Play nine or eighteen holes on Pete Dye’s course in the hills of Pristine Bay, overlooking the Caribbean.',
                   'Juega nueve o dieciocho hoyos con vistas al Caribe en el campo que diseñó Pete Dye en las colinas de Pristine Bay.'),
      note: paired('Book golf separately with Black Pearl. Ask the club about tee times, green fees and club rentals.',
                   'El golf se reserva por separado con Black Pearl. Consulta los horarios de salida, las tarifas y el alquiler de palos.'),
      action: paired('Golf course photos', 'Fotos del campo'),
      go: () => openGallery(photoFor('black-pearl-fairway'), 'location')
    },
    dining: {
      photo: 'poolside-dining',
      kicker: paired('Evening · Roatán', 'Noche · Roatán'),
      title: paired('Where to eat', 'Dónde comer'),
      main: paired('Try Palapa for breakfast by the sea and The Forge for dinner. Both are at Las Verandas. In West End, look for a table along the waterfront.',
                   'En Las Verandas puedes desayunar junto al mar en Palapa y cenar en The Forge. En West End encontrarás restaurantes frente al mar.'),
      note: paired('Ask the restaurant about hours and reservations. Prefer to stay in? The terrace in the photo is at 1111 Pearl Court.',
                   'Consulta los horarios y las reservas con el restaurante. ¿Prefieres cenar en casa? La terraza de la foto está en 1111 Pearl Court.'),
      action: paired('Villa terrace photos', 'Fotos de la terraza'),
      go: () => openGallery(photoFor('poolside-dining'), 'outdoor')
    },
  };
  function describeSheet() {
    const data = sheets[sheet];
    const image = one('.detail-photo');
    if (data.photo === 'poolside-dining' || data.photo === 'black-pearl-fairway-hills') {
      image.sizes = '(max-width: 700px) 94vw, 425px';
      image.srcset = responsiveSources(asset(data.photo + '-480') + ' 480w, ' + asset(data.photo + '-800') + ' 800w, ' + asset(data.photo + '-1600') + ' 1600w');
    } else {
      image.removeAttribute('srcset');
    }
    image.src = asset(data.photo + '-800');
    image.alt = t(photoFor(data.photo));
    one('#detail-kicker').textContent = t(data.kicker);
    one('#detail-title').textContent = t(data.title);
    one('#detail-main').textContent = t(data.main);
    one('#detail-note').textContent = t(data.note);
    one('.course-actions').hidden = sheet !== 'golf';
    one('.dining-actions').hidden = sheet !== 'dining';
    one('#detail-action').hidden = !data.action;
    if (data.action) one('#detail-action span').textContent = t(data.action);
  }
  // Each open panel occupies one history entry. A choice inside the menu
  // replaces that entry, so Back never leaves a second overlay in the way.
  let panelReturn = null;
  function enterPanel(url) {
    // A dialog can already be closed while its native close event is queued.
    // Reuse that gallery entry instead of putting a ghost photo behind the new one.
    const replace = menu.open || details.open || (location.hash === '#gallery' && !gallery.open);
    const current = {...history.state, lastScene:scene};
    if (!replace) history.replaceState({...current, beforeDates:scrollY}, '');
    history[replace ? 'replaceState' : 'pushState']({
      openedPanel: !replace || !!current.openedPanel, lastScene:scene
    }, '', url);
  }
  function leavePanel() {
    // A shared link has no underlying entry in this tab. Dismissing it
    // should always reveal the local guide, even when coming from elsewhere.
    if (!history.state?.openedPanel) {
      const addr = new URL(location.href);
      addr.hash = '';
      addr.searchParams.delete('space');
      addr.searchParams.delete('photo');
      history.replaceState({lastScene:scene}, '', addr);
      return;
    }
    const code = lang;
    const returning = panelReturn = {};
    // Back is asynchronous. Finish the old traversal before starting another
    // gallery, otherwise the incoming #rooms entry closes the new photo.
    window.addEventListener('popstate', () => {
      if (panelReturn !== returning) return;
      panelReturn = null;
      if (lang !== code) language(code);
      returning.reopen?.();
    }, { once:true });
    history.back();
  }
  function openSheet(kind, remember = true) {
    if (remember) enterPanel('#guide/' + kind);
    if (menu.open) menu.close();
    sheet = kind;
    describeSheet();
    if (!details.open) details.showModal();
    details.scrollTop = 0;
  }
  one('#detail-action').addEventListener('click', () => {
    sheets[sheet].go();
  });
  one('.hamburger').addEventListener('click', () => {
    enterPanel('#menu');
    menu.showModal();
  });
  menu.addEventListener('close', () => {
    if (!menu.open && location.hash === '#menu') leavePanel();
  });
  details.addEventListener('close', () => {
    if (!details.open && location.hash === '#guide/' + sheet) leavePanel();
  });
  all('a:not([href="#live-calendar"])', menu).forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    location.replace(link.href);
  }));
  all('dialog:not(#map-room)').forEach(dialog => {
    one('.close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  });

  // The gallery stays in this page, including its filter, focus and language.
  let requestedPhoto = 0;
  const zoom = one('.zoom');
  function setZoom(enlarged) {
    const image = galleryImage.lastElementChild;
    if (enlarged && image && currentPhoto) {
      // Keep the visible preview in place while its production original decodes.
      const big = asset(currentPhoto.slug);
      if (image.dataset.full !== big) {
        image.dataset.full = big;
        const original = new Image();
        original.src = big;
        original.decode().then(() => {
          if (image !== galleryImage.lastElementChild || !viewer.classList.contains('enlarged')) {
            delete image.dataset.full;
            return;
          }
          image.src = big;
          image.removeAttribute('srcset');
          image.removeAttribute('sizes');
        }).catch(() => { delete image.dataset.full; });
      }
    }
    viewer.classList.toggle('enlarged', enlarged);
    pressed(zoom, enlarged);
    label(zoom, enlarged ? t(paired('Zoom out', 'Reducir')) : t(paired('Zoom in', 'Ampliar')));
    one('use', zoom).setAttribute('href', enlarged ? '#shrink' : '#zoom');
    const pan = one('.pan');
    pan.tabIndex = enlarged ? 0 : -1;
    pan.scrollLeft = enlarged ? pan.clientWidth / 2 : 0;
    pan.scrollTop = enlarged ? pan.clientHeight / 2 : 0;
  }
  function options(group) {
    filter.replaceChildren();
    Object.entries(groups).forEach(([id, name]) => {
      const count = villaPhotos.filter(p => id === 'all' || p.category === id).length;
      filter.add(new Option(t(name) + ' (' + count + ')', id));
    });
    filter.value = group;
  }
  function describePhoto() {
    const index = selection.indexOf(currentPhoto);
    if (gallery.open && location.hash === '#gallery' && index >= 0) history.replaceState(history.state, '', galleryURL(currentPhoto, filter.value));
    if (index < 0) return;
    const image = galleryImage.lastElementChild;
    if (image) image.alt = t(currentPhoto);
    one('.photo-label p').textContent = t(currentPhoto);
    one('.photo-label span').textContent = two(index + 1) + ' / ' + two(selection.length);
    Array.from(strip.children).forEach((button, i) => {
      label(button, (i + 1) + '. ' + t(selection[i]));
      pressed(button, index === i);
      button.tabIndex = i === index ? 0 : -1;
    });
    const thumb = strip.children[index];
    if (thumb) {
      const gap = thumb.getBoundingClientRect().left - strip.getBoundingClientRect().left;
      if (gap < 6 || gap + thumb.offsetWidth > strip.clientWidth - 6) {
        strip.scrollLeft += gap - (strip.clientWidth - thumb.offsetWidth) / 2;
      }
    }
  }
  function showPhoto(index) {
    const target = requestedPhoto = wrap(index, selection.length);
    const photo = selection[target];
    setZoom(false);
    swap(galleryImage, photo.slug, {
      widths: [800, 1600, 2400],
      sizes: 'min(100vw, 160svh)',
      status: one('.photo-label p'),
      failed: () => { requestedPhoto = Math.max(0, selection.indexOf(currentPhoto)); }
    }, () => {
      currentPhoto = photo;
      describePhoto();
      if (strip.contains(document.activeElement)) strip.children[target].focus({ preventScroll: true });
    });
  }
  function filterGallery(group, selected) {
    selection = villaPhotos.filter(p => group === 'all' || p.category === group);
    strip.replaceChildren(...selection.map((p, i) => {
      const thumb = thumbnail(p.slug, 'thumbnail', () => showPhoto(i));
      label(thumb, t(p));
      thumb.tabIndex = -1;
      return thumb;
    }));
    showPhoto(Math.max(0, selection.indexOf(selected)));
  }
  // A history traversal back to #villa can refocus the section after the
  // dialog has already restored its opener. Repair only that lost focus.
  function returnToTour(opener) {
    const restore = () => requestAnimationFrame(() => {
      const target = opener.isConnected ? opener : all('.view-link', pins)
        .find(b => b.dataset.detail === opener.dataset.detail);
      if (!target || one('dialog[open]') ||
          ![document.body, one('#villa'), target].includes(document.activeElement)) return;
      target.focus({ preventScroll:true });
      const box = target.getBoundingClientRect();
      const top = one('.masthead').getBoundingClientRect().bottom + 8;
      const move = box.top < top ? box.top - top : Math.max(0, box.bottom - innerHeight + 8);
      if (move) scrollBy({top:move, behavior:'instant'});
    });
    if (location.hash === '#gallery' && history.state?.openedPanel)
      window.addEventListener('popstate', restore, { once:true });
    else restore();
  }
  function openGallery(photo, group = 'all', remember = true, opener = document.activeElement) {
    if (remember && panelReturn) {
      panelReturn.reopen = () => {
        if (one('dialog[open]')) return;
        if (opener?.isConnected) opener.focus({ preventScroll:true });
        openGallery(photo, group, true, opener);
      };
      return;
    }
    if (remember && tour?.contains(opener))
      gallery.addEventListener('close', () => returnToTour(opener), { once:true });
    if (remember) enterPanel(galleryURL(photo, group));
    if (menu.open) menu.close();
    if (details.open) details.close();
    options(group);
    if (!gallery.open) gallery.showModal();
    filterGallery(group, photo);
  }
  gallery.addEventListener('close', () => {
    if (gallery.open) return;
    if (location.hash === '#gallery') leavePanel();
    pending.delete(galleryImage);
    galleryImage.replaceChildren();
    strip.replaceChildren();
    setZoom(false);
  });
  filter.addEventListener('change', () => filterGallery(filter.value, currentPhoto));
  zoom.addEventListener('click', () => setZoom(!viewer.classList.contains('enlarged')));
  all('[data-photos]').forEach(btn => btn.addEventListener('click', () => openGallery(stops[stop].photo)));
  bindSteps(viewer, n => showPhoto(requestedPhoto + n));
  bindKeys(gallery, () => selection.length, () => requestedPhoto, showPhoto);
  swipes(viewer, n => showPhoto(requestedPhoto + n));

  // The language lives in the path. The photo belongs to the history entry.
  const paths = {"home":"","villa":"villa-and-amenities/","bay":"pristine-bay-vacation-rental/","island":"roatan-golf-and-diving/"};
  const page = document.documentElement.dataset.current;
  // Google Maps can add its own history entries once a route resolves.
  // Keep the guide open on desktop. Phones retain the direct app-capable URL.
  const desktopRoutes = matchMedia('(min-width: 960px) and (hover: hover) and (pointer: fine)');
  const routeLinks = all('a[href^="https://www.google.com/maps/dir/"]');
  function routeMode() {
    for (const link of routeLinks) {
      const external = desktopRoutes.matches;
      const message = t(paired('Google Maps opens in a new tab', 'Google Maps se abre en otra pestaña'));
      if (external) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.title = message;
        let note = one('.route-note',link);
        if (!note) {
          note = document.createElement('span');
          note.className = 'route-note';
          link.querySelector('svg').before(note);
        }
        note.textContent = t(paired(' (new tab)', ' (otra pestaña)'));
      } else {
        link.removeAttribute('target');
        link.removeAttribute('title');
        one('.route-note',link)?.remove();
      }
    }
  }
  desktopRoutes.addEventListener('change', routeMode);
  const translations = all('[data-alt]').map(img => [img, paired(img.dataset.englishAlt ?? img.alt, img.dataset.alt)]);
  const localPath = route => (lang === 'es' ? '/es/' : '/') + paths[route];
  function syncLanguage() {
    const html = document.documentElement;
    document.title = t(paired(html.dataset.titleEn, html.dataset.titleEs)) + ' · 1111 Pearl Court';
    routeMode();
    const addr = new URL(location.href);
    addr.pathname = localPath(page);
    addr.searchParams.delete('lang');
    if (addr.href !== location.href) history.replaceState(history.state, '', addr);
    all('a[data-page]').forEach(a => { a.href = localPath(a.dataset.page) + a.hash; });
    translations.forEach(([img, text]) => { img.alt = t(text); });
    all('video').forEach(v => {
      Array.from(v.textTracks).forEach(track => { track.mode = track.language === lang ? 'showing' : 'disabled'; });
    });
    const frame = one('#live-calendar iframe');
    frame.title = t(paired('Lodgix availability for 1111 Pearl Court', frame.dataset.frame));
    nameCalendar();
    document.dispatchEvent(new Event('island:language'));
  }
  function galleryURL(photo, group) {
    const addr = new URL(location.href);
    addr.hash = 'gallery';
    addr.searchParams.set('space', group);
    addr.searchParams.set('photo', photo.slug);
    return addr;
  }
  function restoreRoute() {
    const u = new URL(location.href);
    const guide = scenery && /^#guide\/(golf|dining)$/.exec(u.hash);
    if (menu.open && u.hash !== '#menu') menu.close();
    if (details.open && !guide) details.close();
    if (u.hash === '#menu' && !menu.open) menu.showModal();
    if (guide) {
      openSheet(guide[1], false);
      showScene(guide[1] === 'dining' ? 2 : 0);
    }
    if (u.hash === '#gallery') {
      const group = Object.hasOwn(groups, u.searchParams.get('space')) ? u.searchParams.get('space') : 'all';
      const photo = photoFor(u.searchParams.get('photo')) || villaPhotos.find(p => p.category === group) || stops[stop].photo;
      openGallery(photo, group, false);
    } else if (gallery.open) {
      gallery.close();
    }
    if (page === 'home' && ['#activities','#explore'].includes(u.hash)) {
      location.replace(localPath(u.hash === '#activities' ? 'island' : 'bay') + u.hash);
    }
  }
  window.addEventListener('popstate', () => {
    // Close the old overlay before translation can write its photo into the previous entry.
    if (gallery.open && location.hash !== '#gallery') gallery.close();
    const code = location.pathname.startsWith('/es/') ? 'es' : 'en';
    if (lang !== code) language(code);
    restoreRoute();
  });
  const bedroom = one('.print[data-photo]');
  if (bedroom) bedroom.href = '?space=primary&photo=primary-bedroom-wide#gallery';
  all('[data-group]').forEach(a => a.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openGallery(photoFor(a.dataset.photo), a.dataset.group);
  }));
  const roomTabs = all('.room-tabs button');
  function chooseRoom(index) {
    roomTabs.forEach((btn, i) => {
      pressed(btn, i === index);
      document.getElementById(btn.getAttribute('aria-controls')).hidden = i !== index;
    });
  }
  if (roomTabs.length) {
    roomTabs.forEach((btn, i) => btn.addEventListener('click', () => chooseRoom(i)));
    swipes(one('.room-area'), step => {
      const current = roomTabs.findIndex(btn => btn.getAttribute('aria-pressed') === 'true');
      chooseRoom(wrap(current + step, roomTabs.length));
    });
    bindKeys(one('.room-tabs'), () => roomTabs.length, () => roomTabs.indexOf(document.activeElement), i => {
      roomTabs[i].focus({ preventScroll: true });
      chooseRoom(i);
    });
  }

  const calendar = one('#live-calendar');
  const toggle = one('.calendar-toggle');
  let bookingFrame = one('iframe', calendar);
  // Embed only Lodgix's single-property date picker. The manager link is
  // native page navigation, outside the cross-origin booking document.
  const bookingOrigin = 'https://www.lodgix.com';
  let lastWidth = 0;
  let pickerLanguage, pickerObserver, providerReady;
  function fitDays() {
    if (calendar.hidden || !bookingFrame.contentWindow) return;
    // Its seven columns sit inside an 8px margin on either side. Lodgix
    // validates the sender against the origin-only referrer on this frame.
    const width = Math.min(556, Math.floor((bookingFrame.clientWidth - 16) / 7) * 7);
    if (width > 0 && width !== lastWidth) {
      lastWidth = width;
      bookingFrame.contentWindow.postMessage('width=' + width, bookingOrigin);
    }
  }
  function refitDays() {
    lastWidth = 0;
    fitDays();
  }
  function loadBookingCalendar() {
    const locale = document.documentElement.lang.split('-')[0];
    if (pickerLanguage === locale) return fitDays();
    const picker = new URL('/booking-calendar/websites/23844/properties/82207/', bookingOrigin);
    picker.searchParams.set('iframe', bookingFrame.id);
    picker.searchParams.set('v', '9');
    picker.searchParams.set('lang', locale);
    if (!pickerLanguage) {
      window.addEventListener('message', onPickerMessage);
      if ('ResizeObserver' in window) pickerObserver = new ResizeObserver(fitDays);
      else window.addEventListener('resize', fitDays);
    }
    // Recreate the child on a cold history load or language change. A restored
    // subframe can ignore the host width. Keep the live one on warm Back.
    if (pickerLanguage || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
      pickerObserver?.disconnect();
      const fresh = bookingFrame.cloneNode(false);
      fresh.removeAttribute('src');
      fresh.style.removeProperty('height');
      bookingFrame.replaceWith(fresh);
      bookingFrame = fresh;
    }
    pickerLanguage = locale;
    providerReady = false;
    bookingFrame.addEventListener('load', refitDays);
    pickerObserver?.observe(bookingFrame);
    bookingFrame.src = picker.href;
  }

  // Accept the provider's sizing protocol only from the actual date picker.
  function onPickerMessage(event) {
    if (event.origin !== bookingOrigin || event.source !== bookingFrame.contentWindow ||
        typeof event.data !== 'string') return;
    const [id, field, value] = event.data.split(',');
    if (id !== bookingFrame.id) return;
    if (field === 'height' && Number.isFinite(Number(value))) {
      bookingFrame.style.height = Math.max(680, Math.min(3200, Number(value) + 16)) + 'px';
    } else if (field === '_ga') {
      // No cross-domain analytics identifier is shared.
      bookingFrame.contentWindow.postMessage('_ga=', bookingOrigin);
    } else return;
    if (!providerReady) {
      providerReady = true;
      refitDays();
    }
  }
  function nameCalendar() {
    one('span', toggle).textContent = calendar.hidden ? t(paired('View calendar', 'Ver calendario')) : t(paired('Hide the calendar', 'Ocultar el calendario'));
  }
  function setCalendar(open) {
    calendar.hidden = !open;
    calendar.inert = !open;
    if (!open && location.hash === '#live-calendar') history.replaceState(history.state, '', '#book');
    toggle.setAttribute('aria-expanded', String(open));
    nameCalendar();
    if (open) loadBookingCalendar();
  }
  function viewDates() {
    if (location.hash !== '#live-calendar') {
      if (menu.open) {
        history.replaceState({lastScene:scene}, '', '#live-calendar');
        menu.close();
      } else {
        history.replaceState({...history.state, beforeDates:scrollY}, '');
        history.pushState({lastScene:scene}, '', '#live-calendar');
      }
    }
    setCalendar(true);
    calendar.focus({preventScroll:true});
    calendar.scrollIntoView({behavior:'instant', block:'start'});
  }
  toggle.addEventListener('click', () => {
    if (calendar.hidden) viewDates();
    else setCalendar(false);
  });
  // Without scripting this link lands on #book and its ordinary Lodgix link.
  one('.top-dates').href = '#live-calendar';
  all('a[href="#live-calendar"]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    viewDates();
  }));
  setCalendar(location.hash === '#live-calendar');
  // Make the standalone link usable immediately while the embedded dates load.
  if (!calendar.hidden) calendar.scrollIntoView({behavior:'instant', block:'start'});
  window.addEventListener('popstate', () => {
    const wasOpen = !calendar.hidden;
    const restoreY = history.state?.beforeDates;
    setCalendar(location.hash === '#live-calendar');
    // Fragment restoration can run before the previously collapsed frame has layout.
    requestAnimationFrame(() => {
      if (location.hash === '#live-calendar' && !calendar.hidden) {
        calendar.scrollIntoView({behavior:'instant', block:'start'});
      } else if (calendar.hidden && wasOpen && Number.isFinite(restoreY)) {
        scrollTo({top:restoreY, behavior:'instant'});
      }
    });
  });
  one('.close-calendar').addEventListener('click', () => {
    toggle.click();
    toggle.focus({ preventScroll: true });
    one('#book').scrollIntoView({ block: 'start' });
  });

  function language(code) {
    lang = code.split('-')[0];
    document.documentElement.lang = lang;
    const manager = one('.manager-credit');
    if (manager) manager.firstChild.nodeValue = lang === 'es' ? 'ADMINISTRADO POR ' : 'MANAGED BY ';

    strings.forEach(([el, translation]) => { el.textContent = t(translation); });
    labels.forEach(([el, translation]) => { label(el, t(translation)); });
    one('.quick-lang').title = lang === 'en' ? 'Switch to Spanish' : 'Cambiar a inglés';
    all('[data-switch]').forEach(el => {
      el.lang = lang === 'en' ? 'es' : 'en';
      el.textContent = lang === 'en' ? 'Español' : 'English';
      if (el.matches('a')) {
        el.hreflang = el.lang;
        el.href = (el.lang === 'es' ? '/es/' : '/') + paths[page];
      }
    });
    if (scenery) {
      describeDay();
      one('#day-status').textContent = '';
    }
    if (tour) describeTour();
    syncLanguage();
    if (!calendar.hidden) loadBookingCalendar();
    if (details.open) describeSheet();
    if (gallery.open && location.hash === '#gallery') {
      options(filter.value);
      describePhoto();
      label(zoom, viewer.classList.contains('enlarged') ? t(paired('Zoom out', 'Reducir')) : t(paired('Zoom in', 'Ampliar')));
    }
  }
  // Save the guest's place before following a link. Replacing the entry in
  // pagehide loses the browser's scroll position on a cold history traversal.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.altKey ||
        event.ctrlKey || event.shiftKey || link.closest('dialog') || link.target || link.download) return;
    const url = new URL(link.href);
    if (url.origin === location.origin && url.pathname === location.pathname) return;
    const section = link.closest('[id]');
    if (!section || !section.id || section.id === 'day') return;
    const fromLink = {section:section.id, index:all('a[href]',section).indexOf(link),
      y:link.getBoundingClientRect().top, hash:location.hash};
    history.replaceState({...history.state, lastScene:scene, fromLink}, '');
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted && scenery && scenes[history.state?.lastScene]) showScene(history.state.lastScene);
    if (!event.persisted && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') return;
    if (!calendar.hidden) refitDays();
    const mark = history.state?.fromLink;
    const owner = mark?.hash === location.hash && document.getElementById(mark.section);
    const link = owner && all('a[href]',owner)[mark.index];
    const anchor = link || (['#book','#contact'].includes(location.hash) && one(location.hash));
    if (!anchor) return;
    requestAnimationFrame(() => {
      if (!anchor.getClientRects().length || one('dialog[open]')) return;
      if (location.hash === '#live-calendar') {
        if (calendar.hidden || !link || !calendar.contains(link)) return;
        if (document.activeElement === document.body) link.focus({preventScroll:true});
        return;
      }
      const box = anchor.getBoundingClientRect();
      const bar = one('.masthead').getBoundingClientRect().bottom + 8;
      if (box.bottom <= bar || box.top >= innerHeight || (link && (box.top < bar || box.bottom > innerHeight))) {
        const target = link ? Math.max(bar, Math.min(mark.y, innerHeight - box.height - 12)) : bar;
        scrollBy({top:box.top - target, behavior:'instant'});
      }
      if (link && document.activeElement === document.body) link.focus({preventScroll:true});
    });
  });
  all('[data-switch]').forEach(el => el.addEventListener('click', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    language(lang === 'en' ? 'es' : 'en');
  }));
  language(new URLSearchParams(location.search).get('lang') === 'es' ? 'es' : document.documentElement.lang);
  restoreRoute();
  document.documentElement.classList.add('stay-ready');
  return {enter:enterPanel, leave:leavePanel};
})();
