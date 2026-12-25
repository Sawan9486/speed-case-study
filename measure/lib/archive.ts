// All raw Lighthouse reports in one file. Reports of the same page are nearly alike, so together
// they shrink to a small part of what they take one by one. Standard formats: tar, inside zstd.
import { constants, zstdCompressSync, zstdDecompressSync } from 'node:zlib';

export type Entry = { path: string; data: Buffer };

const block = 512;
const window = 27; // 128 MB, the most that `zstd -d` and tar accept without extra options

function header({ path, data }: Entry): Buffer {
  const h = Buffer.alloc(block);
  // Long paths are split at a slash into prefix and name.
  const cut = path.length > 100 ? path.indexOf('/', path.length - 101) : -1;
  if (path.length - cut - 1 > 100 || cut > 155) throw new Error(`The path is too long: ${path}`);
  const octal = (n: number, size: number) => n.toString(8).padStart(size - 1, '0') + '\0';
  h.write(path.slice(cut + 1), 0);
  h.write(octal(0o644, 8) + octal(0, 8) + octal(0, 8) + octal(data.length, 12) + octal(0, 12), 100);
  h.write(' '.repeat(8) + '0', 148);
  h.write('ustar\x0000', 257);
  if (cut > 0) h.write(path.slice(0, cut), 345);
  const sum = h.reduce((a, b) => a + b, 0);
  h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148);
  return h;
}

export function pack(entries: Entry[]): Buffer {
  const parts = [...entries]
    .sort((a, b) => (a.path < b.path ? -1 : 1))
    .flatMap((e) => [header(e), e.data, Buffer.alloc((block - (e.data.length % block)) % block)]);
  return zstdCompressSync(Buffer.concat([...parts, Buffer.alloc(2 * block)]), {
    params: {
      [constants.ZSTD_c_compressionLevel]: 19,
      [constants.ZSTD_c_windowLog]: window,
      [constants.ZSTD_c_enableLongDistanceMatching]: 1,
      [constants.ZSTD_c_checksumFlag]: 1,
    },
  });
}

export const isArchive = (data: Buffer) => data.subarray(0, 4).toString('hex') === '28b52ffd';

export function unpack(archive: Buffer): Entry[] {
  const tar = zstdDecompressSync(archive, {
    params: { [constants.ZSTD_d_windowLogMax]: window },
  });
  const entries: Entry[] = [];
  const text = (at: number, size: number) =>
    tar
      .subarray(at, at + size)
      .toString('utf8')
      .replace(/\0.*$/s, '');
  for (let at = 0; tar[at];) {
    const size = parseInt(text(at + 124, 12), 8);
    const prefix = text(at + 345, 155);
    const start = at + block;
    entries.push({
      path: (prefix ? `${prefix}/` : '') + text(at, 100),
      data: tar.subarray(start, start + size),
    });
    at = start + Math.ceil(size / block) * block;
  }
  return entries;
}
