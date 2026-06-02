---
name: "portfolio-lou"
description: "Frame-sequence canvas player, sticky gallery, TextScramble hover, 3D iPhone DecalGeometry, loading screen. Invoke when building editorial portfolios with frame sequences or 3D product showcases."
---

# Portfolio Lou Skill

> Reference: [Portfolio-Lou](https://github.com/Tintgire/Portfolio-Lou)
> Stack: Next.js + GSAP + Framer Motion + Lenis + Three.js
> Features: Frame-sequence canvas, sticky gallery, TextScramble, 3D iPhone DecalGeometry, loading screen

## Core Techniques

### 1. Frame-Sequence Canvas Player

```tsx
import { useRef, useEffect, useState } from 'react';

function ScrollFrames({ frameCount = 120 }: { frameCount?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [frames, setFrames] = useState<HTMLImageElement[]>([]);
  const frameRef = useRef(0);

  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    let loaded = 0;

    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.src = `/frames/frame_${i.toString().padStart(3, '0')}.webp`;
      img.onload = () => {
        loaded++;
        if (loaded === frameCount) setFrames(imgs);
      };
      imgs.push(img);
    }
  }, [frameCount]);

  useEffect(() => {
    if (frames.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let rafId: number;

    const render = () => {
      const img = frames[frameRef.current];
      if (img) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
      rafId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, [frames]);

  // Update frame based on scroll
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onScroll = () => {
      const rect = container.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / (rect.height - window.innerHeight)));
      frameRef.current = Math.floor(progress * (frameCount - 1));
    };

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, [frameCount]);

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

### 2. Sticky-Pinned Gallery

```tsx
function StickyGallery({ images }: { images: string[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / (rect.height - window.innerHeight)));
      const index = Math.floor(progress * images.length);
      setActiveIndex(Math.min(index, images.length - 1));
    };

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, [images.length]);

  return (
    <div ref={sectionRef} style={{ height: `${images.length * 30}vh` }}>
      <div className="sticky top-0 h-screen flex items-center justify-center">
        {images.map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
              i === activeIndex ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
```

### 3. TextScramble Hover Effect

```tsx
import { useRef, useEffect } from 'react';

function useTextScramble(duration = 800) {
  const chars = '!<>-_\\/[]{}—=+*^?#________';

  return (element: HTMLElement, newText: string) => {
    const oldText = element.textContent || '';
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise<void>((resolve) => {
      const start = performance.now();

      const update = () => {
        const elapsed = performance.now() - start;
        const progress = Math.min(elapsed / duration, 1);

        let output = '';
        for (let i = 0; i < length; i++) {
          if (i < progress * length) {
            output += newText[i] || '';
          } else {
            output += chars[Math.floor(Math.random() * chars.length)];
          }
        }

        element.textContent = output;

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          element.textContent = newText;
          resolve();
        }
      };

      requestAnimationFrame(update);
    });

    return promise;
  };
}

function TextScrambleLink({ text, href }: { text: string; href: string }) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const scramble = useTextScramble(600);

  return (
    <a
      ref={linkRef}
      href={href}
      onMouseEnter={() => {
        if (linkRef.current) scramble(linkRef.current, text);
      }}
      className="font-mono text-sm tracking-widest"
    >
      {text}
    </a>
  );
}
```

### 4. 3D iPhone with DecalGeometry

```tsx
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useTexture, OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';

function IPhoneWithDecal() {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF('/models/iphone_14_pro.glb');
  const texture = useTexture('/contact/lou-instagram.jpeg');

  const decalGeometry = useMemo(() => {
    // Find the screen mesh in the GLB
    const screenMesh = scene.getObjectByName('Screen') as THREE.Mesh;
    if (!screenMesh) return null;

    // Create decal geometry projected onto the screen
    const decal = new THREE.DecalGeometry(
      screenMesh,
      new THREE.Vector3(0, 0, 0.01),
      new THREE.Euler(0, 0, 0),
      new THREE.Vector3(2.8, 6, 1)
    );

    return decal;
  }, [scene]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={1.5} />
      {decalGeometry && (
        <mesh geometry={decalGeometry}>
          <meshStandardMaterial
            map={texture}
            transparent
            opacity={0.95}
            polygonOffset
            polygonOffsetFactor={-10}
          />
        </mesh>
      )}
      <Environment preset="studio" />
      <OrbitControls
        enableZoom={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 1.8}
      />
    </group>
  );
}
```

### 5. Loading Screen with Tap-to-Enter

```tsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function LoadingScreen({ onEnter }: { onEnter: () => void }) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setReady(true);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center"
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="text-white text-6xl font-bold mb-8">LOU</div>
        <div className="w-64 h-1 bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-white"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
        {ready && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={onEnter}
            className="mt-8 px-8 py-3 border border-white text-white hover:bg-white hover:text-black transition-colors"
          >
            ENTER
          </motion.button>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
```

## Key Patterns

| Pattern | Implementation |
|---------|---------------|
| Frame Sequence | Canvas + RAF + scroll progress |
| Sticky Gallery | Sticky + opacity transition |
| TextScramble | Random chars + progress |
| DecalGeometry | Project texture onto mesh |
| Loading Screen | Progress bar + tap to enter |

## Performance Tips

- Preload critical assets
- Use WebP for frames
- Lazy load 3D model
- Use `next/dynamic` for heavy components
