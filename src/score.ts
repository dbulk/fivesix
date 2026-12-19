export type Hint = 'absent' | 'present' | 'correct';

/** Works on any two strings of the same length, including a pair from encode(). */
export function scoreGuess (guess: string, word: string): Hint[] {
  const hints: Hint[] = Array(word.length).fill('absent');
  const unmatched: Record<string, number> = {};

  // Two passes, so that a misplaced letter is only marked if there's a copy of
  // it in the word that isn't already accounted for.
  for (let i = 0; i < word.length; i++) {
    if (guess[i] === word[i]) {
      hints[i] = 'correct';
    } else {
      unmatched[word[i]] = (unmatched[word[i]] ?? 0) + 1;
    }
  }
  for (let i = 0; i < word.length; i++) {
    if (hints[i] !== 'correct' && (unmatched[guess[i]] ?? 0) > 0) {
      hints[i] = 'present';
      unmatched[guess[i]]--;
    }
  }
  return hints;
}

// A letter substitution, to keep the answer from being readable in the debugger
// or in storage. It only deters peeking: the key is kept right next to the code.
// Encoding keeps equal letters equal, so a guess can be scored by encoding it
// too, without ever decoding the answer.
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
const MULTIPLIERS = [3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25]; // coprime with 26
export const KEY_COUNT = MULTIPLIERS.length * 26;

function cipher (key: number): string {
  const multiplier = MULTIPLIERS[Math.floor(key / 26)];
  return Array.from(ALPHABET, (_, i) => ALPHABET[(i * multiplier + key) % 26]).join('');
}

function substitute (text: string, from: string, to: string): string {
  return Array.from(text, (letter) => to[from.indexOf(letter)]).join('');
}

export const encode = (word: string, key: number): string => substitute(word, ALPHABET, cipher(key));
export const decode = (code: string, key: number): string => substitute(code, cipher(key), ALPHABET);
