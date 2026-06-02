---
name: "parallax-shader"
description: "Image produces depth sensation with scroll - foreground moves fast, background moves slow. Invoke when creating scroll-based depth effects or layered parallax animations."
---

# Parallax Shader Skill

Image produces depth sensation with scroll - foreground moves fast, background moves slow.

## Effect Description

Image produces depth sensation with scroll. Foreground moves fast, background moves slow.

## Installation

```bash
npm install three gsap
```

## Key Code

```typescript
// GSAP scrub drives parallax
gsap.to(material.uniforms.u_imageOffsetY, {
  value: -0.3,
  scrollTrigger: {
    trigger: element,
    start: 'top bottom',
    end: 'bottom top',
    scrub: true,
  },
});
```

## Shader Core

```glsl
vec2 uv = imageAspect(u_planeSize, u_imageSize, vUv);
uv.y -= u_imageOffsetY;
```

## Parameter Reference

| Parameter | Default | Description |
|-----------|---------|-------------|
| u_imageOffsetY | -0.3 | Parallax offset amount |
| scrub | true | Scroll-driven animation |

## Reference Sources

- 4WIDE (Codrops article)
