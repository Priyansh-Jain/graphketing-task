import { useEffect } from 'react';

/**
 * Behaviour every overlay (drawer, dialog) needs while it is open:
 * the Escape key closes it and the page behind it does not scroll.
 */
export function useOverlay(isOpen, onClose) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);
}
