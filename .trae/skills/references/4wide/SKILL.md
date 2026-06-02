---
name: "4wide"
description: "Curved distortion, parallax, RGB shift, focus mode switching. Invoke when building Japanese-style creative studio sites with distortion effects and focus interactions."
---

# 4WIDE Skill

> Reference: [4wide.jp](https://4wide.jp/)
> Stack: Astro + GSAP + Three.js
> Features: Curved distortion, parallax, RGB offset, focus mode

## Core Techniques

### 1. Curved Distortion Effect

```tsx
import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';
import * as THREE from 'three';

const CurvedMaterial = shaderMaterial(
  {
    uTexture: new THREE.Texture(),
    uCurveStrength: 0.3,
    uTime: 0,
  },
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  `
    uniform sampler2D uTexture;
    uniform float uCurveStrength;
    uniform float uTime;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;

      // Curve distortion on Y axis
      float curve = sin(uv.x * 3.14159) * uCurveStrength;
      uv.y += curve * (0.5 - abs(uv.x - 0.5)) * 2.0;

      vec4 color = texture2D(uTexture, uv);
      gl_FragColor = color;
    }
  `
);

extend({ CurvedMaterial });

function CurvedImage({ src }: { src: string }) {
  const texture = useTexture(src);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[3, 2, 32, 32]} />
      <curvedMaterial uTexture={texture} />
    </mesh>
  );
}
```

### 2. Parallax with Multiple Layers

```tsx
function ParallaxSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<HTMLDivElement[]>([]);

  useGSAP(() => {
    layersRef.current.forEach((layer, i) => {
      const speed = (i + 1) * 0.1;

      gsap.to(layer, {
        y: () => window.innerHeight * speed,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    });
  });

  return (
    <div ref={containerRef} className="relative h-[200vh]">
      <div ref={(el) => { if (el) layersRef.current[0] = el; }} className="absolute inset-0">
        <img src="/bg.jpg" alt="" className="w-full h-full object-cover" />
      </div>
      <div ref={(el) => { if (el) layersRef.current[1] = el; }} className="absolute inset-0 flex items-center justify-center">
        <h1 className="text-8xl font-bold">4WIDE</h1>
      </div>
      <div ref={(el) => { if (el) layersRef.current[2] = el; }} className="absolute bottom-0 w-full">
        <img src="/foreground.png" alt="" className="w-full" />
      </div>
    </div>
  );
}
```

### 3. RGB Offset on Scroll

```tsx
function RGBOffsetImage({ src }: { src: string }) {
  const imageRef = useRef<HTMLImageElement>(null);

  useGSAP(() => {
    if (!imageRef.current) return;

    gsap.to(imageRef.current, {
      '--r-offset': '5px',
      '--g-offset': '0px',
      '--b-offset': '-5px',
      scrollTrigger: {
        trigger: imageRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  });

  return (
    <div className="relative overflow-hidden">
      <img
        ref={imageRef}
        src={src}
        alt=""
        className="w-full"
        style={{
          filter: 'drop-shadow(var(--r-offset, 0) 0 0 rgba(255,0,0,0.5)) drop-shadow(var(--g-offset, 0) 0 0 rgba(0,255,0,0.5)) drop-shadow(var(--b-offset, 0) 0 0 rgba(0,0,255,0.5))',
        }}
      />
    </div>
  );
}
```

### 4. Focus Mode Toggle

```tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function FocusMode({ children }: { children: React.ReactNode }) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="relative">
      <AnimatePresence>
        {isFocused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-40"
            onClick={() => setIsFocused(false)}
          />
        )}
      </AnimatePresence>

      <motion.div
        layout
        onClick={() => setIsFocused(!isFocused)}
        className={`relative z-50 cursor-pointer transition-all duration-500 ${
          isFocused ? 'fixed inset-4 flex items-center justify-center' : ''
        }`}
      >
        {children}
      </motion.div>
    </div>
  );
}
```

### 5. 126-Column Grid System

```css
/* 126-column grid inspired by 4WIDE */
.grid-126 {
  display: grid;
  grid-template-columns: repeat(126, 1fr);
  gap: 0;
}

/* Common spans */
.col-span-42 { grid-column: span 42; }
.col-span-63 { grid-column: span 63; }
.col-span-84 { grid-column: span 84; }
.col-span-126 { grid-column: span 126; }

/* Responsive */
@media (max-width: 768px) {
  .grid-126 {
    grid-template-columns: repeat(12, 1fr);
  }
  .col-span-42,
  .col-span-63,
  .col-span-84 {
    grid-column: span 12;
  }
}
```

## Key Patterns

| Pattern | Implementation |
|---------|---------------|
| Curved Distortion | Shader sin curve |
| Parallax | Multiple layers + scrub |
| RGB Offset | CSS drop-shadow |
| Focus Mode | Framer Motion layout |
| Grid | 126-column system |

## Design Tokens

```css
:root {
  --font-primary: 'PP Neue Montreal', sans-serif;
  --font-secondary: 'PP Fragment', serif;
  --font-jp: 'Noto Sans JP', sans-serif;

  --color-bg: #ffffff;
  --color-text: #1a1a1a;
  --color-accent: #ff3b00;
}
```

## Performance Tips

- Use CSS grid for layout
- Lazy load images
- Use `will-change` on animated elements
- Debounce scroll handlers
