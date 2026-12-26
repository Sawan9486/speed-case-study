import { describe, expect, it } from 'vitest';
import { directionWord, formatMetric, outcome, signed } from '@/lib/format';
import { apart, range } from '@/lib/metrics';

describe('formatMetric', () => {
  it('writes times in seconds with one decimal', () => {
    expect(formatMetric(1700, 'seconds')).toEqual({ value: '1.7', unit: 's' });
    expect(formatMetric(11_449, 'seconds')).toEqual({ value: '11.4', unit: 's' });
  });

  it('writes blocking time in whole milliseconds', () => {
    expect(formatMetric(2140.4, 'millis')).toEqual({ value: '2,140', unit: 'ms' });
  });

  it('writes bytes as KB below 1 MB and MB above', () => {
    expect(formatMetric(760_000, 'bytes')).toEqual({ value: '742', unit: 'KB' });
    expect(formatMetric(15_400_000, 'bytes')).toEqual({ value: '14.7', unit: 'MB' });
  });

  it('writes CLS with two decimals and the score out of 100', () => {
    expect(formatMetric(0.314, 'cls')).toEqual({ value: '0.31', unit: '' });
    expect(formatMetric(0.97, 'score')).toEqual({ value: '97', unit: '' });
  });
});

describe('signed', () => {
  it('uses a true minus sign', () => {
    expect(signed(1700 - 9600, 'seconds')).toBe('−7.9');
    expect(signed(300, 'seconds')).toBe('+0.3');
    expect(signed(0, 'seconds')).toBe('0.0');
  });
});

describe('outcome', () => {
  it('calls a change smaller than the run spread within noise', () => {
    expect(outcome(1100, 1050, 120, 'seconds')).toBe('noise');
  });

  it('knows lower is better for time and higher is better for the score', () => {
    expect(outcome(9600, 1700, 300, 'seconds')).toBe('improved');
    expect(outcome(0.01, 0.04, 0.01, 'cls')).toBe('regressed');
    expect(outcome(0.21, 0.97, 0.02, 'score')).toBe('improved');
    expect(outcome(0.97, 0.9, 0.02, 'score')).toBe('regressed');
  });

  it('does not call a response faster when nobody can notice it', () => {
    expect(outcome(45, 41, 2, 'millis')).toBe('slight');
    expect(outcome(41, 45, 2, 'millis')).toBe('slight');
    expect(outcome(400, 41, 2, 'millis')).toBe('improved');
  });

  it('does not call a change a gain when it would be written as zero', () => {
    expect(outcome(0.0004, 0, 0, 'cls')).toBe('slight');
  });

  it('gives no size when no run overlaps but the runs differ more than the change', () => {
    expect(outcome(0.32, 0, 0.53, 'cls', true)).toBe('better');
    expect(outcome(0.32, 0, 0.53, 'cls', false)).toBe('noise');
    expect(outcome(4950, 4430, 700, 'seconds', true)).toBe('better');
    expect(outcome(4430, 4950, 700, 'seconds', true)).toBe('worse');
    expect(outcome(0.6, 0.8, 0.3, 'score', true)).toBe('better');
    expect(outcome(9600, 1700, 300, 'seconds', true)).toBe('improved');
  });

  it('still calls a change that nobody notices hardly changed', () => {
    expect(outcome(45, 41, 5, 'millis', true)).toBe('slight');
  });

  it('reports no change when nothing moved', () => {
    expect(outcome(5, 5, 0, 'count')).toBe('none');
  });
});

describe('directionWord', () => {
  it('describes the direction in words', () => {
    expect(directionWord(-1, 'seconds')).toBe('faster');
    expect(directionWord(-1, 'bytes')).toBe('smaller');
    expect(directionWord(1, 'cls')).toBe('more shift');
    expect(directionWord(1, 'score')).toBe('higher');
  });
});

describe('range', () => {
  const runs = (min: number, max: number) => ({ median: min, min, max, runs: [min, max] });

  it('shows the lowest and the highest run', () => {
    expect(range(runs(0.53, 0.75), 'score')).toBe('53 to 75');
    expect(range(runs(8253, 10_206), 'seconds')).toBe('8.3 to 10.2 s');
    expect(range(runs(951, 2_000_000), 'bytes')).toBe('1 KB to 1.9 MB');
  });

  it('says nothing when all runs read the same', () => {
    expect(range(runs(1802, 1804), 'seconds')).toBe('');
  });
});

describe('apart', () => {
  const runs = (min: number, max: number) => ({ median: min, min, max, runs: [min, max] });

  it('is true only when no run overlaps or touches', () => {
    expect(apart(runs(0.32, 0.85), runs(0, 0))).toBe(true);
    expect(apart(runs(1, 2), runs(3, 4))).toBe(true);
    expect(apart(runs(1, 3), runs(2, 4))).toBe(false);
    expect(apart(runs(1, 2), runs(2, 3))).toBe(false);
  });
});
