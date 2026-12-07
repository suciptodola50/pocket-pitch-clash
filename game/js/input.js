// input.js - keyboard state for the human player
const Input = (() => {
  const keys = {};
  let passPressed = false;
  let shootPressed = false;
  let switchPressed = false;
  let pausePressed = false;
  let mutePressed = false;

  function init(onAny) {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
      if (!keys[e.code]) {
        if (e.code === 'KeyJ' || e.code === 'KeyZ') passPressed = true;
        if (e.code === 'KeyK' || e.code === 'KeyX') shootPressed = true;
        if (e.code === 'KeyL' || e.code === 'KeyC') switchPressed = true;
        if (e.code === 'KeyP') pausePressed = true;
        if (e.code === 'KeyM') mutePressed = true;
      }
      keys[e.code] = true;
      if (onAny) onAny();
    });
    window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  }
  function axis() {
    let x = 0, y = 0;
    if (keys['KeyA'] || keys['ArrowLeft']) x -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) x += 1;
    if (keys['KeyW'] || keys['ArrowUp']) y -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) y += 1;
    return { x, y };
  }
  function sprinting() { return !!(keys['ShiftLeft'] || keys['ShiftRight']); }
  function take(name) {
    if (name === 'pass') { const v = passPressed; passPressed = false; return v; }
    if (name === 'shoot') { const v = shootPressed; shootPressed = false; return v; }
    if (name === 'switch') { const v = switchPressed; switchPressed = false; return v; }
    if (name === 'pause') { const v = pausePressed; pausePressed = false; return v; }
    if (name === 'mute') { const v = mutePressed; mutePressed = false; return v; }
    return false;
  }
  return { init, axis, sprinting, take, keys };
})();
