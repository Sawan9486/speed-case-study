import type { Summary } from '../../measure/schema';
import { env } from './env';

/** The test conditions, all from the result file. */
export function titleBlock({ before, after }: Summary) {
  const { tools, settings, machine } = before;
  const commit = (sha: string) => `${env.repoUrl}/commit/${sha}`;
  return [
    { label: 'Test ID', value: 'RL-01' },
    {
      label: 'Test date',
      value: new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(
        new Date(before.measuredAt),
      ),
    },
    { label: 'Tester', value: 'Sawan' },
    { label: 'Lighthouse', value: tools.lighthouse },
    { label: 'Chrome', value: tools.chrome },
    {
      label: 'Device',
      value: `Mid-range phone, simulated, processor ${settings.cpuSlowdown}× slower`,
    },
    { label: 'Network', value: 'Slow 4G, simulated' },
    { label: 'Runs', value: `${settings.runs}, median` },
    { label: 'Computer', value: machine.name },
    { label: 'Pages', value: `${before.urls.length} per version` },
    { label: 'Before', value: before.sha.slice(0, 7), mono: true, href: commit(before.sha) },
    { label: 'After', value: after.sha.slice(0, 7), mono: true, href: commit(after.sha) },
  ];
}
