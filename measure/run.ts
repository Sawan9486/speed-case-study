// Measures one built store: Lighthouse on four pages, taps, repeat view and filmstrip.
//   pnpm measure:local                       the store in this checkout, rough, kept out of results/
//   pnpm measure:local -- --runs 1           quicker still
// measure-refs.ts uses the same function for the official numbers.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { arch, cpus, platform, release } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { recordFilmstrip } from './filmstrip.ts';
import { measureInp } from './flows/inp.ts';
import { readArgs, settings, text } from './lib/args.ts';
import { chromePath } from './lib/browser.ts';
import { root, startServers } from './lib/servers.ts';
import { readLighthouse, toUrlResult } from './read-lighthouse.ts';
import { measureRepeatView } from './repeat-view.ts';
import { commitResultSchema, type CommitResult, type SummaryMetric } from './schema.ts';
import { homeMetrics, metric } from './stats.ts';
import { must } from './lib/must.ts';

const require = createRequire(import.meta.url);
const git = (dir: string, ...args: string[]) =>
  execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
const versionOf = (name: string) =>
  (JSON.parse(readFileSync(require.resolve(`${name}/package.json`), 'utf8')) as { version: string })
    .version;

export type Job = {
  storeDir: string;
  sha: string;
  ref: string;
  fixId: string;
  status: 'official' | 'rough';
  machine: string;
  runs: number;
  port: number;
  /** The fast store must meet the limits in lighthouserc.cjs; the others only warn. */
  mustPass?: boolean;
};

function lhci(command: string, env: NodeJS.ProcessEnv, cwd: string) {
  const cli = require.resolve('@lhci/cli/src/cli.js');
  const config = join(root, 'measure', 'lighthouserc.cjs');
  const done = spawnSync(process.execPath, [cli, command, `--config=${config}`], {
    cwd,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'inherit', 'inherit'],
  });
  return done.status === 0;
}

export async function measure(
  job: Job,
): Promise<{ result: CommitResult; dir: string; passed: boolean }> {
  const official = job.status === 'official';
  const work = join(root, 'measure', '.work', job.sha);
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  // Only official results may go into results/, and only from here.
  const home = official ? join(root, 'results') : join(root, 'measure', '.work', 'rough');
  const servers = await startServers(job.storeDir, job.port);
  try {
    const out = join(work, 'lighthouse');
    const env = {
      MEASURE_BASE: servers.base,
      MEASURE_RUNS: String(job.runs),
      MEASURE_OUT: out,
      CHROME_PATH: await chromePath(),
    };
    if (!lhci('collect', env, work)) throw new Error('Lighthouse failed.');
    if (!lhci('upload', env, work)) throw new Error('The Lighthouse reports could not be saved.');
    const passed = lhci(
      'assert',
      { ...env, MEASURE_ASSERT: job.mustPass ? 'error' : 'warn' },
      work,
    );
    const pages = readLighthouse(out);
    const reports = [...pages.values()].flat().map((r) => r.report);
    const benchmarkIndex = metric(reports.map((r) => r.environment.benchmarkIndex));
    console.log('Taps...');
    const inp = await measureInp(servers.base, job.runs);
    console.log('Repeat view...');
    const { repeat } = await measureRepeatView(servers.base, job.runs);
    console.log('Filmstrip...');
    const filmstrip = await recordFilmstrip(servers.base, join(home, 'filmstrips', job.sha));

    const first = must(reports[0], 'a Lighthouse report');
    const chrome = first.environment.hostUserAgent.match(/Chrome\/([\d.]+)/)?.[1];
    const raw = join(home, 'raw', job.sha);
    mkdirSync(raw, { recursive: true });
    for (const runs of pages.values()) {
      for (const { file } of runs) {
        writeFileSync(join(raw, `${file}.gz`), gzipSync(readFileSync(join(out, file))));
      }
    }

    const result = commitResultSchema.parse({
      sha: job.sha,
      ref: job.ref,
      fixId: job.fixId,
      status: job.status,
      measuredAt: new Date().toISOString(),
      environment: 'local',
      machine: {
        name: job.machine,
        os: `${platform()} ${release()} ${arch()}`,
        cpu: cpus()[0]?.model ?? 'unknown',
        benchmarkIndex,
      },
      tools: {
        lighthouse: first.lighthouseVersion,
        chrome: chrome ?? 'unknown',
        node: process.version,
        lhci: versionOf('@lhci/cli'),
      },
      settings: { ...settings, runs: job.runs },
      urls: [...pages].map(([path, runs]) => {
        const middle = must(
          runs.find((r) => r.median),
          `a median run of ${path}`,
        );
        const file = `raw/${job.sha}/${middle.file}.gz`;
        return toUrlResult(
          path,
          runs.map((r) => r.report),
          middle.report,
          file,
        );
      }),
      inp,
      repeatViewBytes: repeat,
      filmstrip: {
        ...filmstrip,
        frames: filmstrip.frames.map((f) => ({ ...f, file: `filmstrips/${job.sha}/${f.file}` })),
      },
    });
    // What Lighthouse really used has to match what the result says.
    for (const { configSettings: c } of reports) {
      if (
        c.formFactor !== settings.formFactor ||
        c.throttlingMethod !== settings.throttling ||
        c.throttling.rttMs !== settings.rttMs ||
        c.throttling.throughputKbps !== settings.throughputKbps ||
        c.throttling.cpuSlowdownMultiplier !== settings.cpuSlowdown
      ) {
        throw new Error('A Lighthouse report was made with other settings.');
      }
    }
    mkdirSync(join(home, 'commits'), { recursive: true });
    const file = join(home, 'commits', `${job.sha}.json`);
    writeFileSync(file, `${JSON.stringify(result, null, 2)}\n`);
    return { result, dir: home, passed };
  } finally {
    servers.stop();
  }
}

