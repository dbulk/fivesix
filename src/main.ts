import words from "./words.json";
const wordSet = new Set(words);

class Wordle extends HTMLElement {
  ctx!: CanvasRenderingContext2D;
  game: Game;
  renderer: Renderer;

  constructor() {
    super();
    this.renderer = new Renderer();
    this.game = new Game(this.renderer);
  }

  connectedCallback(): void {
    const shadow = this.attachShadow({ mode: "open" });

    const div = document.createElement("div");
    div.style.display = "flex";
    div.style.alignItems = "center";
    div.style.justifyContent = "center";
    div.style.flexDirection = "column";

    const can = document.createElement("canvas");
    can.tabIndex = 0;
    const uidiv = document.createElement("div");
    uidiv.style.display = "flex";
    uidiv.style.flexDirection = "row";
    const msg = document.createElement("p");
    msg.style.fontFamily = "sans-serif";
    msg.style.fontSize = "18px";
    msg.style.margin = "10px 0px 0px 0px";
    msg.innerHTML = "";
    msg.style.width = "200px";
    msg.style.userSelect = 'none';

    const buttonStyle = document.createElement("style");
    buttonStyle.textContent = `
    button {
      background-color: #fff;
      border: 1px solid #d5d9d9;
      border-radius: 8px;
      box-shadow: rgba(213, 217, 217, .5) 0 2px 5px 0;
      box-sizing: border-box;
      color: #0f1111;
      cursor: pointer;
      display: inline-block;
      font-family: "Amazon Ember",sans-serif;
      font-size: 18px;
      line-height: 29px;
      padding: 0 10px 0 11px;
      position: relative;
      text-align: center;
      text-decoration: none;
      user-select: none;
      -webkit-user-select: none;
      touch-action: manipulation;
      vertical-align: middle;
      width: 120px;
     }
    
     button:hover {
      background-color: #f7fafa;
      }
    
    button:focus {
      border-color: #008296;
      box-shadow: rgba(213, 217, 217, .5) 0 2px 5px 0;
      outline: 0;
    }
    `;

    uidiv.appendChild(msg);
    const newGameButton = document.createElement("button");
    newGameButton.textContent = "New Game";
    newGameButton.appendChild(buttonStyle);
    uidiv.style.paddingBottom = "5px";
    uidiv.appendChild(newGameButton);
    const lowcan = document.createElement("canvas");

    uidiv.style.marginLeft = 'auto';
    uidiv.style.marginRight = 'auto';
    div.style.marginLeft = 'auto';
    div.style.marginRight = 'auto';
    can.style.marginLeft = 'auto';
    can.style.marginRight = 'auto';
    lowcan.style.marginLeft = 'auto';
    lowcan.style.marginRight = 'auto';


    shadow.appendChild(div);
    div.appendChild(uidiv);
    div.appendChild(can);
    div.appendChild(lowcan);

    this.game.msg = msg;

    const ctx = can.getContext("2d");
    const lowctx = lowcan.getContext("2d");

    newGameButton.addEventListener("click", () => {
      this.game.newGame();
      can.focus();
    });

    if (ctx === null || lowctx === null) {
      console.error("Cannot create context");
    } else {
      this.ctx = ctx;
      this.renderer.setCanvas(can, ctx, lowcan, lowctx);
      this.game.newGame();
      document.addEventListener("keydown", (event) => {
        this.game.keyEvent(event);
      });
      lowcan.addEventListener("mousemove", (event) => {
        if(this.game.gameOver) {
          return;
        }
        const overKey = this.renderer.inKey(event.offsetX, event.offsetY);
        if (overKey !== this.renderer.overKey) {
          this.renderer.overKey = overKey;
          this.renderer.renderKeys(this.game.keyboardStatus);
        }
      });
      lowcan.addEventListener("mousedown", (event) => {
        const k = this.renderer.inKey(event.offsetX, event.offsetY);
        const isLetter = k.length === 1 && /[a-zA-Z]/.test(k);
        if (isLetter) {
          this.game.doLetter(k);
        } else if (k === "⌫") {
          this.game.doBackSpace();
        } else if (k === "⏎") {
          this.game.doEnter();
        }
      });
    }
  }
}

class Game {
  word: string = "abcde";
  currentRow = 0;
  currentCol = 0;
  msg!: HTMLParagraphElement;
  gameOver = false;

  private guesses = ["", "", "", "", "", ""];
  private hints = ["", "", "", "", "", ""];
  keyboardStatus: Record<string, string> = {};

  private readonly renderer: Renderer;

  constructor(renderer: Renderer) {
    this.renderer = renderer;
  }

