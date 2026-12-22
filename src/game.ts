import answers from './words.json' with { type: 'json' };
import extraGuesses from './guesses.json' with { type: 'json' };
import type { Random } from './random.ts';
import { decode, encode, KEY_COUNT, scoreGuess, type Hint } from './score.ts';

// Words that can be the answer are in words.json; guesses.json has the more
// obscure ones that are accepted as guesses but never picked.
const answerSet = new Set(answers);
const validGuesses = new Set([...answers, ...extraGuesses]);

export const WORD_LENGTH = 5;
export const MAX_GUESSES = 6;

export interface SavedGame {
  code: string
  key: number
  guesses: string[]
}

/** Rules and state for a single game. Words are lowercase throughout. */
export class Game {
  /** The answer, scrambled with `key`. */
  readonly code: string;
  readonly key: number;
  readonly guesses: string[] = [];
  readonly hints: Hint[][] = [];
  draft = '';

  constructor (code: string, key: number) {
    this.code = code;
    this.key = key;
  }

  /** Start a game with a random word, avoiding the ones in `played`. */
  static random (played: string[], random: Random): Game {
    const seen = new Set(played);
    const fresh = answers.filter((w) => !seen.has(w));
    const pool = fresh.length > 0 ? fresh : answers;
    const key = Math.floor(random() * KEY_COUNT);
    return new Game(encode(pool[Math.floor(random() * pool.length)], key), key);
  }

  /** Rebuild a saved game, or return null if the data isn't usable. */
  static restore (saved: SavedGame | null): Game | null {
    if (
      typeof saved?.code !== 'string' || !Array.isArray(saved.guesses) ||
      !Number.isInteger(saved.key) || saved.key < 0 || saved.key >= KEY_COUNT
    ) {
      return null;
    }
    const game = new Game(saved.code, saved.key);
    if (!answerSet.has(game.reveal())) {
      return null;
    }
    for (const guess of saved.guesses) {
      game.draft = guess;
      if (game.submit() !== null) {
        return null;
      }
    }
    return game;
  }

  get won (): boolean {
    return this.hints[this.hints.length - 1]?.every((hint) => hint === 'correct') ?? false;
  }

  get over (): boolean {
    return this.won || this.guesses.length >= MAX_GUESSES;
  }

  /** Decode the answer. Not needed while playing, only once a game is done with. */
  reveal (): string {
    return decode(this.code, this.key);
  }

  type (letter: string): void {
    if (!this.over && this.draft.length < WORD_LENGTH) {
      this.draft += letter.toLowerCase();
    }
  }

  backspace (): void {
    this.draft = this.draft.slice(0, -1);
  }

  /** Submit the draft. Returns the reason if it was rejected, otherwise null. */
  submit (): string | null {
    if (this.over) {
      return 'Game over';
    }
    if (this.draft.length !== WORD_LENGTH) {
      return 'Not enough letters';
    }
    if (!validGuesses.has(this.draft)) {
      return 'Not in word list';
    }
    this.guesses.push(this.draft);
    this.hints.push(scoreGuess(encode(this.draft, this.key), this.code));
    this.draft = '';
    return null;
  }

  /** The best hint seen so far for each guessed letter. */
  letterHints (): Map<string, Hint> {
    const rank: Hint[] = ['absent', 'present', 'correct'];
    const best = new Map<string, Hint>();
    this.guesses.forEach((guess, row) => {
      this.hints[row].forEach((hint, col) => {
        const current = best.get(guess[col]);
        if (current === undefined || rank.indexOf(hint) > rank.indexOf(current)) {
          best.set(guess[col], hint);
        }
      });
    });
    return best;
  }

  shareText (): string {
    const squares = { absent: '⬜', present: '🟨', correct: '🟩' };
    const score = this.won ? this.guesses.length : 'X';
    const rows = this.hints.map((row) => row.map((hint) => squares[hint]).join(''));
    return [`FiveSix ${score}/${MAX_GUESSES}`, '', ...rows].join('\n');
  }
}
