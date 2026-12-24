import { Scene } from '@dbulk/game-shell';

const STILL = 5; // seconds in, with most of a word turned over
const WORDS = ['HELLO', 'GAMES', 'LUCKY', 'GUESS', 'SMILE', 'WORDS', 'THINK', 'BRAVE'];
const HINTS = ['absent', 'present', 'absent', 'correct', 'absent', 'correct', 'present'];
const ACROSS = 6; // tiles along the shorter side
const GAP = 0.1; // of a tile
const TURN = 0.45; // seconds for a tile to turn over
const STAGGER = 0.22; // from one tile to the next
const CYCLE = 9; // seconds until a row turns back
const FAINT = 0.22; // opacity

/** Rows of tiles behind the start screen, turning over a letter at a time */
export function makeTiles (): Scene {
  return new Scene(STILL, (context, width, height, time) => {
    const style = getComputedStyle(context.canvas);
    const size = Math.min(width, height) / ACROSS;
    const side = size * (1 - GAP);
    context.font = `700 ${side * 0.55}px system-ui, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const columns = Math.ceil(width / size / 2) * 2 + 1; // one in the middle
    const left = (width - columns * size) / 2;

    for (let row = 0; row * size < height; row++) {
      for (let column = 0; column < columns; column++) {
        const id = row * 7 + Math.floor(column / 5) * 3;
        const since = (time + row * 2.3) % CYCLE - (column % 5) * STAGGER - 0.5;
        // From blank to turned, and back again before the row starts over
        const turned = Math.min(Math.max(since / TURN, 0), 1) * Math.min(Math.max((CYCLE - 2.2 - since) / TURN, 0), 1);
        const squash = Math.abs(Math.cos(turned * Math.PI));
        context.save();
        context.globalAlpha = FAINT;
        context.translate(left + (column + 0.5) * size, (row + 0.5) * size);
        context.scale(1, Math.max(0.02, squash));
        context.beginPath();
        context.roundRect(-side / 2, -side / 2, side, side, side * 0.12);
        if (turned > 0.5) {
          context.fillStyle = style.getPropertyValue(`--${HINTS[(id + column) % HINTS.length]}`);
          context.fill();
          context.globalAlpha = FAINT * 2;
          context.fillStyle = '#fff';
          context.fillText(WORDS[id % WORDS.length][column % 5], 0, side * 0.03);
        } else {
          context.strokeStyle = style.color;
          context.lineWidth = 2;
          context.stroke();
        }
        context.restore();
      }
    }
  });
}
