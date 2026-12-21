import { Minus, Plus } from 'lucide-react';

const buttonClasses =
  'inline-flex h-9 w-9 items-center justify-center text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40';

/**
 * "−  2  +" control. `max` is the available stock: the plus button stops there.
 * @param {{ value: number, max: number, onChange: (quantity: number) => void, label: string }} props
 */
export function QuantityStepper({ value, max, onChange, label, min = 1, disabled = false }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center overflow-hidden rounded-lg border border-slate-300 bg-white"
    >
      <button
        type="button"
        className={buttonClasses}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span aria-live="polite" className="w-9 text-center text-sm font-medium tabular-nums">
        {value}
      </span>
      <button
        type="button"
        className={buttonClasses}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
