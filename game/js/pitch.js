// pitch.js - field geometry and rendering for Pocket Pitch
const Pitch = (() => {
  const W = 1050;
  const H = 640;
  const MARGIN_X = 52;
  const MARGIN_Y = 42;
  const LEFT = MARGIN_X;
  const RIGHT = W - MARGIN_X;
  const TOP = MARGIN_Y;
  const BOTTOM = H - MARGIN_Y;
  const MID_X = W / 2;
  const MID_Y = H / 2;
  const GOAL_W = 14;
  const GOAL_H = 150;
  const BOX_W = 118;
  const BOX_H = 300;
  const SMALL_W = 48;
  const SMALL_H = 170;

  function drawCrowd(ctx, time, celebrating) {
    const colors = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#f8f9fa', '#ff9f1c'];
    let seed = 7;
    const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 220; i++) {
      const x = rand() * W;
      const topSide = rand() > 0.5;
      const y = topSide ? rand() * 30 + 4 : H - 34 + rand() * 30;
      const bounce = celebrating ? Math.abs(Math.sin(time * 9 + i)) * 7 : Math.sin(time * 2 + i) * 1.2;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(x, y - bounce, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 0, W, 6);
    ctx.fillRect(0, H - 6, W, 6);
    if (celebrating) {
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 15px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('★ POCKET PITCH CROWD ★', MID_X, 24);
    }
  }

  function draw(ctx, time, celebrating) {
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, W, H);
    drawCrowd(ctx, time, celebrating);
    // striped grass
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? '#1a7a3c' : '#22c55e';
      const x = LEFT + (RIGHT - LEFT) * i / 10;
      ctx.fillRect(x, TOP, (RIGHT - LEFT) / 10, BOTTOM - TOP);
    }
    ctx.fillStyle = '#15803d';
    ctx.fillRect(LEFT, TOP, RIGHT - LEFT, BOTTOM - TOP);
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? '#16a34a' : '#1db954';
      const x = LEFT + (RIGHT - LEFT) * i / 10;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(x, TOP, (RIGHT - LEFT) / 10, BOTTOM - TOP);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(LEFT, TOP, RIGHT - LEFT, BOTTOM - TOP);
    // halfway line and centre circle
    ctx.beginPath(); ctx.moveTo(MID_X, TOP); ctx.lineTo(MID_X, BOTTOM); ctx.stroke();
    ctx.beginPath(); ctx.arc(MID_X, MID_Y, 72, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(MID_X, MID_Y, 5, 0, Math.PI * 2); ctx.fill();
    // boxes left and right
    for (const side of [-1, 1]) {
      const bx = side < 0 ? LEFT : RIGHT - BOX_W;
      ctx.strokeRect(bx, MID_Y - BOX_H / 2, BOX_W, BOX_H);
      const sx = side < 0 ? LEFT : RIGHT - SMALL_W;
      ctx.strokeRect(sx, MID_Y - SMALL_H / 2, SMALL_W, SMALL_H);
      const spotX = side < 0 ? LEFT + 82 : RIGHT - 82;
      ctx.beginPath(); ctx.arc(spotX, MID_Y, 4, 0, Math.PI * 2); ctx.fill();
      // corner arcs
    }
    ctx.beginPath(); ctx.arc(LEFT, TOP, 14, 0, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(RIGHT, TOP, 14, Math.PI / 2, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(RIGHT, BOTTOM, 14, Math.PI, Math.PI * 1.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(LEFT, BOTTOM, 14, Math.PI * 1.5, Math.PI * 2); ctx.stroke();
    // goals
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(LEFT - GOAL_W, MID_Y - GOAL_H / 2, GOAL_W, GOAL_H);
    ctx.fillRect(RIGHT, MID_Y - GOAL_H / 2, GOAL_W, GOAL_H);
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 2;
    ctx.strokeRect(LEFT - GOAL_W, MID_Y - GOAL_H / 2, GOAL_W, GOAL_H);
    ctx.strokeRect(RIGHT, MID_Y - GOAL_H / 2, GOAL_W, GOAL_H);
    ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 1;
    for (let y = 0; y < GOAL_H; y += 15) {
      ctx.beginPath(); ctx.moveTo(LEFT - GOAL_W, MID_Y - GOAL_H / 2 + y); ctx.lineTo(LEFT, MID_Y - GOAL_H / 2 + y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(RIGHT, MID_Y - GOAL_H / 2 + y); ctx.lineTo(RIGHT + GOAL_W, MID_Y - GOAL_H / 2 + y); ctx.stroke();
    }
  }
  return { W, H, LEFT, RIGHT, TOP, BOTTOM, MID_X, MID_Y, GOAL_H, draw };
})();
