import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExhibitionStore } from '../../stores/exhibitionStore';

interface ProximityFieldProps {
  theme: Record<string, string>;
}

export default function ProximityField({ theme }: ProximityFieldProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const dotRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const mouse = useExhibitionStore.getState().mouse;
    const progress = useExhibitionStore.getState().scrollProgress;

    if (ringRef.current) {
      ringRef.current.position.x = THREE.MathUtils.damp(ringRef.current.position.x, mouse.nx * 3.5, 3, delta);
      ringRef.current.position.y = THREE.MathUtils.damp(ringRef.current.position.y, mouse.ny * 2.2, 3, delta);
      const scale = 0.6 + progress * 0.4;
      ringRef.current.scale.setScalar(THREE.MathUtils.damp(ringRef.current.scale.x, scale, 2, delta));
    }

    if (dotRef.current) {
      dotRef.current.position.x = THREE.MathUtils.damp(dotRef.current.position.x, mouse.nx * 3.5, 4, delta);
      dotRef.current.position.y = THREE.MathUtils.damp(dotRef.current.position.y, mouse.ny * 2.2, 4, delta);
    }
  });

  return (
    <group position={[0, 0, -1.5]}>
      <mesh ref={ringRef}>
        <ringGeometry args={[0.35, 0.38, 64]} />
        <meshBasicMaterial color={theme.scan} transparent opacity={0.22} toneMapped={false} />
      </mesh>
      <mesh ref={dotRef}>
        <circleGeometry args={[0.06, 32]} />
        <meshBasicMaterial color={theme.energy} transparent opacity={0.55} toneMapped={false} />
      </mesh>
    </group>
  );
}
