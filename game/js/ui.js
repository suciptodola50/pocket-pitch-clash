// ui.js - DOM scoreboard, banners and screens
const UI = (() => {
  let els = {};
  function init() {
    els = {
      redScore: document.getElementById('red-score'),
      blueScore: document.getElementById('blue-score'),
      clock: document.getElementById('clock'),
      stamina: document.getElementById('stamina-fill'),
      banner: document.getElementById('banner'),
      title: document.getElementById('title-screen'),
      full: document.getElementById('fulltime-screen'),
      fullText: document.getElementById('fulltime-text'),
      flashMsg: document.getElementById('flash'),
      muteBtn: document.getElementById('mute-btn'),
      paused: document.getElementById('paused-label'),
    };
  }
  function formatClock(secondsLeft) {
    const s = Math.max(0, Math.ceil(secondsLeft));
    const played = 180 - s;
    const mm = String(Math.floor(played / 60)).padStart(2, '0');
    const ss = String(played % 60).padStart(2, '0');
    return mm + ':' + ss;
  }
  function sync(match) {
    if (!els.redScore) return;
    els.redScore.textContent = String(match.score.red);
    els.blueScore.textContent = String(match.score.blue);
    els.clock.textContent = formatClock(match.clock);
    const active = match.active;
    els.stamina.style.width = (active ? Math.round(active.stamina) : 100) + '%';
    els.muteBtn.textContent = Sound.muted ? '🔇 SOUND OFF' : '🔊 SOUND ON';
  }
  function showBanner(text, color) {
    els.banner.textContent = text;
    els.banner.style.color = color || '#fde047';
    els.banner.classList.add('show');
  }
  function hideBanner() { els.banner.classList.remove('show'); }
  function flash(text) {
    els.flashMsg.textContent = text;
    els.flashMsg.classList.add('show');
    setTimeout(() => els.flashMsg.classList.remove('show'), 900);
  }
  function showTitle() { els.title.classList.add('show'); els.full.classList.remove('show'); }
  function hideScreens() { els.title.classList.remove('show'); els.full.classList.remove('show'); }
  function showFulltime(match) {
    hideScreens();
    const result = match.score.red > match.score.blue ? 'CORAL REDS WIN!' :
      match.score.blue > match.score.red ? 'AZURE BLUES WIN!' : 'IT ENDS LEVEL!';
    els.fullText.textContent = 'FULL TIME — ' + result + '  ' + match.score.red + ' - ' + match.score.blue;
    els.full.classList.add('show');
  }
  function setPaused(v) { els.paused.style.display = v ? 'block' : 'none'; }
  return { init, sync, showBanner, hideBanner, flash, showTitle, hideScreens, showFulltime, setPaused };
})();
