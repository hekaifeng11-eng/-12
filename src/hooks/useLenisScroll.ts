import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { useExhibitionStore } from '../stores/exhibitionStore';

export function useLenisScroll() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.stop();

    const unsubBooted = useExhibitionStore.subscribe((state, prevState) => {
      if (!prevState.booted && state.booted) {
        lenis.start();
      }
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    lenis.on('scroll', ({ progress }: { progress: number }) => {
      const store = useExhibitionStore.getState();
      store.setScrollProgress(progress);
      const chapterCount = 8;
      const idx = Math.min(chapterCount - 1, Math.max(0, Math.round(progress * (chapterCount - 1))));
      store.setChapterIndex(idx);
    });

    return () => {
      unsubBooted();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return lenisRef;
}
