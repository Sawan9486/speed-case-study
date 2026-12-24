import { describe, expect, it } from 'vitest';
import { directionWord, formatMetric, outcome, signed } from '@/lib/format';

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
