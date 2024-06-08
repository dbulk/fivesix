import words from './words.json';

class Wordle extends HTMLElement {
  ctx!: CanvasRenderingContext2D;
  game: Game;

  constructor () {
    super();
    this.game = new Game();
    this.renderer = new Renderer();
  }

  connectedCallback (): void {
    const can = document.createElement('canvas');
    this.shadowRoot?.appendChild(can);
    const ctx = can.getContext('2d');
    if (ctx === null) {
      console.error('Cannot create context');
    } else {
      this.ctx = ctx;
    }
  }
}

class Game {
  word: string = 'abcde';
  private guesses = ['', '', '', '', '', ''];
  constructor () {
    this.newGame();
  }

  newGame (): void {
    const ind = Math.floor(Math.random() * words.length);
    this.word = `${words[ind]}`;
    words.splice(ind, 1);
    this.guesses = ['', '', '', '', '', ''];
  }
}
customElements.define('wordle-game', Wordle);
