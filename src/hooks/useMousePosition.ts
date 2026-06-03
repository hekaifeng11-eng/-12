import { useEffect } from 'react';
import { useExhibitionStore } from '../stores/exhibitionStore';

export function useMousePosition() {
  useEffect(() => {
    // Skip on touch devices
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      useExhibitionStore.getState().setMouse({
        x: e.clientX,
        y: e.clientY,
        nx,
        ny,
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);
}
