'use strict';

// Enhance only after JS has loaded. The native controls remain the fallback.
(() => {
  const players = [...document.querySelectorAll('.island-film video')];
  // A portrait player needs to be in view before its first spoken words.
  function frameVideo(video) {
    const rect = video.getBoundingClientRect();
    const bar = document.querySelector('.masthead').getBoundingClientRect();
    if (rect.top < bar.bottom || rect.bottom > window.innerHeight) {
      video.scrollIntoView({behavior:'instant', block:'center'});
    }
  }
  document.querySelector('.film-link')?.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const first = players[0];
    if (!first) return;
    event.preventDefault();
    if (location.hash !== '#films') location.hash = 'films';
    document.getElementById('films').scrollIntoView({behavior:'instant', block:'start'});
    frameVideo(first);
    if (!first.paused) return;
    const button = first.closest('.island-film').querySelector('.film-play');
    if (!button.hidden) button.click();
    else first.play().catch(() => { first.controls = true; });
  });
  // Do not leave the film playing when a guest leaves its section via Back.
  window.addEventListener('hashchange', () => {
    if (location.hash !== '#films') players.forEach(video => video.pause());
  });
  window.addEventListener('pagehide', () => players.forEach(video => video.pause()));
  for (const video of players) {
    const shell = video.closest('.island-film');
    const play = shell.querySelector('.film-play');
    const error = shell.querySelector('.film-error');
    const show = () => {
      error.hidden = true;
      play.hidden = false;
      video.controls = false;
      video.tabIndex = -1;
    };
    const fallback = () => {
      play.hidden = true;
      video.controls = true;
      video.tabIndex = 0;
      error.hidden = false;
    };
    // Restore the same cover on replay, including the keyboard focus target.
    video.addEventListener('ended', () => {
      const focused = document.activeElement === video;
      show();
      if (focused) play.focus({preventScroll:true});
    });
    video.addEventListener('error', fallback);
    video.querySelector('source').addEventListener('error', fallback);
    video.addEventListener('play', () => {
      for (const other of players) if (other !== video && !other.paused) other.pause();
      play.hidden = true;
      error.hidden = true;
      video.controls = true;
      video.tabIndex = 0;
    });
    play.addEventListener('click', () => {
      video.controls = true;
      video.tabIndex = 0;
      play.hidden = true;
      if (video.ended) video.currentTime = 0;
      frameVideo(video);
      video.focus({preventScroll:true});
      video.play().catch(error => {
        if (error.name !== 'AbortError') fallback();
      });
    });
    if (video.error) fallback();
    else if (video.paused && !video.currentTime) show();
  }
})();
