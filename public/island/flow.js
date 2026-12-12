'use strict';
// A short swell when the tide enters the viewport or the guest changes the time of day.
// The plain, painted SVG is the reduced-motion and no-script version.
(() => {
  const bar = document.querySelector('.masthead');
  const shore = document.querySelector('.day .shore');
  const curves = Array.from(shore.querySelectorAll('path'));
  const still = curves.map(path => path.getAttribute('d'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame, until, lastPaint = 0, visible = false, offset = 0;
  const atSea = () => bar.classList.toggle('underway', scrollY > 45);
  function rest() {
    cancelAnimationFrame(frame);
    frame = 0;
    curves.forEach((p, i) => p.setAttribute('d', still[i]));
  }
  function paint(time) {
    if (time >= until || !visible || reduced.matches || document.hidden) return rest();
    // The slow shore moves only a few pixels per frame.
    if (time - lastPaint < 31) { frame = requestAnimationFrame(paint); return; }
    lastPaint = time;
    const strength = Math.min(1, (until - time) / 1500);
    const t = time * .0016 + offset;
    const crest = (phase, height) => Math.round(Math.sin(phase) * height * strength);
    curves[0].setAttribute('d', 'M0 ' + (55+crest(t,23)) + 'C400 ' + (190+crest(t+1,85)) + ' 790 ' + (-40+crest(t+2,85)) + ' 1290 ' + (66+crest(t+3,38)) + 'Q1470 104 1600 ' + (35+crest(t+4,25)) + 'V145H0Z');
    curves[1].setAttribute('d', 'M0 ' + (88+crest(t+2,28)) + 'C490 ' + (-20+crest(t+3,78)) + ' 852 ' + (184+crest(t+4,68)) + ' 1285 ' + (63+crest(t+5,34)) + 'Q1495 12 1600 ' + (30+crest(t+6,18)) + 'V145H0Z');
    curves[2].setAttribute('d', 'M0 ' + (72+crest(t+5,22)) + 'C389 ' + (199+crest(t,43)) + ' 718 ' + (17+crest(t+1,77)) + ' 1140 ' + (85+crest(t+2,19)) + 'Q1460 ' + (131+crest(t+3,20)) + ' 1600 ' + (47+crest(t+4,29)) + 'V146H0Z');
    frame = requestAnimationFrame(paint);
  }
  function swell() {
    if (reduced.matches || !visible || document.hidden) return;
    until = performance.now() + 4400;
    if (!frame) frame = requestAnimationFrame(paint);
  }
  atSea();
  window.addEventListener('pageshow', atSea);
  window.addEventListener('scroll', () => {
    atSea();
    if (visible && !reduced.matches) {
      offset = Math.min(3, scrollY / 245);
      swell();
    }
  }, {passive:true});
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) swell();
    else rest();
  }).observe(shore);
  document.addEventListener('visibilitychange', () => document.hidden ? rest() : swell());
  document.addEventListener('island:scene', swell);
  reduced.addEventListener('change', () => reduced.matches ? rest() : swell());
})();
