import clsx from 'clsx';
import { Check } from 'lucide-react';

const STEPS = [
  { id: 'address', label: 'Address' },
  { id: 'review', label: 'Review' },
  { id: 'payment', label: 'Payment' },
];

/**
 * The "1 Address — 2 Review — 3 Payment" progress bar.
 * @param {{ current: 'address' | 'review' | 'payment' }} props
 */
export function CheckoutSteps({ current }) {
  const currentIndex = STEPS.findIndex((step) => step.id === current);

  return (
    <ol className="mb-8 flex items-center gap-2 sm:gap-4">
      {STEPS.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <li
            key={step.id}
            aria-current={isCurrent ? 'step' : undefined}
            className="flex flex-1 items-center gap-2 last:flex-none"
          >
            <span
              className={clsx(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
                isDone && 'bg-brand-600 text-white',
                isCurrent && 'bg-brand-600 text-white ring-4 ring-brand-100',
                !isDone && !isCurrent && 'bg-slate-200 text-slate-700',
              )}
            >
              {isDone ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
            </span>
            <span
              className={clsx(
                'text-sm font-medium',
                isCurrent ? 'text-slate-900' : 'text-slate-600',
              )}
            >
              {step.label}
              {isDone && <span className="sr-only"> (completed)</span>}
            </span>
            {index < STEPS.length - 1 && (
              <span className="h-px flex-1 bg-slate-300" aria-hidden="true" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
