import { useEffect, useRef } from 'react';

interface ModalEntry {
  close: () => void;
}

const modalStack: ModalEntry[] = [];

function handleGlobalKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return;
  const top = modalStack[modalStack.length - 1];
  if (top) {
    event.preventDefault();
    top.close();
  }
}

/**
 * Handles Escape-to-close (topmost modal only) and locks background body scroll
 * while at least one modal is mounted.
 */
export function useModalBehavior(onClose: () => void): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const entry: ModalEntry = {
      close: () => onCloseRef.current(),
    };

    const wasEmpty = modalStack.length === 0;
    modalStack.push(entry);

    if (wasEmpty) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleGlobalKeyDown);
    }

    return () => {
      const idx = modalStack.indexOf(entry);
      if (idx !== -1) modalStack.splice(idx, 1);

      if (modalStack.length === 0) {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleGlobalKeyDown);
      }
    };
  }, []);
}
