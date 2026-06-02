---
name: "section-transition-shader"
description: "Section transition with Perlin noise mask + bounce + UV distortion + RGB split. Like Matrix shockwave effect. Invoke when creating dramatic page transitions or shader-based section reveals."
---

# Section Transition Shader Skill

Section transition with Perlin noise mask + bounce + UV distortion + RGB split. Like Matrix shockwave effect.

## Effect Description

When two sections transition, use Perlin noise mask + bounce + UV distortion + RGB split. Like a shockwave in the Matrix.

## Installation

```bash
npm install three @react-three/fiber @react-three/drei @react-three/postprocessing
```

## Implementation Steps

1. Create transition shader (Perlin noise mask + bounce effect)
2. GSAP scrub drives transition progress (0→1)
3. Two scene outputs passed as textures to shader
4. Shader blends two textures based on progress

## Key Code (Shader Core)

```glsl
// Perlin noise mask
float noise = perlinNoise(uv * 3.0 + uTime * 0.1);
float mask = smoothstep(progress - 0.1, progress + 0.1, noise);

// Bounce effect
float bounce = sin(progress * 3.14159) * 0.1;
mask += bounce;

// UV distortion
vec2 distortedUv = uv + (noise - 0.5) * 0.05 * (1.0 - abs(progress - 0.5) * 2.0);

// RGB split
float shift = 0.01 * (1.0 - abs(progress - 0.5) * 2.0);
vec4 colorA = texture2D(texture1, distortedUv + vec2(shift, 0.0));
vec4 colorB = texture2D(texture2, distortedUv - vec2(shift, 0.0));

gl_FragColor = mix(colorA, colorB, mask);
```

## Parameter Reference

| Parameter | Default | Description |
|-----------|---------|-------------|
| Noise scale | 3.0 | Perlin noise frequency |
| Bounce amplitude | 0.1 | Bounce strength |
| UV distortion | 0.05 | Distortion amount |
| RGB shift | 0.01 | Color separation |

## Reference Sources

- They Call Me Giulio (Codrops article)
