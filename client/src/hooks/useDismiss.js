import { useEffect } from 'react';

/**
 * Closes a dropdown the way people expect: by clicking anywhere outside it
 * or by pressing Escape. Listens only while `isOpen` is true.
 *
 * @param {React.RefObject<HTMLElement>} ref The element that counts as "inside"
 * @param {boolean} isOpen
 * @param {() => void} onDismiss Keep this function stable (useCallback)
 */
export function useDismiss(ref, isOpen, onDismiss) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!ref.current?.contains(event.target)) onDismiss();
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onDismiss();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [ref, isOpen, onDismiss]);
}
