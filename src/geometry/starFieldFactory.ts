import * as THREE from 'three';

export interface StarFieldConfig {
  count: number;
  size: number;
  color: THREE.Color;
  opacity: number;
  radius: number;
  twinkleSpeed: number;
  rotationSpeed: number;
}

export const STARFIELD_CONFIGS: Record<string, StarFieldConfig> = {
  far: {
    count: 3000,
    size: 0.012,
    color: new THREE.Color(0xaaaaff),
    opacity: 0.6,
    radius: 80,
    twinkleSpeed: 0.5,
    rotationSpeed: 0.005,
  },
  mid: {
    count: 800,
    size: 0.03,
    color: new THREE.Color(0xffeecc),
    opacity: 0.85,
    radius: 50,
    twinkleSpeed: 1.5,
    rotationSpeed: 0.015,
  },
  near: {
    count: 150,
    size: 0.06,
    color: new THREE.Color(0xffffff),
    opacity: 1.0,
    radius: 25,
    twinkleSpeed: 3.0,
    rotationSpeed: 0.03,
  },
};

export function createStarField(layer: 'far' | 'mid' | 'near'): THREE.Points {
  const config = STARFIELD_CONFIGS[layer];

  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(config.count * 3);
  const sizes = new Float32Array(config.count);
  const colors = new Float32Array(config.count * 3);
  const twinkleOffsets = new Float32Array(config.count);

  for (let i = 0; i < config.count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = config.radius * (0.3 + Math.random() * 0.7);

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    sizes[i] = config.size * (0.5 + Math.random() * 0.5);

    const colorVar = 0.8 + Math.random() * 0.2;
    colors[i * 3] = config.color.r * colorVar;
    colors[i * 3 + 1] = config.color.g * colorVar;
    colors[i * 3 + 2] = config.color.b * colorVar;

    twinkleOffsets[i] = Math.random() * 100;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('starColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('twinkleOffset', new THREE.BufferAttribute(twinkleOffsets, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: config.opacity },
    },
    vertexShader: `
      attribute float size;
      attribute vec3 starColor;
      attribute float twinkleOffset;
      varying float vAlpha;
      varying vec3 vColor;
      uniform float uTime;
      
      void main() {
        vec3 pos = position;
        
        // Twinkle effect
        float twinkle = sin(uTime * 2.0 + twinkleOffset) * 0.3 + 0.7;
        vAlpha = twinkle;
        vColor = starColor;
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * (400.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying float vAlpha;
      varying vec3 vColor;
      
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        
        // Core glow
        float glow = 1.0 - smoothstep(0.0, 0.5, dist);
        
        // Cross/star shape for brighter stars
        vec2 centered = gl_PointCoord - vec2(0.5);
        float crossGlow = 0.0;
        float absX = abs(centered.x);
        float absY = abs(centered.y);
        if (absX < 0.02 || absY < 0.02) {
          crossGlow = 0.3 * (1.0 - max(absX, absY) * 10.0);
        }
        
        float finalAlpha = (glow + crossGlow) * vAlpha * uOpacity;
        
        // Boost brightness
        vec3 finalColor = vColor * (1.0 + glow * 2.0);
        
        gl_FragColor = vec4(finalColor, finalAlpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return new THREE.Points(geometry, material);
}

// Create nebula billboard
export function createNebulaBillboard(
  position: THREE.Vector3,
  scale: number,
  color: THREE.Color
): THREE.Mesh {
  const geometry = new THREE.PlaneGeometry(1, 1);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: color },
      uOpacity: { value: 0.2 },
    },
    vertexShader: `
      varying vec2 vUv;
      uniform float uTime;
      
      void main() {
        vUv = uv;
        vec3 pos = position;
        // Subtle breathing
        pos.xy *= 1.0 + sin(uTime * 0.2) * 0.05;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      
      // Simplex noise
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }
      
      float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                           -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy));
        vec2 x0 = v -   i + dot(i, C.xx);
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
        g.x  = a0.x  * x0.x  + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }
      
      void main() {
        vec2 uv = vUv - 0.5;
        float dist = length(uv);
        
        // Nebula shape using noise
        float noise1 = snoise(uv * 3.0 + uTime * 0.05);
        float noise2 = snoise(uv * 6.0 - uTime * 0.03);
        float noise = (noise1 + noise2 * 0.5) * 0.5 + 0.5;
        
        // Soft circular falloff
        float falloff = smoothstep(0.5, 0.0, dist);
        falloff *= falloff;
        
        // Combine
        float alpha = falloff * noise * uOpacity;
        
        // Boost color brightness
        vec3 finalColor = uColor * (0.8 + noise * 0.4);
        
        gl_FragColor = vec4(finalColor, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.scale.setScalar(scale);
  mesh.lookAt(0, 0, 0);

  return mesh;
}

// Create speed lines for intro
export function createSpeedLines(): THREE.Points {
  const count = 800;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // Start from random positions around the camera path
    const angle = Math.random() * Math.PI * 2;
    const radius = 2 + Math.random() * 8;
    const z = -20 + Math.random() * 30;

    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius;
    positions[i * 3 + 2] = z;

    speeds[i] = 0.8 + Math.random() * 3.0;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('speed', new THREE.BufferAttribute(speeds, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.6 },
    },
    vertexShader: `
      attribute float speed;
      varying float vAlpha;
      uniform float uTime;
      
      void main() {
        vec3 pos = position;
        // Move towards camera (positive z) - faster speed
        pos.z += uTime * speed * 8.0;
        // Reset when passed camera
        if (pos.z > 5.0) {
          pos.z = -20.0;
        }
        
        // Fade based on z position
        vAlpha = smoothstep(-20.0, -10.0, pos.z) * smoothstep(5.0, -5.0, pos.z);
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = 0.03 * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying float vAlpha;
      
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        
        float glow = 1.0 - smoothstep(0.0, 0.5, dist);
        float finalAlpha = glow * vAlpha * uOpacity;
        
        gl_FragColor = vec4(1.0, 0.95, 0.85, finalAlpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return new THREE.Points(geometry, material);
}

// Create floating debris
export function createFloatingDebris(count: number = 30): THREE.Group {
  const group = new THREE.Group();

  const geometries = [
    new THREE.TetrahedronGeometry(0.05),
    new THREE.OctahedronGeometry(0.04),
    new THREE.IcosahedronGeometry(0.03),
  ];

  for (let i = 0; i < count; i++) {
    const geo = geometries[Math.floor(Math.random() * geometries.length)];
    const material = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 0.5,
      wireframe: true,
    });

    const mesh = new THREE.Mesh(geo, material);

    // Random position
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 3 + Math.random() * 12;

    mesh.position.set(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi)
    );

    // Random rotation speed
    (mesh as any).rotationSpeed = {
      x: (Math.random() - 0.5) * 0.02,
      y: (Math.random() - 0.5) * 0.02,
      z: (Math.random() - 0.5) * 0.02,
    };

    // Random float speed
    (mesh as any).floatSpeed = 0.2 + Math.random() * 0.5;
    (mesh as any).floatOffset = Math.random() * 100;

    group.add(mesh);
  }

  return group;
}

// Create energy grid sphere
export function createEnergyGrid(): THREE.Mesh {
  const geometry = new THREE.IcosahedronGeometry(8, 2);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.03 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      uniform float uTime;
      
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vPosition;
      
      void main() {
        // Grid lines
        float grid1 = smoothstep(0.02, 0.0, abs(fract(vPosition.x * 2.0) - 0.5));
        float grid2 = smoothstep(0.02, 0.0, abs(fract(vPosition.y * 2.0) - 0.5));
        float grid3 = smoothstep(0.02, 0.0, abs(fract(vPosition.z * 2.0) - 0.5));
        float grid = max(max(grid1, grid2), grid3);
        
        // Pulse effect
        float pulse = sin(uTime * 0.5 + length(vPosition) * 0.5) * 0.3 + 0.7;
        
        vec3 color = vec3(0.8, 0.7, 0.5) * grid * pulse;
        float alpha = grid * uOpacity * pulse;
        
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    wireframe: false,
  });

  return new THREE.Mesh(geometry, material);
}
