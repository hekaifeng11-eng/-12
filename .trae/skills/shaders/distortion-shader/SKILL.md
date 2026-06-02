---
name: "distortion-shader"
description: "Image bends and distorts from center outward with blur effect. Used for About page image reveals. Invoke when creating curved distortion effects or image transition animations."
---

# Distortion Shader Skill

Image bends and distorts from center outward with blur effect. Used for About page image reveals.

## Effect Description

Image bends and distorts from center outward with blur effect. Used for About page image reveals.

## Installation

```bash
npm install three @react-three/fiber @react-three/drei
```

## Key Code (Shader Core)

```glsl
float r = length(uv - 0.5);
float distortion = 1.0 + u_strength * r * r;
vec2 distortedUv = uv / distortion;
distortedUv.x /= u_aspect;
distortedUv = distortedUv * 0.5 + 0.5;
```

## Parameter Reference

| Parameter | Default | Description |
|-----------|---------|-------------|
| u_strength | 0-1 | Distortion strength (0 = no distortion, higher = more bend) |
| u_aspect | 1.0 | Aspect ratio |

## Reference Sources

- 4WIDE (Codrops article)
