---
name: "theycallmegiulio"
description: "Scene transitions with Perlin noise mask, bounce, UV distortion, RGB split, Blender 3D models, sound integration. Invoke when building cinematic transitions or immersive 3D experiences with audio."
---

# They Call Me Giulio Skill

> Reference: [theycallmegiulio.com](https://www.theycallmegiulio.com/)
> Stack: React + Three.js + WebGPU + GSAP + Lenis
> Features: Perlin noise transitions, UV distortion, RGB split, Blender models, sound

## Core Techniques

### 1. Perlin Noise Mask Transition

```tsx
import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';
import * as THREE from 'three';

const TransitionMaterial = shaderMaterial(
  {
    uProgress: 0,
    uTexture1: new THREE.Texture(),
    uTexture2: new THREE.Texture(),
    uNoiseScale: 3.0,
  },
  // Vertex
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment
  `
    uniform float uProgress;
    uniform sampler2D uTexture1;
    uniform sampler2D uTexture2;
    uniform float uNoiseScale;
    varying vec2 vUv;

    // Perlin noise
    vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

    float snoise(vec3 v){
      const vec2 C = vec2(1.0/6.0, 1.0/3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod(i, 289.0);
      vec4 p = permute(permute(permute(
        i.z + vec4(0.0, i1.z, i2.z, 1.0))
        + i.y + vec4(0.0, i1.y, i2.y, 1.0))
        + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      float n_ = 1.0/7.0;
      vec3 ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      vec4 x = x_ * ns.x + ns.yyyy;
      vec4 y = y_ * ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
      vec3 p0 = vec3(a0.xy,h.x);
      vec3 p1 = vec3(a0.zw,h.y);
      vec3 p2 = vec3(a1.xy,h.z);
      vec3 p3 = vec3(a1.zw,h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }

    void main() {
      float noise = snoise(vec3(vUv * uNoiseScale, uProgress * 2.0));
      float threshold = smoothstep(0.0, 1.0, uProgress);

      float mask = smoothstep(threshold - 0.1, threshold + 0.1, noise);

      vec4 tex1 = texture2D(uTexture1, vUv);
      vec4 tex2 = texture2D(uTexture2, vUv);

      gl_FragColor = mix(tex1, tex2, mask);
    }
  `
);

extend({ TransitionMaterial });

function SceneTransition({ texture1, texture2 }: { texture1: string; texture2: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [tex1, tex2] = useTexture([texture1, texture2]);

  useGSAP(() => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.ShaderMaterial;

    gsap.to(material.uniforms.uProgress, {
      value: 1,
      duration: 2,
      ease: 'power2.inOut',
    });
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <transitionMaterial uTexture1={tex1} uTexture2={tex2} />
    </mesh>
  );
}
```

### 2. UV Distortion + RGB Split

```glsl
// Vertex shader with UV distortion
varying vec2 vUv;
uniform float uDistortion;
uniform float uTime;

void main() {
  vUv = uv;

  // UV distortion based on sine waves
  vec3 pos = position;
  pos.x += sin(pos.y * 5.0 + uTime) * uDistortion * 0.1;
  pos.y += cos(pos.x * 5.0 + uTime) * uDistortion * 0.1;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}

// Fragment shader with RGB split
uniform sampler2D uTexture;
uniform float uRGBSplit;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;

  // RGB split based on distortion
  float split = uRGBSplit * 0.02;

  float r = texture2D(uTexture, uv + vec2(split, 0.0)).r;
  float g = texture2D(uTexture, uv).g;
  float b = texture2D(uTexture, uv - vec2(split, 0.0)).b;

  gl_FragColor = vec4(r, g, b, 1.0);
}
```

### 3. Bounce Transition

```tsx
import gsap from 'gsap';

function bounceTransition(element: HTMLElement) {
  const tl = gsap.timeline();

  tl.to(element, {
    scaleY: 0.8,
    scaleX: 1.1,
    duration: 0.3,
    ease: 'power2.in',
  })
  .to(element, {
    scaleY: 1.1,
    scaleX: 0.9,
    duration: 0.4,
    ease: 'elastic.out(1, 0.5)',
  })
  .to(element, {
    scaleY: 1,
    scaleX: 1,
    duration: 0.3,
    ease: 'power2.out',
  });

  return tl;
}
```

### 4. Sound Integration

```tsx
import { useRef, useEffect } from 'react';

function useAmbientSound(src: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.3;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [src]);

  const play = () => {
    audioRef.current?.play().then(() => setIsPlaying(true));
  };

  const pause = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
  };

  const toggle = () => {
    if (isPlaying) pause();
    else play();
  };

  return { play, pause, toggle, isPlaying };
}

// Usage with scroll trigger
function SoundTrigger({ soundSrc }: { soundSrc: string }) {
  const { play, pause } = useAmbientSound(soundSrc);
  const triggerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: triggerRef.current,
      start: 'top center',
      end: 'bottom center',
      onEnter: play,
      onLeave: pause,
      onEnterBack: play,
      onLeaveBack: pause,
    });
  });

  return <div ref={triggerRef} />;
}
```

### 5. Blender 3D Model Integration

```tsx
import { useGLTF, useAnimations } from '@react-three/drei';

function BlenderModel({ path }: { path: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(path);
  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    // Play first animation if available
    if (actions && Object.keys(actions).length > 0) {
      const firstAction = Object.values(actions)[0];
      firstAction?.play();
    }
  }, [actions]);

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={1} />
    </group>
  );
}

// Preload
useGLTF.preload('/models/blender-model.glb');
```

## Key Patterns

| Pattern | Implementation |
|---------|---------------|
| Noise Transition | Perlin noise mask |
| UV Distortion | Vertex shader displacement |
| RGB Split | Channel offset |
| Bounce | GSAP elastic easing |
| Sound | HTML5 Audio + ScrollTrigger |
| Blender | useGLTF + useAnimations |

## Performance Tips

- Use WebGPU when available
- Compress textures with KTX2
- Lazy load heavy models
- Use audio sprites for SFX
