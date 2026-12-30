import { StartScreen, bylineAttributes, el, hostByline, hostLogo, link, ownsKey, reducedMotion, type Comparisons, type Content, type Counts } from '@dbulk/game-shell';
import { makeTiles } from './backdrop.ts';
import { boardNames, boardOf, everyonesGames, myGames, shares } from './counts';
import { Game, MAX_GUESSES, WORD_LENGTH } from './game';
import { LOGO } from './logo.ts';
import { seeded } from './random';
import { loadGame, loadPlayed, loadStats, recordResult, saveGame, savePlayed } from './storage';
import styles from './styles';

const HELP = `Find the ${WORD_LENGTH}-letter word in ${MAX_GUESSES} guesses.

Green: the right letter in the right place
Gold, with a dashed edge: in the word, but somewhere else
Gray: not in the word`;

const REPO = 'https://github.com/dbulk/fivesix';

const credits = (): Content => [
  el('p', {}, 'Made by ', link('Dave Bulkin', 'https://dave.bulkin.net'),
    '\nCode on ', link('GitHub', REPO), ', under the ', link('MIT license', `${REPO}/blob/main/LICENSE`),
    '\nWord lists from ', link('12dicts', 'https://wordlist.aspell.net/12dicts/'), ' by Alan Beale and ', link('SCOWL', 'https://wordlist.aspell.net/'), ' by Kevin Atkinson',
    '\nLogo lettering from ', link('Rubik One', 'https://github.com/google/fonts/tree/main/ofl/rubikone'), ' by Hubert and Fischer')
];

const KEY_ROWS = [
  [...'qwertyuiop'],
  [...'asdfghjkl'],
  ['Enter', ...'zxcvbnm', 'Backspace']
];
const PRAISE = ['Genius!', 'Magnificent!', 'Impressive!', 'Splendid!', 'Great!', 'Phew!'];

// When the last tile finishes flipping; matches --flip and --stagger in styles.ts
const REVEAL_MS = 4 * 220 + 450;

class FiveSix extends HTMLElement {
  static readonly observedAttributes = bylineAttributes;
  /** Set by a page that counts everyone's games. Without it, there are only the player's own. */
  counts: Counts | undefined = undefined;
  private game!: Game;
  private saved: Game | null = null; // from before the start screen
  private revealTimer: number | undefined;

  private readonly message = el('p', { className: 'message', role: 'status' });
  private readonly announcer = el('p', { className: 'sr-only', role: 'status' });
  private readonly dialog = el('dialog', { ariaLabel: 'Stats' });
  private readonly rows: HTMLElement[] = [];
  private readonly tiles: HTMLElement[][] = [];
  private readonly keys = new Map<string, HTMLButtonElement>();
  private readonly page = el('div', { className: 'game' });
  private readonly start = new StartScreen({
    name: 'FiveSix',
    logo: LOGO,
    backdrop: makeTiles(),
    onPlay: () => { this.play(true); },
    onResume: () => { this.play(false); },
    pages: {
      Stats: () => this.statsContent(false),
      'How to Play': () => [HELP],
      Credits: () => [...hostLogo(this), ...credits()]
    }
  });

  constructor () {
    super();
    this.attachShadow({ mode: 'open' }).append(
      el('style', {}, styles),
      this.page,
      this.dialog,
      this.start.element
    );
    this.page.append(
      el('header', {},
        el('h1', {}, 'FiveSix'),
        this.button('Menu', () => { this.showStart(this.game); }),
        this.button('Stats', () => { this.showStats(); }),
        this.button('New Game', () => { this.newGame(); })
      ),
      this.message,
      this.announcer,
      this.buildBoard(),
      this.buildKeyboard()
    );
    // Pressing on the dimmed game around the dialog closes it. On press, not click, or the click that opens it would close it too.
    this.addEventListener('pointerdown', (event) => {
      if (this.dialog.open && !event.composedPath().includes(this.dialog)) {
        this.dialog.close();
      }
    });
    this.dialog.addEventListener('close', () => { this.page.inert = false; });
  }

  connectedCallback (): void {
    document.addEventListener('keydown', this.onKeyDown);
    this.dialog.close();
    this.showStart(Game.restore(loadGame()));
  }

  /** With the game to go back to, if there's one */
  private showStart (saved: Game | null): void {
    clearTimeout(this.revealTimer);
    this.revealTimer = undefined;
    this.saved = saved;
    this.page.hidden = true;
    this.start.show(saved !== null && !saved.over && saved.guesses.length > 0);
    this.start.focus();
  }

  /** A page around the game can say whose site it is, under the game's name */
  attributeChangedCallback (): void {
    this.start.setByline(hostByline(this));
  }

