export const mediaVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const mediaFragmentShader = `
  uniform float uTime;
  uniform float uScanProgress;
  uniform float uProximity;
  uniform sampler2D uTexture;
  uniform vec3 uEnergyColor;
  uniform vec3 uScanColor;
  uniform vec2 uResolution;
  uniform vec2 uImageResolution;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 imageRes) {
    float screenAspect = res.x / res.y;
    float imageAspect = imageRes.x / imageRes.y;
    vec2 scale = vec2(1.0);
    if (screenAspect > imageAspect) {
      scale.y = imageAspect / screenAspect;
    } else {
      scale.x = screenAspect / imageAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 cuv = coverUv(vUv, uResolution, uImageResolution);

    if (cuv.x < 0.0 || cuv.x > 1.0 || cuv.y < 0.0 || cuv.y > 1.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    vec4 tex = texture2D(uTexture, cuv);

    float scanLine = smoothstep(uScanProgress - 0.12, uScanProgress, vUv.y) *
                     smoothstep(uScanProgress + 0.12, uScanProgress, vUv.y);

    vec3 energyBoost = uEnergyColor * scanLine * 0.35;
    vec3 scanBoost = uScanColor * scanLine * 0.25;

    float proxBoost = uProximity * 0.18;
    vec3 proxColor = mix(uScanColor, uEnergyColor, 0.5) * proxBoost;

    float glitch = step(0.97, fract(sin(vUv.y * 143.2 + uTime * 3.7) * 43758.5453)) * uScanProgress * 0.08;
    vec3 glitchOffset = vec3(glitch, -glitch * 0.5, glitch * 0.3);

    vec3 color = tex.rgb + energyBoost + scanBoost + proxColor + glitchOffset;

    float reveal = smoothstep(0.0, 0.18, uScanProgress);
    color *= reveal;

    gl_FragColor = vec4(color, 1.0);
  }
`;
