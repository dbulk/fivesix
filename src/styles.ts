import { baseStyles, startStyles } from '@dbulk/game-shell';

const styles = `${baseStyles}${startStyles}
:host {
  --line-active: #85898d;
  --absent: #6f7477;
  --present: #966b00;
  --correct: #3d8540;
  --flip: 450ms;
  --stagger: 220ms;
}
@media (prefers-color-scheme: dark) {
  :host { --line-active: #777b7f; --key: #666a6e; --absent: #35383b; }
}

.game {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(12 * var(--px));
  max-width: calc(500 * var(--px));
  height: 100cqh;
  max-height: calc(780 * var(--px));
  margin: 0 auto;
  padding: calc(10 * var(--px)) calc(8 * var(--px));
}
header { width: 100%; }
.keys button[data-hint]:focus-visible { outline: 3px solid #4b8fe2; outline-offset: 1px; }

.message { min-height: calc(24 * var(--px)); margin: 0; font-weight: 600; line-height: calc(24 * var(--px)); }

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
  gap: calc(5 * var(--px));
  aspect-ratio: 5 / 6;
  min-height: 0;
  max-width: 100%;
  max-height: min(calc(490 * var(--px)), calc((100cqw - 16px) * 6 / 5)); /* or it would lose its shape */
}

.row { display: grid; grid-template-columns: repeat(5, 1fr); gap: calc(5 * var(--px)); min-height: 0; }
.tile {
  display: grid;
  place-items: center;
  min-width: 0;
  min-height: 0;
  border: 2px solid var(--line);
  border-radius: calc(6 * var(--px));
  font-size: clamp(calc(16 * var(--px)), 4.6cqh, calc(32 * var(--px)));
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
[data-hint=present] { outline: 2px dashed #fff; outline-offset: calc(-5 * var(--px)); }
.reveal .tile {
  animation: flip var(--flip) calc(var(--col) * var(--stagger)) backwards;
}

.keyboard { display: grid; gap: calc(6 * var(--px)); width: 100%; }
.keys { display: flex; justify-content: center; gap: calc(5 * var(--px)); }
.keys button {
  flex: 1 1 0;
  max-width: calc(44 * var(--px));
  height: clamp(calc(38 * var(--px)), 7.5cqh, calc(54 * var(--px)));
  padding: 0;
  text-transform: uppercase;
}
.keys .wide { flex-grow: 1.6; max-width: calc(70 * var(--px)); font-size: calc(13 * var(--px)); }
.keys .wide:last-child { font-size: calc(22 * var(--px)); }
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
    gap: calc(6 * var(--px)) calc(20 * var(--px));
    max-width: calc(900 * var(--px));
  }
  .board { grid-area: 1 / 1 / 4 / 2; height: calc(100cqh - calc(20 * var(--px))); max-height: none; }
  .keyboard { align-self: center; }
  .keys button { height: clamp(calc(38 * var(--px)), 15cqh, calc(54 * var(--px))); }
  .tile { font-size: clamp(calc(16 * var(--px)), 8cqh, calc(32 * var(--px))); }
}

/* With room for it, larger letters */
@container (min-width: 1000px) and (min-height: 800px) {
  .tile { font-size: calc(40 * var(--px)); }
}

.start { --go: var(--correct); --key: color-mix(in srgb, var(--fg) 14%, var(--bg)); --veil: color-mix(in srgb, var(--bg) 88%, transparent); }
.start .byline p { padding: 2px calc(10 * var(--px)); border-radius: calc(6 * var(--px)); background: var(--bg); opacity: 1; } /* over the letters */
.start h1 svg { width: min(74cqw, 72cqh); }
.sub .totals, .sub .chart { width: min(calc(300 * var(--px)), 100%); }

/* Over the game only, dimming it, as the page around it stays in use */
dialog {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: min(calc(340 * var(--px)), calc(100% - calc(32 * var(--px))));
  height: fit-content;
  max-height: calc(100% - calc(20 * var(--px)));
  margin: auto;
  overflow: auto;
  box-shadow: 0 0 0 100vmax rgb(0 0 0 / .45);
  border: 1px solid var(--line);
  border-radius: calc(12 * var(--px));
  background: var(--bg);
  color: var(--fg);
}
h2 { margin: 0 0 calc(12 * var(--px)); font-size: calc(20 * var(--px)); }
.totals { display: flex; justify-content: space-between; margin: 0 0 calc(16 * var(--px)); text-align: center; }
.totals div { display: flex; flex-direction: column-reverse; }
.totals dt { font-size: calc(12 * var(--px)); }
.totals dd { margin: 0; font-size: calc(26 * var(--px)); font-weight: 700; }
.chart { width: 100%; margin: 0 0 calc(16 * var(--px)); border-collapse: collapse; font-size: calc(14 * var(--px)); }
.chart th, .chart td { padding: 2px 0 2px calc(8 * var(--px)); text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.chart th:first-child { padding-left: 0; text-align: left; }
.chart th { font-weight: 400; }
.chart thead th { font-size: calc(12 * var(--px)); }
.chart :is(th, td):nth-child(2) { width: 100%; text-align: left; }

.bar {
  display: block;
  min-width: calc(22 * var(--px));
  padding: 1px calc(7 * var(--px));
  border-radius: 3px;
  background: var(--absent);
  color: #fff;
  text-align: right;
}
.latest { background: var(--correct); }
.lost .latest { background: var(--present); }
.actions { display: flex; gap: calc(8 * var(--px)); }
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
export default styles;
