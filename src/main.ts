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
      lowcan.addEventListener('mousemove', (event) => {
        const overKey = this.renderer.inKey(event.offsetX, event.offsetY);
        if (overKey !== this.renderer.overKey) {
          this.renderer.overKey = overKey;
          this.renderer.renderKeys();
        }
      });
      lowcan.addEventListener('mousedown', (event) => {
        const k = this.renderer.inKey(event.offsetX, event.offsetY);
        const isLetter = k.length === 1 && /[a-zA-Z]/.test(k);
        if (isLetter) {
          this.game.doLetter(k);
        } else if (k === '⌫') {
          this.game.doBackSpace();
        } else if (k === '⏎') {
          this.game.doEnter();
        }
      });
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
      this.doLetter(k);
    } else if (k === 'Backspace') {
      this.doBackSpace();
    } else if (k === 'Enter') {
      this.doEnter();
    }
  }

  doLetter (k: string): void {
    if (this.currentCol < 4 || (this.currentCol === 4 && this.guesses[this.currentRow].length === 4)) {
      this.guesses[this.currentRow] += k.toUpperCase();
      this.currentCol++;
      this.render();
    }
  }

  doBackSpace (): void {
    if (this.guesses[this.currentRow].length > 0) {
      this.guesses[this.currentRow] = this.guesses[this.currentRow].slice(0, -1);
      this.currentCol--;
      this.render();
    }
  }

  doEnter (): void {
    const isWord = this.validateWord(this.guesses[this.currentRow]);
    if (isWord) {
      this.updateHints();
      this.currentRow++;
      this.currentCol = 0;
      this.render();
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
  overKey: string = '';
  private can!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private keyCan!: HTMLCanvasElement;
  private keyCtx!: CanvasRenderingContext2D;
  private readonly letters = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM⌫⏎'];
  private readonly keySize = 45;
  private readonly keySpacing = 10;
  private readonly keyHOffset = [30, 45, 75];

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
    this.keyCan.style.marginTop = '15px';
  }

  render (guesses: string[], position: number[], hints: string[]): void {
    this.ctx.clearRect(0, 0, 1000, 1000);
    this.ctx.fillStyle = '#ded';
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
    this.keyCtx.clearRect(0, 0, this.keyCan.width, this.keyCan.height);
    this.keyCtx.strokeStyle = 'black';
    this.keyCtx.font = '35px sans-serif';
    this.keyCtx.textAlign = 'center';
    this.keyCtx.textBaseline = 'bottom';

    for (let i = 0; i < this.letters.length; ++i) {
      for (let ii = 0; ii < this.letters[i].length; ++ii) {
        this.keyCtx.lineWidth = this.overKey === this.letters[i].charAt(ii) ? 3 : 1;
        this.keyCtx.beginPath();
        this.keyCtx.roundRect(this.keyHOffset[i] + ii * (this.keySize + this.keySpacing), 20 + (this.keySize + this.keySpacing) * i, this.keySize, this.keySize, [10]);
        this.keyCtx.stroke();

        this.keyCtx.fillStyle = '#000';
        this.keyCtx.fillText(this.letters[i].charAt(ii), this.keyHOffset[i] + 23 + ii * (this.keySize + this.keySpacing), 63 + (this.keySize + this.keySpacing) * i);
      }
    }
  }

  inKey (x: number, y: number): string {
    //    20 + (this.keySize + this.keySpacing) * i
    y -= 20;
    let row = null;
    if (y > 0 && y < (this.keySize)) {
      row = 0;
    } else if (y > (this.keySize + this.keySpacing) && y < (this.keySize * 2 + this.keySpacing)) {
      row = 1;
    } else if (y > (this.keySize * 2 + this.keySpacing * 2) && y < (this.keySize * 3 + this.keySpacing * 2)) {
      row = 2;
    }
    if (row === null) {
      return '';
    }
    x -= this.keyHOffset[row];
    x = x / (this.keySize + this.keySpacing);
    const xind = Math.floor(x);
    if (xind >= 0 && xind < this.letters[row].length && x - xind < (1 - this.keySpacing / this.keySize)) {
      return this.letters[row].charAt(xind);
    }
    return '';
  }
}
customElements.define('wordle-game', Wordle);
