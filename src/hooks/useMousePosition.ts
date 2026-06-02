import { useEffect } from 'react';
import { useExhibitionStore } from '../stores/exhibitionStore';

export function useMousePosition() {
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      useExhibitionStore.getState().setMouse({
        x: e.clientX,
        y: e.clientY,
        nx,
        ny,
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
}
