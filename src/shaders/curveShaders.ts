import * as THREE from 'three';

export const GOLD_COLOR = 0xd4a853;
export const GOLD_EMISSIVE = 0x8b6914;
export const BRIGHT_GOLD = 0xffd700;
export const CENTER_GLOW = 0xffaa44;

export const curveVertexShader = `
  varying vec2 vUv;
  varying float vProgress;
  uniform float uTime;
  uniform float uWaveIntensity;

  // Simplex noise for vertex displacement
  vec3 mod289_v(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289_v(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute_v(vec4 x) { return mod289_v(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt_v(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise_v(vec3 v) {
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
    i = mod289_v(i);
    vec4 p = permute_v(permute_v(permute_v(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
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
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt_v(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    vUv = uv;
    vProgress = uv.x;
    vec3 pos = position;

    // Organic wave displacement along the curve
    float wave1 = snoise_v(vec3(pos.x * 2.0, pos.y * 2.0, uTime * 0.8)) * 0.03;
    float wave2 = snoise_v(vec3(pos.x * 4.0 + 100.0, pos.y * 4.0, uTime * 1.2)) * 0.015;
    float wave3 = sin(pos.x * 15.0 + uTime * 2.0) * 0.01;

    // Apply displacement perpendicular to curve direction
    vec3 displacement = normal * (wave1 + wave2 + wave3) * uWaveIntensity;
    pos += displacement;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const curveFragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uGlowIntensity;
  uniform float uProgress;
  uniform float uEnergySpeed;
  uniform float uIntersectionIntensity;
  varying vec2 vUv;
  varying float vProgress;

  // Simplex noise functions
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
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
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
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
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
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
    // Ultra-thin silk line: use vUv.y as radial distance from center
    float radialDist = abs(vUv.y - 0.5) * 2.0;
    
    // Sharper, thinner core for silk-like appearance
    float core = exp(-radialDist * radialDist * 120.0);
    float inner = exp(-radialDist * radialDist * 40.0) * 0.3;
    float outer = exp(-radialDist * radialDist * 10.0) * 0.08;
    
    // Head-to-tail gradient: head is white-hot, tail fades to transparent
    float headDist = abs(vProgress - uProgress);
    float headGlow = exp(-headDist * headDist * 250.0);
    
    // Trail fade: only show up to uProgress
    float trailFade = smoothstep(uProgress + 0.05, uProgress - 0.02, vProgress);
    float headFade = smoothstep(0.0, 0.1, uProgress); // Fade in at start
    
    // Energy pulse traveling along curve
    float energy = sin(vProgress * 50.0 - uTime * uEnergySpeed * 3.0) * 0.5 + 0.5;
    energy *= core * 0.3;
    
    // Spark at head
    float spark = 0.0;
    if (headDist < 0.02 && uProgress > 0.05 && uProgress < 0.98) {
      spark = exp(-headDist * 150.0) * (0.5 + sin(uTime * 20.0) * 0.5);
    }
    
    // Intersection burst at center
    float intersectionBurst = smoothstep(0.85, 1.0, vProgress) * smoothstep(0.0, 0.4, uProgress);
    intersectionBurst *= 0.4 + sin(uTime * 4.0) * 0.2;
    intersectionBurst *= uIntersectionIntensity;
    
    // Color gradient: head = cold white, mid = warm gold, tail = dim amber
    vec3 headColor = vec3(0.95, 0.98, 1.0); // Cold white
    vec3 midColor = vec3(1.0, 0.9, 0.65);   // Warm gold
    vec3 tailColor = vec3(0.8, 0.6, 0.3);   // Dim amber
    
    float colorT = smoothstep(uProgress, uProgress - 0.2, vProgress);
    vec3 lineColor = mix(headColor, midColor, colorT * 0.7);
    lineColor = mix(lineColor, tailColor, smoothstep(0.0, 0.8, colorT));
    
    // Combine glow layers - sharper, less bloomy
    float totalGlow = core * 2.5 + inner * 0.5 + outer * 0.15;
    totalGlow += energy;
    totalGlow += spark * 1.5;
    totalGlow += intersectionBurst;
    
    vec3 finalColor = lineColor * totalGlow * uGlowIntensity;
    // Cold white core at head
    finalColor += headColor * core * headGlow * 1.5;
    // Spark
    finalColor += vec3(1.0, 0.98, 0.95) * spark * 2.0;
    // Intersection burst
    finalColor += vec3(1.0, 0.88, 0.7) * intersectionBurst * 0.6;
    
    // Alpha: trail fades behind head
    float alpha = (core * 0.8 + inner * 0.2 + outer * 0.05) * uOpacity * trailFade * headFade;
    alpha += spark * 0.8;
    alpha += intersectionBurst * 0.3;
    
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export const outerGlowFragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uProgress;
  uniform float uTime;
  uniform float uIntersectionIntensity;
  varying vec2 vUv;
  varying float vProgress;

  void main() {
    // Multi-layer outer glow with smoother falloff
    float glow1 = exp(-pow((vUv.y - 0.5) * 3.5, 2.0));
    float glow2 = exp(-pow((vUv.y - 0.5) * 2.0, 2.0)) * 0.4;
    float glow3 = exp(-pow((vUv.y - 0.5) * 1.2, 2.0)) * 0.2;
    float glow = glow1 + glow2 + glow3;

    // Smoother progress mask
    float progressMask = smoothstep(uProgress - 0.12, uProgress + 0.02, vProgress);
    float trail = smoothstep(uProgress + 0.03, uProgress - 0.4, vProgress) * progressMask;

    // Organic pulse
    float pulse = sin(uTime * 0.5) * 0.1 + 0.9;
    float fastPulse = sin(uTime * 2.0 + vProgress * 6.0) * 0.06 + 0.94;

    // Intersection glow - stronger near center
    float centerGlow = smoothstep(0.7, 1.0, vProgress) * smoothstep(0.0, 0.5, uProgress);
    centerGlow *= 0.4 + sin(uTime * 1.8) * 0.2;
    centerGlow *= uIntersectionIntensity;

    vec3 finalColor = uColor * glow * 0.5 * pulse * fastPulse;
    finalColor += uColor * centerGlow * 0.5;

    float alpha = glow * uOpacity * progressMask * 0.2 * pulse;
    alpha += trail * 0.08;
    alpha += centerGlow * 0.25;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export const edgeVertexShader = `
  attribute float edgeIndex;
  varying float vEdgeIndex;
  varying float vPositionAlong;
  uniform float uTime;

  void main() {
    vEdgeIndex = edgeIndex;
    vPositionAlong = position.x + position.y + position.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const edgeFragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uGlowIntensity;
  varying float vEdgeIndex;
  varying float vPositionAlong;

  void main() {
    // Multiple traveling energy waves
    float travel1 = sin(vPositionAlong * 8.0 + vEdgeIndex * 2.0 - uTime * 3.0) * 0.5 + 0.5;
    float travel2 = sin(vPositionAlong * 15.0 - uTime * 5.0) * 0.5 + 0.5;
    float travel3 = sin(vPositionAlong * 25.0 + vEdgeIndex * 4.0 - uTime * 7.0) * 0.5 + 0.5;

    // Combine waves
    float travel = travel1 * 0.5 + travel2 * 0.3 + travel3 * 0.2;

    // Core brightness with travel effect
    float core = 0.85 + travel * 0.35 + travel2 * 0.2;
    float glow = core * uGlowIntensity;

    // Sparkle effect at wave peaks
    float sparkle = pow(travel1, 8.0) * 0.8 + pow(travel3, 12.0) * 0.4;

    vec3 finalColor = uColor * glow;
    finalColor += uColor * pow(travel, 4.0) * 0.6;
    finalColor += vec3(1.0, 0.95, 0.85) * sparkle * 0.5;

    float alpha = core * uOpacity;
    alpha += sparkle * 0.3;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export interface CurveUniforms {
  uColor: { value: THREE.Color };
  uOpacity: { value: number };
  uTime: { value: number };
  uGlowIntensity: { value: number };
  uProgress: { value: number };
  uEnergySpeed: { value: number };
  uIntersectionIntensity: { value: number };
  uWaveIntensity: { value: number };
}

export function createCurveUniforms(
  color: number = GOLD_COLOR,
  opacity: number = 0,
  glowIntensity: number = 2.5,
  energySpeed: number = 4.0
): CurveUniforms {
  return {
    uColor: { value: new THREE.Color(color) },
    uOpacity: { value: opacity },
    uTime: { value: 0 },
    uGlowIntensity: { value: glowIntensity },
    uProgress: { value: 0 }, // 从0开始，实现从无到有绘制
    uEnergySpeed: { value: energySpeed },
    uIntersectionIntensity: { value: 0 },
    uWaveIntensity: { value: 1.0 },
  };
}

export interface OuterGlowUniforms {
  uColor: { value: THREE.Color };
  uOpacity: { value: number };
  uProgress: { value: number };
  uTime: { value: number };
  uIntersectionIntensity: { value: number };
}

export function createOuterGlowUniforms(
  color: number = BRIGHT_GOLD,
  opacity: number = 0
): OuterGlowUniforms {
  return {
    uColor: { value: new THREE.Color(color) },
    uOpacity: { value: opacity },
    uProgress: { value: 0 }, // 从0开始，实现从无到有绘制
    uTime: { value: 0 },
    uIntersectionIntensity: { value: 0 },
  };
}

export interface EdgeUniforms {
  uColor: { value: THREE.Color };
  uOpacity: { value: number };
  uTime: { value: number };
  uGlowIntensity: { value: number };
}

export function createEdgeUniforms(
  color: number = BRIGHT_GOLD,
  opacity: number = 0
): EdgeUniforms {
  return {
    uColor: { value: new THREE.Color(color) },
    uOpacity: { value: opacity },
    uTime: { value: 0 },
    uGlowIntensity: { value: 2.0 },
  };
}

// Cube face shader with metallic feel and circuit patterns
export const cubeFaceVertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const cubeFaceFragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uEmissiveIntensity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vWorldPosition;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);

    // Enhanced Fresnel effect for edge glow
    float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 3.0);
    float fresnel2 = pow(1.0 - abs(dot(viewDir, vNormal)), 1.5) * 0.5;

    // Circuit-like pattern with more detail
    float circuit1 = smoothstep(0.49, 0.5, abs(vUv.x - 0.5)) * smoothstep(0.49, 0.5, abs(vUv.y - 0.5));
    float circuit2 = smoothstep(0.015, 0.0, abs(sin(vUv.x * 25.0) * sin(vUv.y * 25.0))) * 0.4;
    float circuit3 = smoothstep(0.01, 0.0, abs(sin(vUv.x * 50.0 + uTime * 0.5) * sin(vUv.y * 50.0))) * 0.2;
    float circuit = circuit1 * 0.4 + circuit2 + circuit3;

    // Animated energy lines on faces
    float energyLine1 = smoothstep(0.015, 0.0, abs(vUv.x - fract(uTime * 0.12))) * 0.5;
    float energyLine2 = smoothstep(0.015, 0.0, abs(vUv.y - fract(uTime * 0.08 + 0.5))) * 0.4;
    float energyLine3 = smoothstep(0.02, 0.0, abs(vUv.x + vUv.y - fract(uTime * 0.15 + 0.25))) * 0.3;
    float energyLine = energyLine1 + energyLine2 + energyLine3;

    // Metallic base with color variation
    vec3 baseColor = uColor * 0.25;
    vec3 fresnelColor = vec3(1.0, 0.92, 0.75) * (fresnel * 0.7 + fresnel2 * 0.3);
    vec3 circuitColor = vec3(1.0, 0.88, 0.65) * circuit * 0.7;
    vec3 energyColor = vec3(1.0, 0.96, 0.85) * energyLine * 1.2;

    // Add subtle pulse to entire face
    float facePulse = sin(uTime * 1.5) * 0.05 + 1.0;

    vec3 finalColor = baseColor + fresnelColor + circuitColor + energyColor;
    finalColor *= uEmissiveIntensity * facePulse;

    float alpha = (0.12 + fresnel * 0.6 + fresnel2 * 0.2 + circuit * 0.4 + energyLine * 0.5) * uOpacity;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export interface CubeFaceUniforms {
  uColor: { value: THREE.Color };
  uOpacity: { value: number };
  uTime: { value: number };
  uEmissiveIntensity: { value: number };
}

