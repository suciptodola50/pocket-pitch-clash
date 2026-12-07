// ai.js - opponent pressing, support runs and goalkeeper behaviour
const AI = (() => {
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function moveToward(p, tx, ty, dt, speedScale) {
    const dx = tx - p.x, dy = ty - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 4) return;
    Players.movePlayer(p, dx, dy, dt, false);
    // Players.movePlayer uses full speed; scale by nudging is handled by callers choosing targets
    void speedScale;
  }

  function updateBlues(match, dt) {
    const ball = match.ball;
    const blues = match.blues;
    const sorted = [...blues].filter(p => p.role !== 'GK').sort((a, b) => dist(a, ball) - dist(b, ball));
    const pressers = new Set([sorted[0], sorted[1]].filter(Boolean).map(p => p.id));
    for (const p of blues) {
      if (p.role === 'GK') { updateKeeper(p, ball, dt); continue; }
      if (ball.owner && ball.owner.side === 'blue') {
        if (ball.owner === p) {
          // dribble toward red goal (left) and shoot when close
          moveToward(p, Pitch.LEFT + 20, Pitch.MID_Y + Math.sin(match.time * 2) * 40, dt);
          if (p.x < Pitch.LEFT + 190) {
            Ball.kick(ball, Pitch.LEFT - p.x, Pitch.MID_Y - p.y, 620, true);
            Sound.kick();
          }
        } else {
          // support run into space ahead
          moveToward(p, Math.max(Pitch.LEFT + 120, ball.x - 110), ball.y + (p.num % 2 ? 70 : -70), dt);
        }
        continue;
      }
      if (pressers.has(p.id)) {
        moveToward(p, ball.x, ball.y, dt);
        tryTackle(match, p);
      } else {
        // hold shape, drift toward ball side
        moveToward(p, p.homeX - 30 + ball.x * 0.06, p.homeY + (ball.y - Pitch.MID_Y) * 0.22, dt);
      }
    }
  }

  function updateRedTeammates(match, dt) {
    const ball = match.ball;
    for (const p of match.reds) {
      if (p === match.active || p.role === 'GK') {
        if (p.role === 'GK') updateKeeper(p, ball, dt);
        continue;
      }
      if (ball.owner && ball.owner.side === 'red') {
        moveToward(p, Math.min(Pitch.RIGHT - 90, ball.x + 120), ball.y + (p.num % 2 ? -80 : 80), dt);
      } else if (!ball.owner || ball.owner.side === 'blue') {
        // second red presses, rest hold
        const others = match.reds.filter(q => q !== match.active && q.role !== 'GK');
        const nearest = others.sort((a, b) => dist(a, ball) - dist(b, ball))[0];
        if (p === nearest) { moveToward(p, ball.x, ball.y, dt); tryTackle(match, p); }
        else moveToward(p, p.homeX + (ball.x - Pitch.MID_X) * 0.12, p.homeY + (ball.y - Pitch.MID_Y) * 0.18, dt);
      } else {
        moveToward(p, p.homeX, p.homeY, dt);
      }
    }
  }

  function updateKeeper(p, ball, dt) {
    const goalX = p.side === 'red' ? Pitch.LEFT + 18 : Pitch.RIGHT - 18;
    const targetY = Math.max(Pitch.MID_Y - 62, Math.min(Pitch.MID_Y + 62, ball.y));
    // stay on line, step out a little when ball is far
    const out = Math.max(0, 26 - Math.abs(ball.x - goalX) / 22);
    const tx = p.side === 'red' ? goalX + out : goalX - out;
    moveToward(p, tx, targetY, dt);
    // save: deflect a fast incoming ball
    const d = dist(p, ball);
    if (!ball.owner && d < 30 && Math.hypot(ball.vx, ball.vy) > 260) {
      const away = p.side === 'red' ? 1 : -1;
      Ball.kick(ball, away, (Math.random() - 0.5) * 1.4, 520, true);
      Sound.ooh();
      if (typeof UI !== 'undefined') UI.flash('SAVED!');
    } else if (!ball.owner && d < 22) {
      ball.owner = p;
    }
  }

  function tryTackle(match, p) {
    const ball = match.ball;
    if (ball.owner && ball.owner.side !== p.side && dist(p, ball.owner) < 26) {
      if (Math.random() < 0.035) { ball.owner = p; Sound.kick(); }
    } else if (!ball.owner && dist(p, ball) < 20 && ball.z < 12) {
      ball.owner = p;
    }
  }

  function pickupLoose(match) {
    const ball = match.ball;
    if (ball.owner || ball.z > 18) return;
    const speed = Math.hypot(ball.vx, ball.vy);
    const all = [...match.reds, ...match.blues];
    for (const p of all) {
      if (ball.passTarget && p !== ball.passTarget && p.side !== ball.passTarget.side) continue;
      if (dist(p, ball) < 20 && speed < 460) { ball.owner = p; ball.passTarget = null; return; }
    }
  }

  return { updateBlues, updateRedTeammates, updateKeeper, pickupLoose, dist };
})();
