'use strict';
// Loaded only by the separately generated launch files. All alternate URLs
// already exist in HTML for crawlers and for guests without JavaScript.
(() => {
  const catalog = document.getElementById('localized-head');
  if (catalog) {
    const pages = JSON.parse(catalog.textContent);
    const sync = () => {
      const p = pages[document.documentElement.lang];
      if (!p) return;
      document.querySelector('link[rel="canonical"]').href = p.url;
      for (const [key,value] of Object.entries(p.meta)) {
        const tag = document.querySelector('meta[name="' + key + '"],meta[property="' + key + '"]');
        if (tag) tag.content = value;
      }
      document.querySelector('script[type="application/ld+json"]').textContent = JSON.stringify(p.ld);
    };
    document.addEventListener('island:language',sync);
    // Persist only a guest's explicit choice, including switches inside a dialog.
    document.addEventListener('click', event => {
      if (!event.target.closest('[data-switch]') || event.button ||
          event.altKey || event.shiftKey || event.ctrlKey || event.metaKey) return;
      try {
        localStorage.setItem('stay-pristine-bay-language',document.documentElement.lang.split('-')[0]);
      } catch { /* The links work without storage. */ }
    });
    sync();
  }

  // Existing analytics are for production traffic only. No personal details,
  // calendar selections, coordinates or Google queries are attached.
  if (location.origin !== 'https://staypristinebay.com') return;
  const beacon = document.createElement('script');
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.setAttribute('data-cf-beacon',document.currentScript.dataset.cfBeacon);
  document.head.append(beacon);
  function record(name) {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden','true');
    frame.src = '/analytics-events/' + name + '/';
    document.body.append(frame);
    setTimeout(() => frame.remove(),15000);
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented) return;
    if (link.hostname === 'www.lodgix.com') record('booking-page-open');
    if (link.hostname === 'www.roatanpropertymanagement.com') record('property-manager-click');
  });
  const sections = {'#book':'book','#live-calendar':'book','#gallery':'gallery','#explore':'explore','#activities':'activities','#day':'home'};
  let last;
  const section = () => {
    const key = sections[location.hash];
    if (key && key !== last) record('section-' + key);
    last = key;
  };
  // The enhanced calendar and gallery use pushState without hashchange.
  new MutationObserver(section).observe(document.querySelector('#live-calendar') || document.body,
    {attributes:true,attributeFilter:['hidden']});
  const gallery = document.querySelector('#gallery');
  if (gallery) new MutationObserver(section).observe(gallery,{attributes:true,attributeFilter:['open']});
  addEventListener('hashchange',section);
  addEventListener('popstate',section);
  section();
})();
