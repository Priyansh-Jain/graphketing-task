import { useId } from 'react';
import { useOverlay } from '@/hooks/useOverlay';
import { Button } from './Button';

/** Asks "are you sure?" before an action that cannot be undone. */
export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Go back',
  isConfirming = false,
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  useOverlay(isOpen, onCancel);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onCancel} />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-sm rounded-xl bg-white p-6 text-left shadow-xl"
      >
        <h2 id={titleId} className="text-lg font-semibold text-slate-900">
          {title}
        </h2>
        {description && <p className="mt-2 text-sm text-slate-600">{description}</p>}

        <div className="mt-6 flex justify-end gap-3">
          {/* The safe choice gets the focus, so pressing Enter by reflex does no harm. */}
          <Button variant="secondary" onClick={onCancel} autoFocus>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm} isLoading={isConfirming}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
