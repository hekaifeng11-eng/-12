---
name: "arnaud-rocca"
description: "Reusable GSAP effects system, fluid WebGL simulation, LeftoversText transitions. Invoke when building reusable animation systems, fluid effects, or cinematic text transitions."
---

# Arnaud Rocca Portfolio Skill

> Reference: [arnaudrocca.fr](https://arnaudrocca.fr/)
> Stack: Nuxt + GSAP + OGL + Lenis
> Features: Reusable GSAP effects, fluid WebGL, LeftoversText transitions

## Core Techniques

### 1. Reusable GSAP Effects System

```typescript
// effects.ts - Centralized animation effects
interface EffectConfig {
  duration?: number;
  ease?: string;
  stagger?: number;
  delay?: number;
}

const effects = {
  // Fade up with stagger
  fadeUp: (elements: HTMLElement[], config: EffectConfig = {}) => {
    return gsap.from(elements, {
      y: 60,
      opacity: 0,
      duration: config.duration || 1,
      ease: config.ease || 'power3.out',
      stagger: config.stagger || 0.1,
      delay: config.delay || 0,
    });
  },

  // Scale reveal
  scaleReveal: (elements: HTMLElement[], config: EffectConfig = {}) => {
    return gsap.from(elements, {
      scale: 0.8,
      opacity: 0,
      duration: config.duration || 0.8,
      ease: config.ease || 'power2.out',
      stagger: config.stagger || 0.05,
    });
  },

  // Text split reveal
  splitReveal: (element: HTMLElement, config: EffectConfig = {}) => {
    const chars = element.textContent?.split('') || [];
    element.innerHTML = chars.map(char =>
      `<span style="display:inline-block;opacity:0">${char === ' ' ? '&nbsp;' : char}</span>`
    ).join('');

    return gsap.to(element.querySelectorAll('span'), {
      opacity: 1,
      y: 0,
      duration: config.duration || 0.6,
      ease: config.ease || 'power2.out',
      stagger: config.stagger || 0.03,
    });
  },

  // Parallax scroll
  parallax: (element: HTMLElement, speed: number = 0.5) => {
    return gsap.to(element, {
      y: () => window.innerHeight * speed,
      ease: 'none',
      scrollTrigger: {
        trigger: element,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  },
};

// Usage
useGSAP(() => {
  effects.fadeUp(document.querySelectorAll('.card'), { stagger: 0.15 });
  effects.splitReveal(document.querySelector('.hero-title')!);
  effects.parallax(document.querySelector('.bg-image')!, 0.3);
});
```

### 2. Fluid WebGL Simulation

```typescript
import { Renderer, Program, Mesh, Triangle } from 'ogl';

function createFluidSimulation(canvas: HTMLCanvasElement) {
  const renderer = new Renderer({ canvas, alpha: true });
  const gl = renderer.gl;

  const vertexShader = `
    attribute vec2 position;
    void main() {
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;

  const fragmentShader = `
    precision highp float;
    uniform float uTime;
    uniform vec2 uMouse;
    uniform vec2 uResolution;

    // Simplex noise functions
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

    float snoise(vec2 v) {
      const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                         -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy));
      vec2 x0 = v - i + dot(i, C.xx);
      vec2 i1;
      i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      i = mod289(i);
      vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
        + i.x + vec3(0.0, i1.x, 1.0));
      vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
        dot(x12.zw,x12.zw)), 0.0);
      m = m*m;
      m = m*m;
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
      vec3 g;
      g.x = a0.x * x0.x + h.x * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uResolution;
      vec2 mouse = uMouse / uResolution;

      float dist = distance(uv, mouse);
      float ripple = sin(dist * 30.0 - uTime * 3.0) * exp(-dist * 5.0) * 0.5;

      float noise = snoise(uv * 3.0 + uTime * 0.2) * 0.5 + 0.5;

      vec3 color = vec3(0.1, 0.1, 0.15);
      color += ripple * vec3(0.2, 0.3, 0.5);
      color += noise * 0.1;

      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const program = new Program(gl, {
    vertex: vertexShader,
    fragment: fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: [0, 0] },
      uResolution: { value: [canvas.width, canvas.height] },
    },
  });

  const geometry = new Triangle(gl);
  const mesh = new Mesh(gl, { geometry, program });

  // Mouse tracking
  canvas.addEventListener('mousemove', (e) => {
    program.uniforms.uMouse.value = [e.clientX, canvas.height - e.clientY];
  });

  // Animation loop
  let rafId: number;
  const animate = () => {
    program.uniforms.uTime.value += 0.016;
    renderer.render({ scene: mesh });
    rafId = requestAnimationFrame(animate);
  };
  animate();

  return () => cancelAnimationFrame(rafId);
}
```

### 3. LeftoversText Transition (The Leftovers-style)

```typescript
function createLeftoversText(element: HTMLElement, newText: string) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  const oldText = element.textContent || '';
  const maxLength = Math.max(oldText.length, newText.length);

  let frame = 0;
  const totalFrames = 60;

  const animate = () => {
    frame++;
    const progress = frame / totalFrames;

    let output = '';
    for (let i = 0; i < maxLength; i++) {
      if (i < progress * maxLength) {
        output += newText[i] || '';
      } else if (i < (progress + 0.2) * maxLength) {
        output += chars[Math.floor(Math.random() * chars.length)];
      } else {
        output += oldText[i] || '';
      }
    }

    element.textContent = output;

    if (frame < totalFrames) {
      requestAnimationFrame(animate);
    } else {
      element.textContent = newText;
    }
  };

  animate();
}

// Usage with GSAP ScrollTrigger
useGSAP(() => {
  const textElement = document.querySelector('.transition-text');
  if (!textElement) return;

  ScrollTrigger.create({
    trigger: textElement,
    start: 'top center',
    onEnter: () => createLeftoversText(textElement as HTMLElement, 'NEW TEXT'),
    onLeaveBack: () => createLeftoversText(textElement as HTMLElement, 'OLD TEXT'),
  });
});
```

## Key Patterns

| Pattern | Implementation |
|---------|---------------|
| Reusable Effects | Centralized effects object |
| Fluid Simulation | OGL + simplex noise |
| Text Transition | Random char replacement |
| Parallax | GSAP scrub |

## Performance Tips

- Use OGL for lightweight WebGL
- Batch DOM reads/writes
- Use `will-change` sparingly
- Debounce resize handlers
