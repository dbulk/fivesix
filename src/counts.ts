import type { Game } from './game';
import type { Stats } from './storage';

/** How games can end, as named in scores.json: won in 1 to 6 guesses, then lost */
export const boardNames: readonly string[] = ['won-1', 'won-2', 'won-3', 'won-4', 'won-5', 'won-6', 'lost'];

/** How many games ended a certain way */
export interface Comparison {
  /** The player's own, as counted by the page around the game */
  readonly mine: number
  /** Everyone's, added up */
  readonly total: number
  readonly players: number
  /** How many players have fewer */
  readonly behind: number
}

export type Comparisons = Partial<Record<string, Comparison>>;

/** What the page around the game provides if it counts everyone's games. Both resolve to every board. */
export interface Counts {
  /** A game has ended this way */
  add: (board: string) => Promise<Comparisons>
  read: () => Promise<Comparisons>
}

export const boardOf = ({ won, guesses }: Pick<Game, 'won' | 'guesses'>): string =>
  won ? `won-${guesses.length}` : 'lost';

/** The player's own games, in the order of boardNames */
export const myGames = ({ wins, losses }: Stats): number[] => [...wins, losses];

/** Everyone's games, in the order of boardNames */
export const everyonesGames = (comparisons: Comparisons): number[] =>
  boardNames.map((name) => comparisons[name]?.total ?? 0);

/** Each as a share of them all, such as "25%", or "–" before there are any */
export function shares (games: number[]): string[] {
  const all = games.reduce((a, b) => a + b, 0);
  return games.map((count) => all === 0 ? '–' : `${Math.round(100 * count / all)}%`);
}
