import { useEffect } from 'react';

let activeModalCount = 0;

/**
 * Ref-counted modal isolation hook:
 * - Locks background page scrolling (overflow: hidden) while ANY sidebar/drawer/modal is open
 * - Sets native HTML `inert` + `aria-hidden` on `#app-main-shell` so clicks, taps, focus, and keyboard navigation
 *   cannot interact with anything behind the active sidebar/modal
 * - Binds Escape key cleanly to close the topmost modal
 */
export function useModalLock(isOpen: boolean, onClose?: () => void) {
  useEffect(() => {
    if (!isOpen) return;

    activeModalCount += 1;
    const shell = document.getElementById('app-main-shell');
    const prevOverflow = document.body.style.overflow;

    if (activeModalCount === 1) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      if (shell) {
        shell.setAttribute('inert', '');
        shell.setAttribute('aria-hidden', 'true');
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      activeModalCount = Math.max(0, activeModalCount - 1);
      if (activeModalCount === 0) {
        document.body.style.overflow = prevOverflow || '';
        document.documentElement.style.overflow = '';
        if (shell) {
          shell.removeAttribute('inert');
          shell.removeAttribute('aria-hidden');
        }
      }
    };
  }, [isOpen, onClose]);
}
