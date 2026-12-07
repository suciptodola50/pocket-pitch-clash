// ball.js - ball physics, height and kicks
const Ball = (() => {
  function create() {
    return { x: Pitch.MID_X, y: Pitch.MID_Y, vx: 0, vy: 0, z: 0, vz: 0, r: 9, owner: null, passTarget: null };
  }
  function reset(ball) {
    ball.x = Pitch.MID_X; ball.y = Pitch.MID_Y; ball.vx = 0; ball.vy = 0; ball.z = 0; ball.vz = 0; ball.owner = null; ball.passTarget = null;
  }
  function update(ball, dt) {
    if (ball.owner) {
      const o = ball.owner;
      ball.x = o.x + o.face * 17;
      ball.y = o.y + 8;
      ball.vx = 0; ball.vy = 0; ball.z = 0;
      return;
    }
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.vx *= Math.pow(0.28, dt);
    ball.vy *= Math.pow(0.28, dt);
    if (ball.z > 0 || ball.vz !== 0) {
      ball.vz -= 620 * dt;
      ball.z += ball.vz * dt;
      if (ball.z <= 0) { ball.z = 0; ball.vz = Math.abs(ball.vz) > 120 ? -ball.vz * 0.35 : 0; }
    }
    // top and bottom walls bounce unless screenshot test wants play to continue
    if (ball.y < Pitch.TOP + ball.r) { ball.y = Pitch.TOP + ball.r; ball.vy = Math.abs(ball.vy) * 0.7; }
    if (ball.y > Pitch.BOTTOM - ball.r) { ball.y = Pitch.BOTTOM - ball.r; ball.vy = -Math.abs(ball.vy) * 0.7; }
  }
  function kick(ball, dx, dy, power, lift) {
    const len = Math.hypot(dx, dy) || 1;
    ball.owner = null; ball.passTarget = null;
    ball.vx = (dx / len) * power;
    ball.vy = (dy / len) * power;
    if (lift) { ball.vz = 230; ball.z = 2; }
  }
  function passTo(ball, from, target) {
    // lead the receiver a little so the pass travels ahead of him
    const leadX = target.x + target.vx * 0.25 + (target.face || 1) * 12;
    const leadY = target.y;
    kick(ball, leadX - ball.x, leadY - ball.y, 430, false);
    ball.passTarget = target;
    if (typeof Sound !== 'undefined') Sound.kick();
  }
  function draw(ctx, ball) {
    const shadowScale = 1 + ball.z / 55;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(ball.x, ball.y + 7, 10 * shadowScale, 4.5 * shadowScale, 0, 0, Math.PI * 2); ctx.fill();
    const r = ball.r + ball.z / 22;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ball.x, ball.y - ball.z * 0.55, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(ball.x, ball.y - ball.z * 0.55, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ball.x - 5, ball.y - 4 - ball.z * 0.55, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ball.x + 5, ball.y + 3 - ball.z * 0.55, 2, 0, Math.PI * 2); ctx.fill();
  }
  return { create, reset, update, kick, passTo, draw };
})();