  newGame(): void {
    const ind = Math.floor(Math.random() * words.length);
    this.word = words[ind].toUpperCase();
    words.splice(ind, 1);
    this.guesses = ["", "", "", "", "", ""];
    this.hints = ["", "", "", "", "", ""];
    this.currentRow = 0;
    this.currentCol = 0;
    this.keyboardStatus = {};
    this.gameOver = false;
    this.msg.innerText = "";
    this.render();
  }

  keyEvent(event: KeyboardEvent): void {
    if (this.currentRow >= this.guesses.length) {
      // game is over;
      return;
    }
    const k = event.key;
    const isLetter = k.length === 1 && /[a-zA-Z]/.test(k);
    if (isLetter) {
      this.doLetter(k);
    } else if (k === "Backspace") {
      this.doBackSpace();
    } else if (k === "Enter") {
      this.doEnter();
    }
  }

  doLetter(k: string): void {
    if(this.gameOver) {
      return;
    }
    this.msg.innerText = "";
    if (
      this.currentCol < 4 ||
      (this.currentCol === 4 && this.guesses[this.currentRow].length === 4)
    ) {
      this.guesses[this.currentRow] += k.toUpperCase();
      this.currentCol++;
      this.render();
    }
  }

  doBackSpace(): void {
    if(this.gameOver) {
      return;
    }
    this.msg.innerText = "";
    if (this.guesses[this.currentRow].length > 0) {
      this.guesses[this.currentRow] = this.guesses[this.currentRow].slice(
        0,
        -1
      );
      this.currentCol--;
      this.render();
    }
  }

  doEnter(): void {
    if(this.gameOver) {
      return;
    }
    this.msg.innerText = "";
    const isWord = this.validateWord(this.guesses[this.currentRow]);
    if (isWord) {
      this.updateHints();
      this.currentRow++;
      this.currentCol = 0;
      this.render();
      if (this.guesses[this.currentRow - 1] === this.word) {
        this.msg.innerText = "YOU WIN!";
        this.gameOver = true;
      } else if (this.currentRow > 5) {
        this.msg.innerText = `The word was ${this.word}`;
        this.gameOver = true;
      }
    }
  }

  render(): void {
    this.renderer.render(
      this.guesses,
      [this.currentRow, this.currentCol],
      this.hints,
      this.keyboardStatus
    );
  }

  validateWord(word: string): boolean {
    if (word.length !== 5) {
      this.msg.innerText = "Enter a 5 Letter Word";
      return false;
    }
    if (!wordSet.has(word.toLowerCase())) {
      this.msg.innerText = "Not in Word List";
      return false;
    }
    return true;
  }

  updateHints(): void {
    // The encodes hints as:
    //  '0' no match
    //  '1' incorrect placement
    //  '2' correct placement.
    //
    // Note that this requires two passes because doing this all
    // at once wouldn't correctly mark as 'no match' those letters
    // that are incorrectly placed but already matched elsewhere.
    const guess = this.guesses[this.currentRow];
    let hint = "";
    const correctPositions: boolean[] = Array(5).fill(false);
    const wordLetterCount: Record<string, number> = {};

    // Populate wordLetterCount with counts of each letter in the target word
    for (let i = 0; i < 5; i++) {
      const letter = this.word[i];
      wordLetterCount[letter] = (wordLetterCount[letter] ?? 0) + 1;
    }

    // First pass to identify correct positions
    for (let i = 0; i < 5; i++) {
      const guessLetter = guess[i];
      if (guess[i] === this.word[i]) {
        hint += "2";
        correctPositions[i] = true;
        wordLetterCount[guessLetter]--;
        this.keyboardStatus[guessLetter] = "2";
      } else {
        hint += "0";
        if (
          this.word.includes(guessLetter) &&
          (wordLetterCount[guessLetter] ?? 0) > 0
        ) {
          this.keyboardStatus[guessLetter] =
            this.keyboardStatus[guessLetter] === "2" ? "2" : "1"; // Update to yellow only if it's not already green
        } else {
          this.keyboardStatus[guessLetter] =
            this.keyboardStatus[guessLetter] ?? "0"; // Default to grey if not already set
        }
      }
    }

    // Second pass to identify present but wrong positions (yellow)
    for (let i = 0; i < 5; i++) {
      const guessLetter = guess[i];
      if (hint[i] === "0" && wordLetterCount[guessLetter] > 0) {
        hint = hint.slice(0, i) + "1" + hint.slice(i + 1);
        wordLetterCount[guessLetter]--;
        this.keyboardStatus[guessLetter] =
          this.keyboardStatus[guessLetter] === "2" ? "2" : "1"; // Update to yellow only if it's not already green
      }
    }

    this.hints[this.currentRow] = hint;
  }
}

