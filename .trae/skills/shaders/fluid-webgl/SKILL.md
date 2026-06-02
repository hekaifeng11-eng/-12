---
name: "fluid-webgl"
description: "Mouse movement creates fluid distortion effect like water being touched by finger. Invoke when creating interactive fluid simulations or ripple effects."
---

# Fluid WebGL Skill

Mouse movement creates fluid distortion effect like water being touched by finger.

## Effect Description

Mouse movement creates fluid distortion effect like water being touched by finger.

## Installation

```bash
npm install three
```

## Implementation Steps

1. Create ping-pong RenderTarget (two FBOs alternating read/write)
2. Write mouse position to splat shader
3. advection → curl → divergence → pressure → gradient subtract fluid simulation pipeline
4. Final result output as texture

## Key Code (Splat Shader)

```glsl
void main() {
  vec2 p = vUv - point;
  float splat = exp(-dot(p, p) / radius);
  vec3 base = texture2D(uTarget, vUv).xyz;
  gl_FragColor = vec4(base + splat * color, 1.0);
}
```

## Parameter Reference

| Parameter | Default | Description |
|-----------|---------|-------------|
| radius | custom | Splat influence radius |
| color | vec3 | Splat color/intensity |

## Reference Sources

- Arnaud Rocca (Codrops article)