  private play (fresh: boolean): void {
    this.start.hide();
    this.page.hidden = false;
    const { saved } = this;
    if (saved === null) {
      this.startGame(loadPlayed());
      return;
    }
    this.game = saved;
    if (fresh && (saved.over || saved.guesses.length > 0)) { // otherwise its word is still unseen
      this.newGame();
    } else {
      this.render();
    }
  }

  disconnectedCallback (): void {
    document.removeEventListener('keydown', this.onKeyDown);
    clearTimeout(this.revealTimer);
    this.revealTimer = undefined;
    this.start.stop();
  }

  private button (label: string, onClick: () => void, className = ''): HTMLButtonElement {
    const button = el('button', { type: 'button', className }, label);
    button.addEventListener('click', onClick);
    // Don't take focus on click, or the next Enter would press the button again
    button.addEventListener('mousedown', (event) => { event.preventDefault(); });
    return button;
  }

  private buildBoard (): HTMLElement {
    const board = el('div', { className: 'board', role: 'group', ariaLabel: 'Guesses' });
    for (let r = 0; r < MAX_GUESSES; r++) {
      const row = el('div', { className: 'row' });
      const tiles = Array.from({ length: WORD_LENGTH }, (_, col) => {
        const tile = el('div', { className: 'tile', role: 'img' });
        tile.style.setProperty('--col', String(col));
        return tile;
      });
      row.append(...tiles);
      board.append(row);
      this.rows.push(row);
      this.tiles.push(tiles);
    }
    return board;
  }

  private buildKeyboard (): HTMLElement {
    const keyboard = el('div', { className: 'keyboard', role: 'group', ariaLabel: 'Keyboard' });
    for (const row of KEY_ROWS) {
      const rowElement = el('div', { className: 'keys' });
      for (const key of row) {
        const label = key === 'Backspace' ? '⌫' : key;
        const button = this.button(label, () => { this.press(key); }, key.length > 1 ? 'wide' : '');
        button.ariaLabel = key;
        this.keys.set(key, button);
        rowElement.append(button);
      }
      keyboard.append(rowElement);
    }
    return keyboard;
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (!ownsKey(event, this)) {
      return;
    }
    if (this.start.shown) {
      if (event.key === 'Escape') {
        this.start.back();
      }
      return;
    }
    if (this.dialog.open && event.key === 'Escape') {
      this.dialog.close();
      return;
    }
    // Leave browser shortcuts like ctrl+R alone
    if (event.ctrlKey || event.metaKey || event.altKey || this.dialog.open) {
      return;
    }
    if (event.key === 'Enter') {
      // Enter on a focused button already clicks it
      if (!event.repeat && !(event.composedPath()[0] instanceof HTMLButtonElement)) {
        this.press('Enter');
      }
    } else if (event.key === 'Backspace' || /^[a-z]$/i.test(event.key)) {
      this.press(event.key);
    }
  };

  private press (key: string): void {
    if (this.game.over) {
      // Wait for the result to be shown before Enter starts another
      if (key === 'Enter' && this.revealTimer === undefined) {
        this.newGame();
      }
      return;
    }
    this.message.textContent = '';
    if (key === 'Enter') {
      this.submit();
      return;
    }
    if (key === 'Backspace') {
      this.game.backspace();
    } else {
      this.game.type(key);
    }
    this.render();
  }

  private submit (): void {
    const row = this.rows[this.game.guesses.length];
    const problem = this.game.submit();
    if (problem !== null) {
      this.message.textContent = problem;
      if (!reducedMotion()) {
        const steps = [0, -6, 6, -6, 6, 0].map((x) => ({ transform: `translateX(${x}px)` }));
        row.animate(steps, 350);
      }
      return;
    }
    row.classList.add('reveal');
    const turn = this.game.guesses.length;
    const spoken = this.game.hints[turn - 1].map((hint, i) => `${this.game.guesses[turn - 1][i]} ${hint}`);
    this.announcer.textContent = `Guess ${turn}: ${spoken.join(', ')}`;
    saveGame(this.game);
    this.render();
    if (this.game.over) {
      recordResult(this.game);
      const everyone = this.counts?.add(boardOf(this.game));
      everyone?.catch(() => { /* Starting another game first leaves nobody else to catch it */ });
      this.revealTimer = window.setTimeout(() => {
        this.revealTimer = undefined;
        this.message.textContent = this.resultText();
        this.showStats(everyone);
      }, reducedMotion() ? 0 : REVEAL_MS);
    }
  }

  private newGame (): void {
    clearTimeout(this.revealTimer);
    this.revealTimer = undefined;
    this.dialog.close();

    // A word is only listed once its game is over, so the list can't give away
    // the current one. If it's there already, every word has been played and
    // the cycle starts over.
    const word = this.game.reveal();
    const played = loadPlayed();
    const updated = played.includes(word) ? [word] : [...played, word];
    savePlayed(updated);
    this.startGame(updated);
  }

