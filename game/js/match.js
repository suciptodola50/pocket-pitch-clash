// match.js - match state, rules, goals and restarts
const Match = (() => {
  function create() {
    const teams = Players.createAll();
    return {
      state: 'title', // title | play | celebrate | fulltime
      reds: teams.reds, blues: teams.blues,
      ball: Ball.create(),
      active: teams.reds[4],
      score: { red: 0, blue: 0 },
      clock: 180, time: 0, celebrateUntil: 0, paused: false,
      lastScorer: null,
    };
  }

  function start(match) {
    match.score.red = 0; match.score.blue = 0;
    match.clock = 180; match.state = 'play'; match.paused = false;
    kickoff(match, 'red');
    Sound.whistle();
  }

  function kickoff(match, side) {
    const all = { reds: match.reds, blues: match.blues };
    Players.resetPositions(all, side);
    Ball.reset(match.ball);
    const team = side === 'red' ? match.reds : match.blues;
    const fw = team.find(p => p.role === 'FW');
    match.ball.owner = fw;
    if (side === 'red') match.active = fw;
    else match.active = nearestRed(match, match.ball);
    match.state = 'play';
    UI.hideBanner();
  }

  function nearestRed(match, point) {
    const outfield = match.reds.filter(p => p.role !== 'GK');
    return outfield.sort((a, b) => AI.dist(a, point) - AI.dist(b, point))[0];
  }

  function switchActive(match) {
    const candidates = match.reds.filter(p => p.role !== 'GK' && p !== match.active);
    const target = match.ball.owner && match.ball.owner.side === 'red' ? match.ball.owner : nearestRed(match, match.ball);
    if (match.ball.owner && match.ball.owner.side === 'red') { match.active = match.ball.owner; return; }
    // cycle to next nearest candidate after current
    const sorted = candidates.sort((a, b) => AI.dist(a, match.ball) - AI.dist(b, match.ball));
    match.active = sorted[0] || target;
  }

  function doPass(match) {
    const owner = match.ball.owner;
    if (!owner || owner.side !== 'red') return;
    const mates = match.reds.filter(p => p !== owner && p.role !== 'GK');
    // Best mate first: the forward, then whoever is furthest up the pitch.
    mates.sort((a, b) => b.x - a.x);
    const target = mates[0];
    Ball.passTo(match.ball, owner, target);
  }

  function doShoot(match) {
    const owner = match.ball.owner;
    if (!owner || owner.side !== 'red') return;
    Ball.kick(match.ball, Pitch.RIGHT - owner.x, Pitch.MID_Y + (Math.random() * 50 - 25) - owner.y, 660, true);
    Sound.kick();
  }

  function checkGoal(match) {
    const b = match.ball;
    const inMouth = b.y > Pitch.MID_Y - Pitch.GOAL_H / 2 && b.y < Pitch.MID_Y + Pitch.GOAL_H / 2;
    if (inMouth && b.x < Pitch.LEFT - 4) return goal(match, 'blue');
    if (inMouth && b.x > Pitch.RIGHT + 4) return goal(match, 'red');
    // behind goal but outside mouth -> goal kick to defending keeper
    if (b.x < Pitch.LEFT - 16 || b.x > Pitch.RIGHT + 16) {
      const defending = b.x < Pitch.LEFT ? 'red' : 'blue';
      goalKick(match, defending);
    }
  }

  function goal(match, side) {
    match.score[side]++;
    match.lastScorer = side;
    match.state = 'celebrate';
    match.celebrateUntil = match.time + 2.6;
    UI.showBanner('GOAL!  ' + (side === 'red' ? 'CORAL REDS' : 'AZURE BLUES') + '  ' + match.score.red + ' - ' + match.score.blue, side === 'red' ? '#fca5a5' : '#93c5fd');
    Sound.cheer(); Sound.whistle();
  }

  function goalKick(match, side) {
    const keeper = (side === 'red' ? match.reds : match.blues).find(p => p.role === 'GK');
    Ball.reset(match.ball);
    match.ball.x = keeper.x + (side === 'red' ? 26 : -26);
    match.ball.y = keeper.y;
    match.ball.owner = keeper;
    UI.flash('GOAL KICK');
  }

  function update(match, dt) {
    match.time += dt;
    if (match.state === 'celebrate') {
      if (match.time >= match.celebrateUntil) {
        kickoff(match, match.lastScorer === 'red' ? 'blue' : 'red');
      }
      return;
    }
    if (match.state !== 'play' || match.paused) return;
    match.clock -= dt;
    if (match.clock <= 0) {
      match.clock = 0; match.state = 'fulltime';
      Sound.whistle();
      UI.showFulltime(match);
      return;
    }
    // human control
    const axis = Input.axis();
    const sprint = Input.sprinting();
    if (match.ball.owner && match.ball.owner.side === 'red') match.active = match.ball.owner;
    Players.movePlayer(match.active, axis.x, axis.y, dt, sprint);
    if (Input.take('switch')) switchActive(match);
    if (Input.take('pass')) doPass(match);
    if (Input.take('shoot')) doShoot(match);
    // teammates and opponents
    AI.updateRedTeammates(match, dt);
    AI.updateBlues(match, dt);
    Ball.update(match.ball, dt);
    AI.pickupLoose(match);
    checkGoal(match);
  }

  return { create, start, kickoff, update, switchActive, doPass, doShoot, nearestRed };
})();
