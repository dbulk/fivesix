export default `
:host {
  --fg: #1b1b1b;
  --bg: #fff;
  --line: #d0d3d6;
  --line-active: #85898d;
  --key: #dfe2e5;
  --absent: #6f7477;
  --present: #966b00;
  --correct: #3d8540;
  --flip: 450ms;
  --stagger: 220ms;
  /* Fills the box it's given, and measures itself by it */
  display: block;
  position: relative;
  height: 100%;
  min-height: 240px;
  overflow: auto;
  container-type: size;
  background: var(--bg);
  color: var(--fg);
  font-family: system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
  :host {
    --fg: #f2f2f2;
    --bg: #17181a;
    --line: #3d4043;
    --line-active: #777b7f;
    --key: #666a6e;
    --absent: #35383b;
  }
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }

.game {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  max-width: 500px;
  height: 100cqh;
  max-height: 780px;
  margin: 0 auto;
  padding: 10px 8px;
}
header { display: flex; align-items: center; gap: 8px; width: 100%; }
h1 { flex: 1; margin: 0; font-size: 22px; }

button {
  border: 0;
  border-radius: 6px;
  background: var(--key);
  color: var(--fg);
  font: 600 15px system-ui, sans-serif;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
}
button:focus-visible, .keys button[data-hint]:focus-visible { outline: 3px solid #4b8fe2; outline-offset: 1px; }
@media (hover: hover) { button:hover { filter: brightness(.93); } }
header button, dialog button { padding: 9px 14px; }

.message { min-height: 24px; margin: 0; font-weight: 600; line-height: 24px; }

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
}

.board {
  flex: 1;
  display: grid;
  grid-template-rows: repeat(6, 1fr);
  gap: 5px;
  aspect-ratio: 5 / 6;
  min-height: 0;
  max-width: 100%;
  max-height: 400px;
}
.row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; min-height: 0; }
.tile {
  display: grid;
  place-items: center;
  min-width: 0;
  min-height: 0;
  border: 2px solid var(--line);
  border-radius: 6px;
  font-size: clamp(16px, 4.6cqh, 32px);
  font-weight: 700;
  line-height: 1;
  text-transform: uppercase;
}
.tile.filled { border-color: var(--line-active); animation: pop 100ms; }

[data-hint=absent] { --hint: var(--absent); }
[data-hint=present] { --hint: var(--present); }
[data-hint=correct] { --hint: var(--correct); }
[data-hint], .tile[data-hint] { background: var(--hint); border-color: var(--hint); color: #fff; }

/* An outline as well, so present and correct don't differ by color alone */
[data-hint=present] { outline: 2px dashed #fff; outline-offset: -5px; }

.reveal .tile {
  animation: flip var(--flip) calc(var(--col) * var(--stagger)) backwards;
}

.keyboard { display: grid; gap: 6px; width: 100%; }
.keys { display: flex; justify-content: center; gap: 5px; }
.keys button {
  flex: 1 1 0;
  max-width: 44px;
  height: clamp(38px, 7.5cqh, 54px);
  padding: 0;
  text-transform: uppercase;
}
.keys .wide { flex-grow: 1.6; max-width: 70px; font-size: 13px; }
.keys .wide:last-child { font-size: 22px; }
/* Hold back the key colors until the tiles have flipped. */
.keys button[data-hint] {
  transition: background 150ms, color 150ms, outline-color 150ms;
  transition-delay: calc(4 * var(--stagger) + var(--flip));
}

/* Phones on their side: board and keyboard next to each other */
@container (orientation: landscape) and (max-height: 500px) {
  .game {
    display: grid;
    grid-template: auto auto 1fr / auto minmax(0, 1fr);
    gap: 6px 20px;
    max-width: 900px;
  }
  .board { grid-area: 1 / 1 / 4 / 2; height: calc(100cqh - 20px); }
  .keyboard { align-self: center; }
  .keys button { height: clamp(38px, 15cqh, 54px); }
  .tile { font-size: clamp(16px, 8cqh, 32px); }
}

/* The start screen. Every measure is of the box, so Play is in the same place in every game. */
.start {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  background: var(--bg);
  color: var(--fg);
  text-align: center;
  user-select: none;
  -webkit-user-select: none;
}
.start canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.main { position: absolute; inset: 0; }
.main[inert] { visibility: hidden; } /* under a page that's open */
.top {
  position: absolute;
  inset: 0 12px auto;
  height: 50cqh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2.5cqh;
}
.start h1 { flex: none; font-size: min(12cqw, 14cqh); line-height: 1; }
.start h1 svg { display: block; fill: currentColor; }
.top p { margin: 0; font-size: clamp(13px, 2.6cqh, 17px); opacity: .85; }
.play {
  --height: clamp(46px, 10cqh, 60px);
  position: absolute;
  top: 53cqh;
  left: calc(50% - 100px);
  width: 200px;
  height: var(--height);
  background: var(--go, var(--accent));
  color: var(--on-go, #fff);
  font-size: clamp(20px, 4cqh, 26px);
}
/* From Play down to the links */
.under {
  position: absolute;
  inset: calc(53cqh + clamp(46px, 10cqh, 60px)) 8px calc(2.5cqh + 48px);
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  justify-content: center;
  gap: 6px;
  padding-top: 2cqh;
  overflow: auto;
}
.choices { display: contents; }
.under button { min-height: 44px; padding: 0 14px; }
.under [aria-pressed=true] { background: var(--go, var(--accent)); color: var(--on-go, #fff); }
.links { position: absolute; inset: auto 8px 2.5cqh; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.links button { min-height: 44px; padding: 0 12px; }
.sub {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 5cqh 16px;
  overflow: auto;
  background: var(--veil, var(--bg));
}
/* In the middle, or from the top if it's too long to fit */
.sub h2 { margin: auto 0 12px; font-size: 26px; }
.sub > p { max-width: 420px; margin: 0 0 16px; line-height: 1.5; white-space: pre-line; }
.sub .scores { width: min(288px, 100%); }
.sub > button { flex: none; min-height: 44px; margin-bottom: auto; padding: 0 14px; }
@container (max-height: 400px) {
  .links { bottom: 4px; }
  .links button, .under button { min-height: 36px; }
  .under { bottom: 42px; gap: 4px; padding-top: 4px; }
}
@container (max-width: 340px) {
  .links { gap: 4px; }
  .links button { padding: 0 7px; font-size: 14px; }
}
.start { --go: var(--correct); --key: color-mix(in srgb, var(--fg) 14%, var(--bg)); --veil: color-mix(in srgb, var(--bg) 88%, transparent); }
.start .top p { padding: 2px 10px; border-radius: 6px; background: var(--bg); opacity: 1; } /* over the letters */
.start h1 svg { width: min(74cqw, 72cqh); }
.sub .totals, .sub .chart { width: min(300px, 100%); }

/* Over the game only, dimming it, as the page around it stays in use */
dialog {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: min(340px, calc(100% - 32px));
  height: fit-content;
  max-height: calc(100% - 20px);
  margin: auto;
  overflow: auto;
  box-shadow: 0 0 0 100vmax rgb(0 0 0 / .45);
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--bg);
  color: var(--fg);
}
h2 { margin: 0 0 12px; font-size: 20px; }
.totals { display: flex; justify-content: space-between; margin: 0 0 16px; text-align: center; }
.totals div { display: flex; flex-direction: column-reverse; }
.totals dt { font-size: 12px; }
.totals dd { margin: 0; font-size: 26px; font-weight: 700; }
.chart { width: 100%; margin: 0 0 16px; border-collapse: collapse; font-size: 14px; }
.chart th, .chart td { padding: 2px 0 2px 8px; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.chart th:first-child { padding-left: 0; text-align: left; }
.chart th { font-weight: 400; }
.chart thead th { font-size: 12px; }
.chart :is(th, td):nth-child(2) { width: 100%; text-align: left; }
.bar {
  display: block;
  min-width: 22px;
  padding: 1px 7px;
  border-radius: 3px;
  background: var(--absent);
  color: #fff;
  text-align: right;
}
.latest { background: var(--correct); }
.lost .latest { background: var(--present); }
.actions { display: flex; gap: 8px; }
.actions button { flex: 1; }
.actions .primary { background: var(--correct); color: #fff; }

@keyframes pop { 50% { transform: scale(1.08); } }
@keyframes flip {
  0% { transform: none; background: transparent; border-color: var(--line-active); color: var(--fg); outline-color: transparent; }
  49.9% { transform: rotateX(90deg); background: transparent; border-color: var(--line-active); color: var(--fg); outline-color: transparent; }
  50% { transform: rotateX(90deg); background: var(--hint); border-color: var(--hint); color: #fff; outline-color: #fff; }
}
@media (prefers-reduced-motion: reduce) {
  .tile, .reveal .tile { animation: none; }
  .keys button[data-hint] { transition: none; }
}
`;