  private startGame (played: string[]): void {
    this.game = Game.random(played, seeded(Date.now()));
    saveGame(this.game);

    this.message.textContent = '';
    this.announcer.textContent = '';
    this.rows.forEach((row) => { row.classList.remove('reveal'); });
    this.render();
  }

  private resultText (): string {
    return this.game.won
      ? PRAISE[this.game.guesses.length - 1]
      : `The word was ${this.game.reveal().toUpperCase()}`;
  }

  private render (): void {
    const { guesses, hints, draft } = this.game;
    this.tiles.forEach((tiles, r) => {
      const text = r === guesses.length ? draft : guesses[r] ?? '';
      tiles.forEach((tile, c) => {
        const letter = text[c] ?? '';
        const hint = hints[r]?.[c];
        tile.textContent = letter;
        tile.ariaLabel = letter === '' ? 'empty' : [letter, hint].filter(Boolean).join(', ');
        tile.classList.toggle('filled', letter !== '');
        setHint(tile, hint);
      });
    });
    const letterHints = this.game.letterHints();
    for (const [key, button] of this.keys) {
      const hint = letterHints.get(key);
      setHint(button, hint);
      button.ariaLabel = [key, hint].filter(Boolean).join(', ');
    }
  }

  /** The latest game stands out once it's finished */
  private statsContent (finished: boolean, everyone = this.counts?.read()): HTMLElement[] {
    const stats = loadStats();
    const { losses, streak, bestStreak } = stats;
    const games = myGames(stats);
    const played = games.reduce((a, b) => a + b, 0);
    const won = played - losses;
    const totals: Array<[string, number | string]> = [
      ['Played', played],
      ['Won', played === 0 ? '–' : `${Math.round(100 * won / played)}%`],
      ['Streak', streak],
      ['Best', bestStreak]
    ];
    return [
      el('dl', { className: 'totals' },
        ...totals.map(([name, value]) => el('div', {}, el('dt', {}, name), el('dd', {}, String(value))))
      ),
      this.gamesTable(games, finished ? boardOf(this.game) : undefined, everyone)
    ];
  }

  private showStats (everyone = this.counts?.read()): void {
    const finished = this.game.over && this.revealTimer === undefined;

    const actions = finished
      ? [
          this.button('New Game', () => { this.newGame(); }, 'primary'),
          this.button('Share', () => { void this.share(); })
        ]
      : [this.button('Close', () => { this.dialog.close(); })];

    this.dialog.replaceChildren(
      el('h2', {}, finished ? this.resultText() : 'Stats'),
      ...this.statsContent(finished, everyone),
      el('div', { className: 'actions' }, ...actions)
    );
    if (!this.dialog.open) {
      // Not modal, which would shut off the whole page around the game as well
      this.dialog.show();
      this.page.inert = true;
    }
    actions[0].focus();
  }

  /** The player's own games by how they ended, joined by everyone's if they arrive */
  private gamesTable (games: number[], latest?: string, everyone?: Promise<Comparisons>): HTMLTableElement {
    const most = Math.max(1, ...games);
    const mine = shares(games);
    const heading = el('th', { scope: 'col' }, 'Everyone');
    heading.style.visibility = 'hidden'; // keeps its place, so nothing moves when they arrive
    const cells = boardNames.map(() => el('td'));
    const rows = boardNames.map((name, i) => {
      const bar = el('span', { className: 'bar' }, String(games[i]));
      bar.style.width = `${100 * games[i] / most}%`;
      bar.classList.toggle('latest', name === latest);
      const label = name === 'lost' ? 'Lost' : String(i + 1);
      return el('tr', { className: name }, el('th', { scope: 'row' }, label), el('td', {}, bar), el('td', {}, mine[i]));
    });
    const headings = el('tr', {}, ...['Guesses', 'Games', 'You'].map((text) => el('th', { scope: 'col' }, text)));
    if (everyone !== undefined) {
      headings.append(heading);
      rows.forEach((row, i) => { row.append(cells[i]); });
    }
    everyone?.then((comparisons) => {
      heading.style.visibility = '';
      shares(everyonesGames(comparisons)).forEach((share, i) => { cells[i].textContent = share; });
    }).catch(() => { /* The player's own are enough */ });

    return el('table', { className: 'chart' },
      el('thead', {}, headings),
      el('tbody', {}, ...rows)
    );
  }

  private async share (): Promise<void> {
    let result = 'Copied to clipboard';
    try {
      await navigator.clipboard.writeText(this.game.shareText());
    } catch {
      result = 'Couldn’t copy to clipboard';
    }
    this.dialog.close();
    this.message.textContent = result;
  }
}

function setHint (element: HTMLElement, hint: string | undefined): void {
  if (hint === undefined) {
    delete element.dataset.hint;
  } else {
    element.dataset.hint = hint;
  }
}

customElements.define('fivesix-game', FiveSix);
