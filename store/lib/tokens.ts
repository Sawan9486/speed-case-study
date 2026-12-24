import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readColourTokens } from './contrast';

/** Colour tokens read from styles/tokens.css at build time (server only). */
export function colourTokens(): Record<string, string> {
  return readColourTokens(readFileSync(join(process.cwd(), 'styles', 'tokens.css'), 'utf8'));
}
