import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { readWords, search, searchBinary, searchFile } from '../check-public.ts';

const words = readWords('# made up for this test\nblue ?whale\n');

describe('the search for words that must not be published', () => {
  it('finds a word in any case and names its line in the list, not the word', () => {
    expect(search('fine\nA BlueWhale swims', words)).toEqual(['line 2: line 2 of the list']);
    expect(search('A whale', words)).toEqual([]);
  });

  it('finds addresses, but not the harmless ones', () => {
    const at = (domain: string) => ['someone', domain].join('@');
    expect(search(at('mail.test'), words)).toEqual(['line 1: email address']);
    expect(search(at('shop.example.com'), words)).toEqual([]);
    expect(search(at('users.noreply.github.com'), words)).toEqual([]);
  });

  it('finds keys and home folders', () => {
    expect(search(['ghp', 'a'.repeat(36)].join('_'), words)).toEqual(['line 1: API key']);
    expect(search(['', 'home', 'someone', 'x'].join('/'), words)).toEqual(['line 1: home folder']);
  });

  it('looks for text inside photos and fonts', () => {
    const photo = Buffer.concat([Buffer.from([0, 255]), Buffer.from('by Blue Whale Studio')]);
    expect(searchBinary(photo, words)).toEqual(['text inside: line 2 of the list']);
  });

  it('opens compressed reports', () => {
    expect(searchFile(gzipSync('{"by":"Blue Whale"}'), words)).toEqual([
      'line 1: line 2 of the list',
    ]);
  });

  it('refuses an empty list', () => {
    expect(() => readWords('# nothing\n\n')).toThrow('empty');
  });
});