export function createCubeFaceUniforms(
  color: number = GOLD_COLOR,
  opacity: number = 0
): CubeFaceUniforms {
  return {
    uColor: { value: new THREE.Color(color) },
    uOpacity: { value: opacity },
    uTime: { value: 0 },
    uEmissiveIntensity: { value: 1.5 },
  };
}

// Connection line shader for inter-curve energy bridges
export const connectionVertexShader = `
  varying vec2 vUv;
  varying float vProgress;
  uniform float uTime;

  void main() {
    vUv = uv;
    vProgress = uv.x;
    vec3 pos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const connectionFragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;
  varying float vProgress;

  void main() {
    // Thin energy bridge
    float core = exp(-pow((vUv.y - 0.5) * 20.0, 2.0));
    float glow = exp(-pow((vUv.y - 0.5) * 6.0, 2.0)) * 0.3;

    // Progress reveal
    float progressMask = smoothstep(uProgress - 0.1, uProgress, vProgress);

    // Traveling energy
    float energy = sin(vProgress * 30.0 - uTime * 5.0) * 0.5 + 0.5;
    energy *= core;

    vec3 finalColor = uColor * (core * 2.0 + glow + energy * 0.5);
    float alpha = (core * 0.8 + glow * 0.3 + energy * 0.2) * uOpacity * progressMask;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export interface ConnectionUniforms {
  uColor: { value: THREE.Color };
  uOpacity: { value: number };
  uTime: { value: number };
  uProgress: { value: number };
}

export function createConnectionUniforms(
  color: number = BRIGHT_GOLD,
  opacity: number = 0
): ConnectionUniforms {
  return {
    uColor: { value: new THREE.Color(color) },
    uOpacity: { value: opacity },
    uTime: { value: 0 },
    uProgress: { value: 1 },
  };
}
