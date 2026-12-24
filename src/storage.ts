import { Store } from '@dbulk/game-shell';
import { MAX_GUESSES, type Game, type SavedGame } from './game';

export interface Stats {
  /** wins[n] is the number of games won in n + 1 guesses. */
  wins: number[]
  losses: number
  streak: number
  bestStreak: number
}

const store = new Store('fivesix:');
const oldStore = new Store('wordle:'); // from before the game was renamed

const load = <T>(key: string): T | null => (store.load(key) ?? oldStore.load(key)) as T | null;

export const loadGame = (): SavedGame | null => load<SavedGame>('game');

export function saveGame ({ code, key, guesses }: Game): void {
  store.save('game', { code, key, guesses });
}

export function loadPlayed (): string[] {
  const played = load<string[]>('played');
  return Array.isArray(played) ? played : [];
}

export const savePlayed = (played: string[]): void => { store.save('played', played); };

export function loadStats (): Stats {
  const stats = load<Stats>('stats');
  if (stats !== null && Array.isArray(stats.wins) && stats.wins.length === MAX_GUESSES) {
    return stats;
  }
  return { wins: Array(MAX_GUESSES).fill(0), losses: 0, streak: 0, bestStreak: 0 };
}

export function recordResult (game: Game): void {
  const stats = loadStats();
  if (game.won) {
    stats.wins[game.guesses.length - 1]++;
    stats.streak++;
    stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
  } else {
    stats.losses++;
    stats.streak = 0;
  }
  store.save('stats', stats);
}
