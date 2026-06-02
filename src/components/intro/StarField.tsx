import { useRef, useMemo } from 'react';
import * as THREE from 'three';

interface StarFieldProps {
  layer: 'far' | 'mid' | 'near';
}

export default function StarField({ layer }: StarFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const config = useMemo(() => {
    switch (layer) {
      case 'far':
        return { count: 3000, size: 0.008, color: new THREE.Color(0xaaaaff), opacity: 0.4 };
      case 'mid':
        return { count: 800, size: 0.02, color: new THREE.Color(0xffeecc), opacity: 0.7 };
      case 'near':
        return { count: 150, size: 0.04, color: new THREE.Color(0xffffff), opacity: 0.9 };
    }
  }, [layer]);

  const [positions, sizes, colors] = useMemo(() => {
    const pos = new Float32Array(config.count * 3);
    const sz = new Float32Array(config.count);
    const col = new Float32Array(config.count * 3);

    for (let i = 0; i < config.count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 30 + Math.random() * 70;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      sz[i] = config.size * (0.5 + Math.random() * 0.5);

      const colorVar = 0.8 + Math.random() * 0.2;
      col[i * 3] = config.color.r * colorVar;
      col[i * 3 + 1] = config.color.g * colorVar;
      col[i * 3 + 2] = config.color.b * colorVar;
    }

    return [pos, sz, col];
  }, [config]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: config.opacity },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 starColor;
        varying float vAlpha;
        varying vec3 vColor;
        uniform float uTime;
        
        void main() {
          vec3 pos = position;
          
          // Slow rotation
          float angle = uTime * 0.02;
          float cosA = cos(angle);
          float sinA = sin(angle);
          float x = pos.x * cosA - pos.z * sinA;
          float z = pos.x * sinA + pos.z * cosA;
          pos.x = x;
          pos.z = z;
          
          // Twinkle
          float twinkle = sin(uTime * 2.0 + position.x * 10.0 + position.y * 7.0) * 0.3 + 0.7;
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
          
          float glow = 1.0 - smoothstep(0.0, 0.5, dist);
          float finalAlpha = glow * vAlpha * uOpacity;
          
          gl_FragColor = vec4(vColor, finalAlpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, [config.opacity]);

  return (
    <points ref={pointsRef} material={shaderMaterial}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={config.count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={config.count}
          array={sizes}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-starColor"
          count={config.count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
    </points>
  );
}
