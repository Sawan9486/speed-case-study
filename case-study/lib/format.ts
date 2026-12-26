/**
 * Formatting for measured values. Numbers always come from data (results/ or, on the
 * styleguide, fixtures/); this file only decides how they are written.
 */

export type MetricKind = 'seconds' | 'millis' | 'cls' | 'bytes' | 'score' | 'count';

export type Formatted = { value: string; unit: string };

const MINUS = '−';

function fixed(n: number, digits: number): string {
  return new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

/** A value in its display unit: 1700 ms as "1.7 s", 760 000 bytes as "742 KB". */
export function formatMetric(raw: number, kind: MetricKind): Formatted {
  const abs = Math.abs(raw);
  switch (kind) {
    case 'seconds':
      return { value: fixed(abs / 1000, 1), unit: 's' };
    case 'millis':
      return { value: fixed(Math.round(abs), 0), unit: 'ms' };
    case 'cls':
      return { value: fixed(abs, 2), unit: '' };
    case 'bytes':
      return abs >= 1024 * 1024
        ? { value: fixed(abs / (1024 * 1024), 1), unit: 'MB' }
        : { value: fixed(Math.round(abs / 1024), 0), unit: 'KB' };
    case 'score':
      return { value: fixed(Math.round(abs * 100), 0), unit: '' };
    case 'count':
      return { value: fixed(Math.round(abs), 0), unit: '' };
  }
}

/** The sign of a change, with a true minus sign: "−7.9", "+0.3", "0". */
export function signed(delta: number, kind: MetricKind): string {
  const { value } = formatMetric(delta, kind);
  if (Number(value.replace(/,/g, '')) === 0) return value;
  return `${delta < 0 ? MINUS : '+'}${value}`;
}

/** For time, bytes, CLS and request counts lower is better; for the score higher is better. */
export function lowerIsBetter(kind: MetricKind): boolean {
  return kind !== 'score';
}

export type Outcome = 'improved' | 'regressed' | 'better' | 'worse' | 'noise' | 'slight' | 'none';

/** Nobody notices a response that is this much quicker or slower, so it is not called a gain. */
export const NOTICEABLE_MS = 50;

/**
 * Classifies a change. A change smaller than the run spread (max − min of the runs)
 * is "within noise", unless the runs lie `apart`: no run after is as good as (or as bad as) any
 * run before. Then the direction is clear and the size is not. Response times that differ by
 * less than NOTICEABLE_MS, and changes that would be written as zero, "hardly changed".
 */
export function outcome(
  before: number,
  after: number,
  spread: number,
  kind: MetricKind,
  apart = false,
): Outcome {
  const delta = after - before;
  if (delta === 0) return 'none';
  const uncertain = Math.abs(delta) < spread;
  if (uncertain && !apart) return 'noise';
  if (kind === 'millis' && Math.abs(delta) < NOTICEABLE_MS) return 'slight';
  // Too small to show up in the way it is written: "0.00 less shift" says nothing.
  if (!/[1-9]/.test(formatMetric(delta, kind).value)) return 'slight';
  const better = lowerIsBetter(kind) ? delta < 0 : delta > 0;
  if (uncertain) return better ? 'better' : 'worse';
  return better ? 'improved' : 'regressed';
}

/** Plain words for the direction, so colour is never the only signal (A.11). */
export function directionWord(delta: number, kind: MetricKind): string {
  const down = delta < 0;
  switch (kind) {
    case 'seconds':
    case 'millis':
      return down ? 'faster' : 'slower';
    case 'bytes':
      return down ? 'smaller' : 'larger';
    case 'cls':
      return down ? 'less shift' : 'more shift';
    case 'score':
      return down ? 'lower' : 'higher';
    case 'count':
      return down ? 'fewer' : 'more';
  }
}
