import { MAX_GUESSES, type Game, type SavedGame } from './game';

export interface Stats {
  /** wins[n] is the number of games won in n + 1 guesses. */
  wins: number[]
  losses: number
  streak: number
  bestStreak: number
}

// Storage can be unavailable (private browsing, blocked cookies). The game is
// still playable without it, so failures are ignored.
function load<T> (key: string): T | null {
  try {
    // Saves from before the game was renamed are under wordle:
    const saved = localStorage.getItem(`fivesix:${key}`) ?? localStorage.getItem(`wordle:${key}`);
    return JSON.parse(saved ?? 'null');
  } catch {
    return null;
  }
}

function save (key: string, value: unknown): void {
  try {
    localStorage.setItem(`fivesix:${key}`, JSON.stringify(value));
  } catch { /* As above */ }
}

export const loadGame = (): SavedGame | null => load<SavedGame>('game');

export function saveGame ({ code, key, guesses }: Game): void {
  save('game', { code, key, guesses });
}

export function loadPlayed (): string[] {
  const played = load<string[]>('played');
  return Array.isArray(played) ? played : [];
}

export const savePlayed = (played: string[]): void => { save('played', played); };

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
  save('stats', stats);
}
