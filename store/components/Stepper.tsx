'use client';

import { Icon } from './Icon';

type Props = {
  value: number;
  min?: number;
  max: number;
  /** What is being counted, for the button labels. */
  name: string;
  onChange?: (value: number) => void;
};

/** Quantity stepper. The buttons switch off at the minimum and maximum. */
export function Stepper({ value, min = 1, max, name, onChange }: Props) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${name}`}>
      <button
        type="button"
        className="icon-btn"
        aria-label={`One fewer ${name}`}
        aria-disabled={value <= min}
        onClick={() => value > min && onChange?.(value - 1)}
      >
        <Icon name="minus" />
      </button>
      <output className="stepper__value num">{value}</output>
      <button
        type="button"
        className="icon-btn"
        aria-label={`One more ${name}`}
        aria-disabled={value >= max}
        onClick={() => value < max && onChange?.(value + 1)}
      >
        <Icon name="plus" />
      </button>
    </div>
  );
}