class Renderer {
  overKey: string = "";
  private can!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private keyCan!: HTMLCanvasElement;
  private keyCtx!: CanvasRenderingContext2D;
  private readonly letters = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM⌫⏎"];
  private readonly keySize = 30;
  private readonly keySpacing = 5;
  private readonly keyHOffset = [8, 20, 40];
  private readonly colormap = { 0: "#DADADA", 1: "#EC9806", 2: "#3DED97" };

  setCanvas(
    can: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    lowcan: HTMLCanvasElement,
    lowctx: CanvasRenderingContext2D
  ): void {
    this.can = can;
    this.ctx = ctx;
    this.can.style.border = "1px solid black";
    this.can.width = 800;
    this.can.height = 1000;
    this.can.style.width = `${this.can.width*0.4}px`;
    this.can.style.height = `${this.can.height*0.4}px`;

    this.keyCan = lowcan;
    this.keyCtx = lowctx;
    this.keyCan.style.border = "1px solid black";
    this.keyCan.width = 360;
    this.keyCan.height = 120;
    this.keyCan.style.width = `${this.keyCan.width}px`;
    this.keyCan.style.height = `${this.keyCan.height}px`;
    this.keyCan.style.marginTop = "15px";
  }

  render(
    guesses: string[],
    position: number[],
    hints: string[],
    keyStatus: Record<string, string>
  ): void {
    this.ctx.clearRect(0, 0, 1000, 1000);
    this.ctx.fillStyle = "#ded";
    this.ctx.fillRect(0, 0, 1000, 1200);

    // render blocks
    for (let i = 0; i < guesses.length; ++i) {
      this.ctx.strokeStyle = "black";

      for (let ii = 0; ii < 5; ++ii) {
        this.ctx.fillStyle = "#fff";
        if (hints.length > i) {
          const color = this.colormap[hints[i][ii]];
          if (color !== undefined) {
            this.ctx.fillStyle = color;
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
    this.ctx.fillStyle = "#000";
    this.ctx.font = "100px sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "bottom";
    for (let i = 0; i < guesses.length; ++i) {
      for (let ii = 0; ii < guesses[i].length; ++ii) {
        this.ctx.fillText(
          guesses[i].charAt(ii),
          55 + ii * 140 + 60,
          50 + i * 155 + 115
        );
      }
    }

    this.renderKeys(keyStatus);
  }

  renderKeys(status: Record<string, string>): void {
    this.keyCtx.clearRect(0, 0, this.keyCan.width, this.keyCan.height);
    this.keyCtx.strokeStyle = "black";
    this.keyCtx.font = "24px sans-serif";
    this.keyCtx.textAlign = "center";
    this.keyCtx.textBaseline = "bottom";

    for (let i = 0; i < this.letters.length; ++i) {
      for (let ii = 0; ii < this.letters[i].length; ++ii) {
        const letterStatus = status[this.letters[i][ii]];
        if (letterStatus === undefined) {
          this.keyCtx.fillStyle = "#fff";
        } else {
          this.keyCtx.fillStyle = this.colormap[letterStatus];
        }
        this.keyCtx.lineWidth =
          this.overKey === this.letters[i].charAt(ii) ? 3 : 1;
        this.keyCtx.beginPath();
        this.keyCtx.roundRect(
          this.keyHOffset[i] + ii * (this.keySize + this.keySpacing),
          10 + (this.keySize + this.keySpacing) * i,
          this.keySize,
          this.keySize,
          [8]
        );
        this.keyCtx.stroke();
        this.keyCtx.fill();

        this.keyCtx.fillStyle = "#000";
        this.keyCtx.fillText(
          this.letters[i].charAt(ii),
          this.keyHOffset[i] + 15 + ii * (this.keySize + this.keySpacing),
          39 + (this.keySize + this.keySpacing) * i
        );
      }
    }
  }

  inKey(x: number, y: number): string {
    y -= 10;
    let row = null;
    if (y > 0 && y < this.keySize) {
      row = 0;
    } else if (
      y > this.keySize + this.keySpacing &&
      y < this.keySize * 2 + this.keySpacing
    ) {
      row = 1;
    } else if (
      y > this.keySize * 2 + this.keySpacing * 2 &&
      y < this.keySize * 3 + this.keySpacing * 2
    ) {
      row = 2;
    }
    if (row === null) {
      return "";
    }
    x -= this.keyHOffset[row];
    x = x / (this.keySize + this.keySpacing);
    const xind = Math.floor(x);
    if (
      xind >= 0 &&
      xind < this.letters[row].length &&
      x - xind < 1 - this.keySpacing / this.keySize
    ) {
      return this.letters[row].charAt(xind);
    }
    return "";
  }
}
customElements.define("wordle-game", Wordle);
