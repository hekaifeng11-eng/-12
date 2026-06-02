import * as THREE from 'three';

// Energy shield around the cube
export function createEnergyShield(): THREE.Mesh {
  const geometry = new THREE.IcosahedronGeometry(1.2, 3);
  
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      uniform float uTime;
      
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        
        // Subtle breathing effect
        vec3 pos = position + normal * sin(uTime * 0.5 + position.x * 2.0) * 0.02;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vPosition;
      
      void main() {
        // Fresnel effect for edge glow
        vec3 viewDir = normalize(cameraPosition - vPosition);
        float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 2.0);
        
        // Hexagonal grid pattern
        float grid1 = smoothstep(0.02, 0.0, abs(fract(vPosition.x * 3.0) - 0.5));
        float grid2 = smoothstep(0.02, 0.0, abs(fract(vPosition.y * 3.0) - 0.5));
        float grid3 = smoothstep(0.02, 0.0, abs(fract(vPosition.z * 3.0) - 0.5));
        float grid = max(max(grid1, grid2), grid3);
        
        // Pulse effect
        float pulse = sin(uTime * 0.8) * 0.2 + 0.8;
        
        // Color: cyan-blue energy
        vec3 color = vec3(0.3, 0.7, 1.0) * fresnel * 0.6;
        color += vec3(0.2, 0.5, 0.9) * grid * 0.3 * pulse;
        
        float alpha = (fresnel * 0.3 + grid * 0.15) * uOpacity * pulse;
        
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

// Orbiting particles around the cube
export function createOrbitDots(count: number = 80, radius: number = 1.8): THREE.Points {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const orbitData = new Float32Array(count * 3); // angle, speed, offset
  
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const height = (Math.random() - 0.5) * 2.0;
    const r = radius * (0.8 + Math.random() * 0.4);
    
    positions[i * 3] = Math.cos(angle) * r;
    positions[i * 3 + 1] = height * 0.5;
    positions[i * 3 + 2] = Math.sin(angle) * r;
    
    // Golden/cyan colors
    const colorType = Math.random();
    if (colorType < 0.5) {
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.8;
      colors[i * 3 + 2] = 0.4;
    } else {
      colors[i * 3] = 0.3;
      colors[i * 3 + 1] = 0.7;
      colors[i * 3 + 2] = 1.0;
    }
    
    sizes[i] = 0.02 + Math.random() * 0.03;
    
    orbitData[i * 3] = angle;
    orbitData[i * 3 + 1] = 0.2 + Math.random() * 0.8; // speed
    orbitData[i * 3 + 2] = Math.random() * 100; // offset
  }
  
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('orbitData', new THREE.BufferAttribute(orbitData, 3));
  
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: `
      attribute float size;
      attribute vec3 color;
      attribute vec3 orbitData;
      varying vec3 vColor;
      varying float vAlpha;
      uniform float uTime;
      
      void main() {
        float angle = orbitData.x + uTime * orbitData.y;
        float r = length(position.xz);
        
        vec3 pos = position;
        pos.x = cos(angle) * r;
        pos.z = sin(angle) * r;
        pos.y += sin(uTime * 0.5 + orbitData.z) * 0.1;
        
        vColor = color;
        vAlpha = 0.6 + 0.4 * sin(uTime * 2.0 + orbitData.z);
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        
        float glow = 1.0 - smoothstep(0.0, 0.5, dist);
        float alpha = glow * vAlpha;
        
        gl_FragColor = vec4(vColor * (1.0 + glow), alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  
  return new THREE.Points(geometry, material);
}

// Pulse rings emanating from cube
export function createPulseRings(count: number = 3): THREE.Group {
  const group = new THREE.Group();
  
  for (let i = 0; i < count; i++) {
    const geometry = new THREE.RingGeometry(0.5, 0.52, 64);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOffset: { value: i * 2.0 },
        uOpacity: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOffset;
        uniform float uOpacity;
        varying vec2 vUv;
        
        void main() {
          float dist = length(vUv - 0.5);
          
          // Expanding ring
          float expansion = fract((uTime + uOffset) * 0.3);
          float ringWidth = 0.02;
          float ring = smoothstep(expansion - ringWidth, expansion, dist) 
                     * smoothstep(expansion + ringWidth, expansion, dist);
          
          // Fade out as it expands
          float fade = 1.0 - expansion;
          
          vec3 color = vec3(0.4, 0.8, 1.0);
          float alpha = ring * fade * uOpacity;
          
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    
    const ring = new THREE.Mesh(geometry, material);
    ring.rotation.x = -Math.PI / 2;
    group.add(ring);
  }
  
  return group;
}
