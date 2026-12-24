import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const serve = join(dirname(require.resolve('serve/package.json')), 'build', 'main.js');
export const root = resolve(import.meta.dirname, '..', '..');

const answers = (url: string) =>
  fetch(url).then(
    () => true,
    () => false,
  );

async function start(dir: string, config: string, port: number, probe: string) {
  const url = `http://localhost:${port}`;
  if (await answers(url))
    throw new Error(`Port ${port} is already in use. Stop that server first.`);
  const child = spawn(
    process.execPath,
    [serve, dir, '-c', config, '-l', String(port), '--no-clipboard', '--no-request-logging'],
    { stdio: 'ignore' },
  );
  for (let i = 0; i < 100; i++) {
    if (await answers(url + probe)) return child;
    await new Promise((done) => setTimeout(done, 100));
  }
  child.kill();
  throw new Error(`The server for ${dir} did not start on port ${port}.`);
}

/** Serves a built store with its own headers, and the simulated vendors beside it. */
export async function startServers(storeDir: string, port: number) {
  const out = join(storeDir, 'out');
  if (!existsSync(join(out, 'index.html'))) {
    throw new Error(`${out} is missing. Build the store first.`);
  }
  const running: ChildProcess[] = [];
  const stop = () => running.forEach((child) => child.kill());
  try {
    running.push(await start(out, join(resolve(storeDir), 'serve.json'), port, '/'));
    const sim = join(root, 'third-party-sim');
    // The port is part of the store's build (NEXT_PUBLIC_VENDOR_ORIGIN).
    running.push(await start(join(sim, 'public'), join(sim, 'serve.json'), 4001, '/ab.js'));
  } catch (error) {
    stop();
    throw error;
  }
  return { base: `http://localhost:${port}`, stop };
}
