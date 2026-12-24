import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readColourTokens } from './contrast';

/** Colour tokens read from app/globals.css at build time (server only). */
export function colourTokens(): Record<string, string> {
  return readColourTokens(readFileSync(join(process.cwd(), 'app', 'globals.css'), 'utf8'));
}
