import * as THREE from 'three';

// Digital rain effect on shield surface - flowing binary/hex digits
export function createDigitalShield(): THREE.Mesh {
  const geometry = new THREE.IcosahedronGeometry(1.3, 2);
  
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      varying vec2 vUv;
      uniform float uTime;
      
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        vUv = uv;
        
        // Subtle breathing effect
        vec3 pos = position + normal * sin(uTime * 0.5 + position.x * 3.0) * 0.015;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vPosition;
      varying vec2 vUv;
      
      // Random function
      float random(vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
      }
      
      // 2D noise
      float noise(vec2 st) {
        vec2 i = floor(st);
        vec2 f = fract(st);
        float a = random(i);
        float b = random(i + vec2(1.0, 0.0));
        float c = random(i + vec2(0.0, 1.0));
        float d = random(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
      }
      
      // Hash function for pseudo-random
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      
      // Generate hex digit pattern
      float hexDigit(vec2 uv, float seed) {
        float h = hash(vec2(seed, floor(uv.y * 8.0)));
        return step(0.3, h) * step(h, 0.85);
      }
      
      void main() {
        // Fresnel effect for edge glow
        vec3 viewDir = normalize(cameraPosition - vPosition);
        float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 3.0);
        
        // Digital rain grid - finer grid for more characters
        float gridScale = 20.0;
        vec2 gridUV = fract(vUv * gridScale);
        vec2 gridID = floor(vUv * gridScale);
        
        // Faster flowing animation
        float flowSpeed = 1.2;
        float flowOffset = uTime * flowSpeed;
        
        // Each cell has independent digital character
        float charSeed = hash(gridID);
        float charPattern = hexDigit(gridUV, charSeed);
        
        // Vertical flow streaks - matrix digital rain style
        float streak = fract(vUv.y * gridScale + flowOffset + charSeed * 5.0);
        float streakFade = smoothstep(0.0, 0.2, streak) * smoothstep(1.0, 0.6, streak);
        
        // Horizontal scan line
        float scanLine = sin(vUv.y * 60.0 + uTime * 4.0) * 0.5 + 0.5;
        scanLine = smoothstep(0.85, 1.0, scanLine) * 0.25;
        
        // Random flicker for "alive" feeling
        float flicker = hash(gridID + floor(uTime * 10.0)) * 0.3 + 0.7;
        
        // Combine effects
        float digitalPattern = charPattern * streakFade * flicker;
        digitalPattern += scanLine * 0.4;
        
        // Color: brighter cyan-green digital glow
        vec3 digitalColor = vec3(0.15, 0.95, 0.85) * digitalPattern;
        vec3 edgeColor = vec3(0.25, 0.75, 1.0) * fresnel * 0.5;
        
        vec3 finalColor = digitalColor + edgeColor;
        
        // Alpha: ghost-like,若隐若现
        float alpha = digitalPattern * 0.5 + fresnel * 0.25;
        alpha *= uOpacity;
        
        gl_FragColor = vec4(finalColor, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  
  return new THREE.Mesh(geometry, material);
}

// Alternative: Hex code flowing effect
export function createHexShield(): THREE.Mesh {
  const geometry = new THREE.IcosahedronGeometry(1.3, 2);
  
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      varying vec2 vUv;
      uniform float uTime;
      
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        vUv = uv;
        
        vec3 pos = position + normal * sin(uTime * 0.3 + position.y * 2.0) * 0.01;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vPosition;
      varying vec2 vUv;
      
      float random(vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
      }
      
      void main() {
        vec3 viewDir = normalize(cameraPosition - vPosition);
        float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 2.5);
        
        // Hex grid
        float hexScale = 8.0;
        vec2 hexUV = vUv * hexScale;
        
        // Flowing hex codes
        float flow = fract(hexUV.y + uTime * 0.15);
        float hexPattern = step(0.7, random(floor(hexUV) + floor(uTime * 0.5)));
        
        // Fade based on flow position
        float flowFade = smoothstep(0.0, 0.2, flow) * smoothstep(1.0, 0.6, flow);
        
        // Color
        vec3 color = vec3(0.15, 0.85, 0.75) * hexPattern * flowFade;
        color += vec3(0.1, 0.6, 0.9) * fresnel * 0.3;
        
        float alpha = (hexPattern * flowFade * 0.5 + fresnel * 0.15) * uOpacity;
        
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  
  return new THREE.Mesh(geometry, material);
}
