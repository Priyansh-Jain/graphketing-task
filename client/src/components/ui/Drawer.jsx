import clsx from 'clsx';
import { X } from 'lucide-react';
import { useId } from 'react';
import { useOverlay } from '@/hooks/useOverlay';

/** A panel that slides in from the right over a dimmed page. */
export function Drawer({ isOpen, onClose, title, children }) {
  const titleId = useId();
  useOverlay(isOpen, onClose);

  return (
    <div
      className={clsx('fixed inset-0 z-50', !isOpen && 'pointer-events-none')}
      aria-hidden={!isOpen}
    >
      <div
        onClick={onClose}
        className={clsx(
          'absolute inset-0 bg-slate-900/50 transition-opacity',
          isOpen ? 'opacity-100' : 'opacity-0',
        )}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        // `inert` keeps the closed drawer's buttons out of the tab order.
        inert={isOpen ? undefined : ''}
        className={clsx(
          'absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-xl transition-transform duration-200',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        {children}
      </aside>
    </div>
  );
}
