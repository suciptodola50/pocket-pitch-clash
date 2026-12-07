// players.js - team creation, movement and drawing
const Players = (() => {
  const RED = { name: 'CORAL REDS', main: '#ef4444', dark: '#991b1b', short: '#ffffff' };
  const BLUE = { name: 'AZURE BLUES', main: '#2563eb', dark: '#1e3a8a', short: '#dbeafe' };

  function makeTeam(side) {
    const isRed = side === 'red';
    const kit = isRed ? RED : BLUE;
    const dir = isRed ? 1 : -1;
    const cx = Pitch.MID_X;
    const cy = Pitch.MID_Y;
    const spots = [
      { role: 'GK', dx: -470, dy: 0 },
      { role: 'DF', dx: -330, dy: -110 },
      { role: 'DF', dx: -330, dy: 110 },
      { role: 'MF', dx: -170, dy: 0 },
      { role: 'FW', dx: -55, dy: -28 },
    ];
    return spots.map((s, i) => {
      const hx = isRed ? cx + s.dx : cx - s.dx;
      const hy = cy + s.dy;
      return {
        id: side + i, side, role: s.role, num: i + 1,
        x: hx, y: hy, homeX: hx, homeY: hy,
        vx: 0, vy: 0, speed: s.role === 'GK' ? 210 : 248,
        radius: 15, kit, dir, stamina: 100, face: dir,
      };
    });
  }

  function createAll() {
    return { reds: makeTeam('red'), blues: makeTeam('blue') };
  }

  function resetPositions(all, kickoffSide) {
    for (const team of [all.reds, all.blues]) {
      for (const p of team) {
        p.x = p.homeX; p.y = p.homeY; p.vx = 0; p.vy = 0; p.stamina = Math.max(70, p.stamina);
        // team without kickoff stays in own half a touch back
        if (p.side !== kickoffSide && p.role === 'FW') p.x += p.side === 'red' ? -28 : 28;
      }
    }
  }

  function movePlayer(p, dx, dy, dt, sprint) {
    const len = Math.hypot(dx, dy) || 1;
    const sp = p.speed * (sprint && p.stamina > 2 ? 1.45 : 1);
    if ((dx || dy) && sprint) p.stamina = Math.max(0, p.stamina - 26 * dt);
    else p.stamina = Math.min(100, p.stamina + 9 * dt);
    p.x += (dx / len) * sp * dt * (dx || dy ? 1 : 0);
    p.y += (dy / len) * sp * dt * (dx || dy ? 1 : 0);
    if (dx) p.face = dx > 0 ? 1 : -1;
    p.x = Math.max(Pitch.LEFT + 10, Math.min(Pitch.RIGHT - 10, p.x));
    p.y = Math.max(Pitch.TOP + 12, Math.min(Pitch.BOTTOM - 12, p.y));
  }

  function drawPlayer(ctx, p, isActive, time) {
    const bob = Math.sin(time * 10 + p.x * 0.05) * 1.4;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 14, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    if (isActive) {
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(p.x, p.y + bob, 21, 0, Math.PI * 2); ctx.stroke();
    }
    // legs
    ctx.fillStyle = '#111827';
    ctx.fillRect(p.x - 9, p.y + 7 + bob, 7, 9);
    ctx.fillRect(p.x + 2, p.y + 7 - bob, 7, 9);
    // body kit
    ctx.fillStyle = p.kit.main;
    ctx.beginPath(); ctx.arc(p.x, p.y + bob, p.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.kit.short;
    ctx.fillRect(p.x - 12, p.y + 5 + bob, 24, 5);
    // head
    ctx.fillStyle = '#fcd9b8';
    ctx.beginPath(); ctx.arc(p.x, p.y - 4 + bob, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath(); ctx.arc(p.x, p.y - 8 + bob, 7, Math.PI, Math.PI * 2); ctx.fill();
    // number
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
    ctx.fillText(String(p.num), p.x, p.y + 9 + bob);
    ctx.font = 'bold 8px Arial'; ctx.fillStyle = '#fff';
    ctx.fillText(p.role, p.x, p.y + 27);
  }

  return { RED, BLUE, createAll, resetPositions, movePlayer, drawPlayer };
})();
