# Pocket Pitch — Mini Soccer Clash

An original 5-a-side arcade soccer game that runs offline in a desktop browser from static files. No build step, no libraries, no network requests.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

You are the **CORAL REDS** against the **AZURE BLUES** in a 3-minute match.

- Move: WASD or Arrow Keys
- Pass: J / Z (the pass leads its receiver)
- Shoot: K / X (the shot lifts, with a growing shadow)
- Sprint: Shift, with a stamina bar in the HUD
- Switch player: L / C
- Pause: P · Mute: M or the sound button

Features: paired pressing and support runs from the AI, a goalkeeper who guards his line and deflects fast shots, kickoff by the team that conceded, goal kicks, a bouncing crowd and a GOAL banner when the ball crosses the line, and WebAudio sounds (kick, whistle, cheer, ooh) made entirely from code.

## Layout

- `game/index.html` — page, scoreboard and screens
- `game/js/pitch.js` — field geometry and rendering
- `game/js/players.js` — teams, movement, kits
- `game/js/ball.js` — ball physics and height
- `game/js/ai.js` — pressing, support, goalkeeper
- `game/js/input.js` — keyboard
- `game/js/audio.js` — WebAudio sounds and mute
- `game/js/ui.js` — scoreboard DOM, banners, screens
- `game/js/match.js` — match state, goals, restarts, clock
- `game/js/main.js` — boot and game loop
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output and writes `dossier.json`

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed.
