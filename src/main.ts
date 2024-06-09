import words from './words.json';
const wordSet = new Set(words);

class Wordle extends HTMLElement {
  ctx!: CanvasRenderingContext2D;
  game: Game;
  renderer: Renderer;

  constructor () {
    super();
    this.renderer = new Renderer();
    this.game = new Game(this.renderer);
  }

  connectedCallback (): void {
    const shadow = this.attachShadow({ mode: 'open' });
    const div = document.createElement('div');
    div.style.display = 'flex';
    div.style.alignItems = 'center';
    div.style.justifyContent = 'center';
    div.style.flexDirection = 'column';

    const can = document.createElement('canvas');
    const lowcan = document.createElement('canvas');

    shadow.appendChild(div);
    div.appendChild(can);
    div.appendChild(lowcan);

    const ctx = can.getContext('2d');
    const lowctx = lowcan.getContext('2d');

    if (ctx === null || lowctx === null) {
      console.error('Cannot create context');
    } else {
      this.ctx = ctx;
      this.renderer.setCanvas(can, ctx, lowcan, lowctx);
      this.game.newGame();
      document.addEventListener('keydown', (event) => { this.game.keyEvent(event); });
    }
  }
}

class Game {
  word: string = 'abcde';
  currentRow = 0;
  currentCol = 0;

  private guesses = ['', '', '', '', '', ''];
  private readonly hints = ['', '', '', '', '', ''];

  private readonly renderer: Renderer;

  constructor (renderer: Renderer) {
    this.renderer = renderer;
  }

  newGame (): void {
    const ind = Math.floor(Math.random() * words.length);
    this.word = words[ind].toUpperCase();
    words.splice(ind, 1);
    this.guesses = ['', '', '', '', '', ''];
    this.currentRow = 0;
    this.currentCol = 0;
    this.render();
  }

  keyEvent (event: KeyboardEvent): void {
    if (this.currentRow >= this.guesses.length) {
      // game is over;
      return;
    }
    const k = event.key;
    const isLetter = k.length === 1 && /[a-zA-Z]/.test(k);
    if (isLetter) {
      if (this.currentCol < 4 || (this.currentCol === 4 && this.guesses[this.currentRow].length === 4)) {
        this.guesses[this.currentRow] += k.toUpperCase();
        this.currentCol++;
        this.render();
      }
    } else if (k === 'Backspace' && this.guesses[this.currentRow].length > 0) {
      this.guesses[this.currentRow] = this.guesses[this.currentRow].slice(0, -1);
      this.currentCol--;
      this.render();
    } else if (k === 'Enter') {
      const isWord = this.validateWord(this.guesses[this.currentRow]);
      if (isWord) {
        this.updateHints();
        this.currentRow++;
        this.currentCol = 0;
        this.render();
      }
    }
  }

  render (): void {
    this.renderer.render(this.guesses, [this.currentRow, this.currentCol], this.hints);
  }

  validateWord (word: string): boolean {
    if (word.length === 5 && wordSet.has(word.toLowerCase())) {
      return true;
    }
    // todo: show why fail
    return false;
  }

  updateHints (): void {
    // we're dealing with the word in currentRow
    const word = this.guesses[this.currentRow];
    let hint = '';
    for (let i = 0; i < 5; ++i) {
      if (word.charAt(i) === this.word.charAt(i)) {
        hint += '2';
      } else if (this.word.match(word.charAt(i))) {
        hint += '1';
      } else {
        hint += '0';
      }
    }
    this.hints[this.currentRow] = hint;
  }
}

class Renderer {
  private can!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private keyCan!: HTMLCanvasElement;
  private keyCtx!: CanvasRenderingContext2D;
  private readonly lets = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM⌫⏎'];

  setCanvas (can: HTMLCanvasElement, ctx: CanvasRenderingContext2D, lowcan: HTMLCanvasElement, lowctx: CanvasRenderingContext2D): void {
    this.can = can;
    this.ctx = ctx;
    this.can.style.border = '1px solid black';
    this.can.style.width = '400px';
    this.can.style.height = '500px';
    this.can.width = 800;
    this.can.height = 1000;

    this.keyCan = lowcan;
    this.keyCtx = lowctx;
    this.keyCan.style.border = '1px solid black';
    this.keyCan.width = 600;
    this.keyCan.height = 200;
    this.keyCan.style.width = `${this.keyCan.width}px`;
    this.keyCan.style.height = `${this.keyCan.height}px`;
  }

  render (guesses: string[], position: number[], hints: string[]): void {
    this.ctx.clearRect(0, 0, 1000, 1000);
    this.ctx.fillStyle = '#ffd';
    this.ctx.fillRect(0, 0, 1000, 1200);

    // render blocks
    for (let i = 0; i < guesses.length; ++i) {
      this.ctx.strokeStyle = 'black';

      for (let ii = 0; ii < 5; ++ii) {
        this.ctx.fillStyle = '#fff';
        if (hints.length > i) {
          if (hints[i].charAt(ii) === '1') {
            this.ctx.fillStyle = '#EC9806';
          } else if (hints[i].charAt(ii) === '2') {
            this.ctx.fillStyle = '#3DED97';
          }
        }
        this.ctx.lineWidth = position[0] === i && position[1] === ii ? 3 : 1;
        this.ctx.beginPath();
        this.ctx.roundRect(55 + ii * 140, 50 + i * 155, 120, 120, [30]);
        this.ctx.fill();
        this.ctx.stroke();
      }
    }

    // render letters
    this.ctx.fillStyle = '#000';
    this.ctx.font = '100px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'bottom';
    for (let i = 0; i < guesses.length; ++i) {
      for (let ii = 0; ii < guesses[i].length; ++ii) {
        this.ctx.fillText(guesses[i].charAt(ii), 55 + ii * 140 + 60, 50 + i * 155 + 115);
      }
    }

    this.renderKeys();
  }

  renderKeys (): void {
    this.keyCtx.strokeStyle = 'black';
    this.keyCtx.font = '35px sans-serif';
    this.keyCtx.textAlign = 'center';
    this.keyCtx.textBaseline = 'bottom';

    const off = [30, 45, 75];
    for (let i = 0; i < this.lets.length; ++i) {
      for (let ii = 0; ii < this.lets[i].length; ++ii) {
        this.keyCtx.lineWidth = 1;
        this.keyCtx.beginPath();
        this.keyCtx.roundRect(off[i] + ii * 55, 20 + 55 * i, 45, 45, [10]);
        this.keyCtx.stroke();

        this.keyCtx.fillStyle = '#000';
        this.keyCtx.fillText(this.lets[i].charAt(ii), off[i] + 23 + ii * 55, 63 + 55 * i);
      }
    }
  }
}
customElements.define('wordle-game', Wordle);
