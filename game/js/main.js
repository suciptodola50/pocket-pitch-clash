// main.js - boot, game loop and drawing for Pocket Pitch
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const match = Match.create();
  let last = performance.now();

  UI.init();
  UI.showTitle();

  function startGame() {
    Sound.click();
    UI.hideScreens();
    Match.start(match);
  }
  document.getElementById('play-btn').addEventListener('click', startGame);
  document.getElementById('again-btn').addEventListener('click', startGame);
  document.getElementById('mute-btn').addEventListener('click', () => { Sound.toggleMute(); UI.sync(match); });
  document.getElementById('pause-btn').addEventListener('click', () => togglePause());

  function togglePause() {
    if (match.state !== 'play') return;
    match.paused = !match.paused;
    UI.setPaused(match.paused);
  }

  Input.init(() => Sound.ensure ? null : null);
  // Enter also starts from title / fulltime
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Enter' && match.state !== 'play' && match.state !== 'celebrate') startGame();
  });

  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    if (Input.take('pause')) togglePause();
    if (Input.take('mute')) { Sound.toggleMute(); }
    Match.update(match, dt);
    draw();
    UI.sync(match);
    requestAnimationFrame(frame);
  }

  function draw() {
    const celebrating = match.state === 'celebrate';
    Pitch.draw(ctx, match.time, celebrating);
    // players sorted by y for a little depth
    const all = [...match.reds, ...match.blues].sort((a, b) => a.y - b.y);
    for (const p of all) Players.drawPlayer(ctx, p, p === match.active && match.state === 'play', match.time);
    Ball.draw(ctx, match.ball);
    if (celebrating) {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(Pitch.LEFT, Pitch.TOP, Pitch.RIGHT - Pitch.LEFT, Pitch.BOTTOM - Pitch.TOP);
    }
  }

  // hooks used by the maker's own screenshot / play-test script
  window.__match = match;
  window.__startMatch = startGame;
  window.__setClock = (s) => { match.clock = s; };
  window.__forceGoal = (side) => {
    // Place the ball just over the line in the goal mouth; the real
    // Match.update goal check then scores it on the next frame.
    match.state = 'play';
    match.paused = false;
    match.ball.owner = null;
    match.ball.passTarget = null;
    match.ball.x = side === 'red' ? Pitch.RIGHT + 8 : Pitch.LEFT - 8;
    match.ball.y = Pitch.MID_Y;
    match.ball.vx = 0; match.ball.vy = 0; match.ball.z = 0;
  };
  window.__celebrate = (side) => {
    match.score[side]++;
    match.lastScorer = side;
    match.state = 'celebrate';
    match.celebrateUntil = match.time + 30;
    UI.showBanner('GOAL!  ' + (side === 'red' ? 'CORAL REDS' : 'AZURE BLUES') + '  ' + match.score.red + ' - ' + match.score.blue, '#fde047');
  };

  requestAnimationFrame(frame);
})();