export function print(result: CommitResult) {
  console.log(`\n${result.fixId} ${result.ref} (${result.sha.slice(0, 7)}), ${result.status}`);
  console.log(`machine speed ${result.machine.benchmarkIndex.median}`);
  for (const u of result.urls) {
    const s = (n: number) => `${(n / 1000).toFixed(1)} s`;
    console.log(
      `${u.url.padEnd(34)} score ${Math.round(u.score.median * 100)}  FCP ${s(u.fcpMs.median)}  LCP ${s(u.lcpMs.median)}  CLS ${u.cls.median.toFixed(2)}  TBT ${Math.round(u.tbtMs.median)} ms  ${(u.bytes.total.median / 1e6).toFixed(2)} MB  ${u.requests.median} requests`,
    );
  }
  for (const i of result.inp)
    console.log(`${i.interaction.padEnd(34)} INP ${Math.round(i.median)} ms`);
  if (result.repeatViewBytes) {
    console.log(`second visit ${(result.repeatViewBytes.median / 1e6).toFixed(2)} MB`);
  }
}

/** The home page of each version, for the job summary on GitHub. */
export function markdown(results: CommitResult[]): string {
  const rows = results.map((r) => {
    const m = homeMetrics(r);
    const cell = (n: SummaryMetric, digits = 0, unit = 1) =>
      m[n] ? (m[n].median / unit).toFixed(digits) : '';
    return `| ${r.fixId} | ${r.sha.slice(0, 7)} | ${cell('score', 0, 0.01)} | ${cell('lcpMs')} | ${cell('cls', 3)} | ${cell('tbtMs')} | ${cell('inpMs')} | ${cell('totalBytes', 0, 1000)} |`;
  });
  return [
    '| Version | Commit | Score | LCP ms | CLS | TBT ms | Lab INP ms | KB |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...rows,
    '',
  ].join('\n');
}

if (import.meta.main) {
  const { values } = readArgs({
    rough: { type: 'boolean' },
    store: { type: 'string' },
    runs: { type: 'string' },
    port: { type: 'string' },
  });
  const storeDir = resolve(text(values.store) ?? join(root, 'store'));
  const { result, dir } = await measure({
    storeDir,
    sha: git(storeDir, 'rev-parse', 'HEAD'),
    ref: git(storeDir, 'rev-parse', '--abbrev-ref', 'HEAD'),
    fixId: 'S0',
    status: 'rough',
    machine: 'this machine',
    runs: Number(text(values.runs) ?? 5),
    port: Number(text(values.port) ?? 4000),
  });
  print(result);
  console.log(`\nRough numbers, saved in ${dir}. Never copy them into results/.`);
}
