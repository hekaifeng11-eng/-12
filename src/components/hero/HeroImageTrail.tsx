import { useRef, useEffect, useCallback } from 'react';
import gsap from 'gsap';
import { useExhibitionStore } from '../../stores/exhibitionStore';
import profile from '../../data/profile';

export default function HeroImageTrail() {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mousePos = useRef({ x: -1000, y: -1000 });
  const currentIndex = useRef(0);
  const lastTime = useRef(0);
  const throttleMs = 120;

  const images = profile.heroTrailImages || [];

  const showNextImage = useCallback((x: number, y: number) => {
    if (!containerRef.current || images.length === 0) return;
    const idx = currentIndex.current % images.length;
    const el = imageRefs.current[idx];
    if (!el) return;

    gsap.killTweensOf(el);
    gsap.set(el, {
      x,
      y,
      scale: 0.6,
      opacity: 1,
      rotation: (Math.random() - 0.5) * 20,
      zIndex: currentIndex.current,
    });
    gsap.to(el, {
      scale: 1,
      duration: 0.4,
      ease: 'power2.out',
    });
    gsap.to(el, {
      opacity: 0,
      duration: 0.8,
      delay: 0.3,
      ease: 'power2.in',
    });

    currentIndex.current++;
  }, [images.length]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      const now = Date.now();
      if (now - lastTime.current > throttleMs) {
        lastTime.current = now;
        showNextImage(e.clientX, e.clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [showNextImage]);

  useEffect(() => {
    const unsub = useExhibitionStore.subscribe((state) => {
      const { nx, ny } = state.mouse;
      const x = (nx + 1) * 0.5 * window.innerWidth;
      const y = (ny + 1) * 0.5 * window.innerHeight;
      mousePos.current = { x, y };
      const now = Date.now();
      if (now - lastTime.current > throttleMs) {
        lastTime.current = now;
        showNextImage(x, y);
      }
    });
    return unsub;
  }, [showNextImage]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 10,
        overflow: 'hidden',
      }}
    >
      {images.map((src, i) => (
        <div
          key={i}
          ref={(el) => { imageRefs.current[i] = el; }}
          style={{
            position: 'absolute',
            width: 180,
            height: 120,
            borderRadius: 8,
            overflow: 'hidden',
            opacity: 0,
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
          }}
        >
          <img
            src={src}
            alt=""
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>
      ))}
    </div>
  );
}
