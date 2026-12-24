import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The libraries must stay exactly as published. A formatter once un-minified them, which would have
// made the slow store slower than the sites it stands for.
const published: Record<string, string> = {
  'jquery/jquery-3.7.1.min.js': 'fc9a93dd241f6b045cbff0481cf4e1901becd0e12fb45166a8f17f95823f0b1a',
  'slick/slick.min.js': '0c7178cc6ca34fb18e30f070a5e7a1c287b2d7ccfcba2cfdf06e0f46eda55740',
  'slick/slick.css': 'de1e399b07289f3b0a8d35142e363e128124a1185770e214e25e58030dad48e5',
  'slick/slick-theme.css': '7adaf08052c6a6a0f8a0d0055b4f191fd07389fe41c972b69573472b2ecb406a',
  'animate/animate.min.css': '5fbaeb9f8e25d7e0143bae61d4b1802c16ce7390b96ceb2d498b0d96ff4c853f',
  'lucide/lucide.css': '6cbba06c4d40b355bf9d5ae1ac5fcbe9beb3cf6f360d7f482fb6817ec37346b3',
};

describe('files from other projects', () => {
  it.each(Object.entries(published))('%s is as published', (file, hash) => {
    const bytes = readFileSync(join(__dirname, '../../public/vendor', file));
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(hash);
  });
});
