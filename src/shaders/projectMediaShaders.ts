export const projectVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const projectFragmentShader = `
  precision highp float;

  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform vec2 uImageResolution;
  uniform float uTime;
  uniform float uScanProgress;
  uniform float uProximity;
  uniform vec3 uEnergyColor;
  uniform vec3 uScanColor;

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

    // Discard if outside image bounds
    if (cuv.x < 0.0 || cuv.x > 1.0 || cuv.y < 0.0 || cuv.y > 1.0) {
      discard;
    }

    vec4 tex = texture2D(uTexture, cuv);

    // Scan line effect
    float scanLine = smoothstep(uScanProgress - 0.15, uScanProgress, vUv.y)
                   * smoothstep(uScanProgress + 0.15, uScanProgress, vUv.y);

    // Energy boost from scan
    vec3 energyBoost = uEnergyColor * scanLine * 0.3;
    vec3 scanBoost = uScanColor * scanLine * 0.2;

    // Proximity glow
    float proxBoost = uProximity * 0.15;
    vec3 proxColor = mix(uScanColor, uEnergyColor, 0.5) * proxBoost;

    // Subtle time-based shimmer
    float shimmer = sin(uTime * 2.0 + vUv.x * 10.0) * 0.02 * uScanProgress;

    gl_FragColor = vec4(tex.rgb + energyBoost + scanBoost + proxColor + shimmer, 1.0);
  }
`;
