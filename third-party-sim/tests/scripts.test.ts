import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const pub = join(__dirname, '..', 'public');
const read = (file: string) => readFileSync(join(pub, file), 'utf8');
const scripts = readdirSync(pub).filter((f) => f.endsWith('.js'));
const kb = (file: string) => Buffer.byteLength(read(file)) / 1024;

describe('simulated vendor scripts', () => {
  it('are the four the store uses, at the sizes the README gives', () => {
    expect(scripts.sort()).toEqual(['ab.js', 'analytics.js', 'chat-ui.js', 'chat.js']);
    const readme = readFileSync(join(pub, '..', 'README.md'), 'utf8');
    for (const f of scripts) {
      expect(readme).toMatch(new RegExp(`\\| \`${f}\` +\\| ${kb(f).toFixed(0)} KB +\\|`));
    }
  });

  it.each(scripts)('%s says it is simulated', (file) => {
    expect(read(file).slice(0, 300)).toContain('no real');
  });

  it.each(scripts)('%s never delays, stores, identifies or calls another origin', (file) => {
    const code = read(file);
    for (const banned of [
      'setTimeout',
      'setInterval',
      'Date.now',
      'performance.now',
      'cookie =',
      '.cookie',
      'localStorage',
      'sessionStorage',
      'indexedDB',
      'userAgent',
      'randomUUID',
      'Math.random',
      'innerWidth',
      'referrer:',
    ]) {
      expect(code.includes(banned), banned).toBe(false);
    }
    expect(code.match(/https?:\/\//g)).toBeNull();
  });

  it('/collect is an empty file', () => {
    expect(read('collect')).toBe('');
  });
});
