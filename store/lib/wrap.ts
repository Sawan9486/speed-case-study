const NBSP = ' ';

/**
 * Prepares a heading or large text so it never ends with one word alone and never breaks
 * inside the shop's name: the last two words, and "Rowe & Lind", are joined with
 * non-breaking spaces. CSS `text-wrap: balance` does the rest.
 */
export function wrap(text: string): string {
  return text.replaceAll('Rowe & Lind', `Rowe${NBSP}&${NBSP}Lind`).replace(/ (\S+)$/, `${NBSP}$1`);
}
