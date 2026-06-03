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
  const isInZone = useRef(false);
  const throttleMs = 100;

  const images = profile.heroTrailImages || [];

  const showNextImage = useCallback((x: number, y: number) => {
    if (!containerRef.current || images.length === 0 || !isInZone.current) return;

    const idx = currentIndex.current % images.length;
    const el = imageRefs.current[idx];
    if (!el) return;

    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    const localX = x - rect.left;
    const localY = y - rect.top;

    gsap.killTweensOf(el);
    gsap.set(el, {
      left: localX,
      top: localY,
      scale: 0.5 + Math.random() * 0.3,
      opacity: 1,
      rotation: (Math.random() - 0.5) * 16,
      zIndex: currentIndex.current,
    });
    gsap.to(el, {
      scale: 0.8 + Math.random() * 0.4,
      duration: 0.5,
      ease: 'power2.out',
    });
    gsap.to(el, {
      opacity: 0,
      duration: 1.2,
      delay: 0.4,
      ease: 'power2.in',
    });

    currentIndex.current++;
  }, [images.length]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const zone = document.querySelector('[data-trail-zone]') as HTMLElement;
      if (!zone) return;

      const rect = zone.getBoundingClientRect();
      const inZone =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (inZone !== isInZone.current) {
        isInZone.current = inZone;
        if (!inZone) {
          // Fade out all images when leaving zone
          imageRefs.current.forEach((el) => {
            if (el) gsap.to(el, { opacity: 0, duration: 0.4, ease: 'power2.out' });
          });
        }
      }

      if (!inZone) return;

      mousePos.current = { x: e.clientX, y: e.clientY };
      const now = Date.now();
      if (now - lastTime.current > throttleMs) {
        lastTime.current = now;
        showNextImage(e.clientX, e.clientY);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [showNextImage]);

  // Also subscribe to store mouse for smooth updates
  useEffect(() => {
    const unsub = useExhibitionStore.subscribe((state) => {
      if (!isInZone.current) return;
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
        position: 'absolute',
        inset: 0,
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
            width: 160,
            height: 110,
            borderRadius: 8,
            overflow: 'hidden',
            opacity: 0,
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
            willChange: 'transform, opacity',
          }}
        >
          <img
            src={src}
            alt=""
            loading="eager"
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
