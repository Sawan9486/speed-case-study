import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The libraries must stay exactly as published. A formatter once un-minified them, which would have
// made the slow store slower than the sites it stands for.
const published: Record<string, string> = {
  'animate/animate.min.css': '5fbaeb9f8e25d7e0143bae61d4b1802c16ce7390b96ceb2d498b0d96ff4c853f',
};

describe('files from other projects', () => {
  it.each(Object.entries(published))('%s is as published', (file, hash) => {
    const bytes = readFileSync(join(__dirname, '../../public/vendor', file));
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(hash);
  });
});
