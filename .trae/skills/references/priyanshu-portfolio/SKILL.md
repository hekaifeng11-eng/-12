---
name: "priyanshu-portfolio"
description: "70-frame image sequence scroll, magnetic cursor, horizontal scroll projects, 3D wireframe tunnel. Invoke when building scroll-driven image sequences, custom cursors, or 3D tunnel effects."
---

# Priyanshu Portfolio Skill

> Reference: [PRIYANSHU-portfolio](https://github.com/priyanshupriyesh6/PRIYANSHU-portfolio)
> Stack: React + GSAP + Three.js + TailwindCSS
> Features: 70-frame image sequence, magnetic mouse, horizontal scroll, 3D wireframe tunnel

## Core Techniques

### 1. Scroll-Driven Image Sequence

```tsx
import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function ImageSequence({ frameCount = 70 }: { frameCount?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);

  useEffect(() => {
    const loadedImages: HTMLImageElement[] = [];
    let loaded = 0;

    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      img.src = `/frames/frame_${i.toString().padStart(4, '0')}.jpg`;
      img.onload = () => {
        loaded++;
        if (loaded === frameCount) setImages(loadedImages);
      };
      loadedImages.push(img);
    }
  }, [frameCount]);

  useEffect(() => {
    if (images.length === 0 || !canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;

    const updateFrame = (progress: number) => {
      const frameIndex = Math.min(
        Math.floor(progress * (frameCount - 1)),
        frameCount - 1
      );
      const img = images[frameIndex];
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };

    ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => updateFrame(self.progress),
    });

    // Draw first frame
    updateFrame(0);
  }, [images, frameCount]);

  return (
    <div ref={containerRef} style={{ height: '300vh' }}>
      <canvas
        ref={canvasRef}
        width={1920}
        height={1080}
        style={{ position: 'sticky', top: 0, width: '100%', height: '100vh' }}
      />
    </div>
  );
}
```

### 2. Magnetic Cursor Effect

```tsx
import { useRef, useEffect } from 'react';
import gsap from 'gsap';

function MagneticCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const follower = followerRef.current;
    if (!cursor || !follower) return;

    const onMouseMove = (e: MouseEvent) => {
      gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.1,
        ease: 'power2.out',
      });

      gsap.to(follower, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    const onMouseEnterLink = () => {
      gsap.to(cursor, { scale: 2, duration: 0.3 });
      gsap.to(follower, { scale: 1.5, opacity: 0.5, duration: 0.3 });
    };

    const onMouseLeaveLink = () => {
      gsap.to(cursor, { scale: 1, duration: 0.3 });
      gsap.to(follower, { scale: 1, opacity: 1, duration: 0.3 });
    };

    window.addEventListener('mousemove', onMouseMove);
    document.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('mouseenter', onMouseEnterLink);
      el.addEventListener('mouseleave', onMouseLeaveLink);
    });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <>
      <div
        ref={cursorRef}
        className="fixed w-3 h-3 bg-white rounded-full pointer-events-none z-50 mix-blend-difference"
        style={{ transform: 'translate(-50%, -50%)' }}
      />
      <div
        ref={followerRef}
        className="fixed w-8 h-8 border border-white rounded-full pointer-events-none z-50 mix-blend-difference"
        style={{ transform: 'translate(-50%, -50%)' }}
      />
    </>
  );
}
```

### 3. Horizontal Scroll Projects

```tsx
function HorizontalScroll() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!containerRef.current || !scrollRef.current) return;

    const scrollWidth = scrollRef.current.scrollWidth - window.innerWidth;

    gsap.to(scrollRef.current, {
      x: -scrollWidth,
      ease: 'none',
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: () => `+=${scrollWidth}`,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });
  });

  return (
    <div ref={containerRef} className="h-screen overflow-hidden">
      <div ref={scrollRef} className="flex h-full">
        {projects.map((project) => (
          <div key={project.id} className="flex-shrink-0 w-screen h-full">
            <ProjectCard project={project} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 4. 3D Wireframe Tunnel

```tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function WireframeTunnel() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.z = state.clock.elapsedTime * 0.05;
    groupRef.current.position.z = (state.clock.elapsedTime * 2) % 10;
  });

  const rings = Array.from({ length: 20 }, (_, i) => i);

  return (
    <group ref={groupRef}>
      {rings.map((i) => (
        <mesh key={i} position={[0, 0, -i * 2]}>
          <torusGeometry args={[3 + i * 0.2, 0.02, 8, 64]} />
          <meshBasicMaterial color="#00ff88" wireframe />
        </mesh>
      ))}
    </group>
  );
}
```

## Key Patterns

| Pattern | Implementation |
|---------|---------------|
| Image Sequence | Canvas + ScrollTrigger scrub |
| Magnetic Cursor | GSAP to mouse position |
| Horizontal Scroll | Pin + translateX |
| Wireframe Tunnel | TorusGeometry + wireframe |

## Performance Tips

- Preload images before scroll
- Use `will-change: transform` on cursor
- Limit tunnel segments for mobile
- Use `requestAnimationFrame` for smooth cursor
