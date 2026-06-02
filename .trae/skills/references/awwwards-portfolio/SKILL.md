---
name: "awwwards-portfolio"
description: "Awwwards-level portfolio with 3D Hero, hover overlays, clip-path reveals, and typewriter text. Invoke when building portfolio sites, 3D hero sections, or editorial web experiences."
---

# Awwwards Portfolio Skill

> Reference: [Ali-Sanati/awwwards-portfolio](https://github.com/Ali-Sanati/awwwards-portfolio)
> Stack: React + GSAP + Three.js + TailwindCSS
> Features: 3D Hero, hover overlays, clip-path image reveal, typewriter text

## Core Techniques

### 1. 3D Hero with Animated Planet

```tsx
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';

function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      <AnimatedPlanet />
      <GoldenRing />
      <Stars radius={100} depth={50} count={5000} factor={4} />
      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
    </Canvas>
  );
}

function AnimatedPlanet() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[2, 64, 64]} />
      <meshStandardMaterial
        color="#1a1a2e"
        metalness={0.8}
        roughness={0.2}
        emissive="#0f0f23"
        emissiveIntensity={0.2}
      />
    </mesh>
  );
}
```

### 2. Clip-Path Image Reveal

```tsx
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function ClipRevealImage() {
  const imageRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!imageRef.current) return;

    gsap.fromTo(imageRef.current,
      { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)' },
      {
        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
        duration: 1.2,
        ease: 'power4.inOut',
        scrollTrigger: {
          trigger: imageRef.current,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  return (
    <div ref={imageRef} className="overflow-hidden">
      <img src="/image.jpg" alt="" className="w-full h-full object-cover" />
    </div>
  );
}
```

### 3. Typewriter Text Effect

```tsx
import { useState, useEffect } from 'react';

function TypewriterText({ text, speed = 50 }: { text: string; speed?: number }) {
  const [displayed, setDisplayed] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayed((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
      }, speed);
      return () => clearTimeout(timeout);
    }
  }, [index, text, speed]);

  return (
    <span>
      {displayed}
      <span className="animate-pulse">|</span>
    </span>
  );
}
```

### 4. Hover Overlay with GSAP

```tsx
function WorkCard({ project }: { project: Project }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const card = cardRef.current;
    const overlay = overlayRef.current;
    if (!card || !overlay) return;

    card.addEventListener('mouseenter', () => {
      gsap.to(overlay, {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: 'power2.out',
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(overlay, {
        opacity: 0,
        y: 20,
        duration: 0.4,
        ease: 'power2.out',
      });
    });
  });

  return (
    <div ref={cardRef} className="relative overflow-hidden group">
      <img src={project.image} alt={project.title} className="w-full" />
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 translate-y-5"
      >
        <div className="text-center text-white">
          <h3 className="text-2xl font-bold">{project.title}</h3>
          <p>{project.category}</p>
        </div>
      </div>
    </div>
  );
}
```

### 5. Navbar Slide-In with Stagger

```tsx
function Navbar() {
  const navRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const links = navRef.current?.querySelectorAll('.nav-link');
    if (!links) return;

    gsap.from(links, {
      y: -30,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: 'power3.out',
      delay: 0.5,
    });
  });

  return (
    <nav ref={navRef} className="fixed top-0 w-full z-50">
      {['Home', 'Works', 'About', 'Contact'].map((item) => (
        <a key={item} href={`#${item.toLowerCase()}`} className="nav-link">
          {item}
        </a>
      ))}
    </nav>
  );
}
```

### 6. Marquee Contact Section

```tsx
function MarqueeText({ text }: { text: string }) {
  return (
    <div className="overflow-hidden whitespace-nowrap">
      <div className="animate-marquee inline-block">
        {Array(10).fill(text).map((t, i) => (
          <span key={i} className="mx-8 text-6xl font-bold">{t}</span>
        ))}
      </div>
    </div>
  );
}

// CSS
// @keyframes marquee {
//   0% { transform: translateX(0); }
//   100% { transform: translateX(-50%); }
// }
// .animate-marquee { animation: marquee 20s linear infinite; }
```

## Key Patterns

| Pattern | Implementation |
|---------|---------------|
| 3D Hero | R3F + Drei + auto-rotate |
| Image Reveal | GSAP clip-path polygon |
| Typewriter | useState + setTimeout |
| Hover Overlay | GSAP opacity + translate |
| Navbar Stagger | GSAP stagger on links |
| Marquee | CSS animation infinite |

## Performance Tips

- Use `will-change: transform` on animated elements
- Lazy load 3D scene with `Suspense`
- Use `dpr={[1, 2]}` on Canvas
- Optimize images with WebP format
