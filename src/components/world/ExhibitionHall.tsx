import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useExhibitionStore } from '../../stores/exhibitionStore';

export default function ExhibitionHall({ theme }: { theme: Record<string, string> }) {
  const group = useRef<THREE.Group>(null);
  const { size } = useThree();
  const width = Math.max(8.8, size.width * 0.011);
  const height = Math.max(5.4, size.height * 0.01);
  const gates = useMemo(() => Array.from({ length: 8 }, (_, index) => index), []);

  useFrame((_, delta) => {
    if (!group.current) return;
    const mouse = useExhibitionStore.getState().mouse;
    const progress = useExhibitionStore.getState().scrollProgress;
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, progress * 1.65, 2.3, delta);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, mouse.nx * 0.038, 2.8, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, mouse.ny * -0.022, 2.8, delta);
  });

  return (
    <group ref={group} position={[0, 0, -4]}>
      <mesh position={[0, -height * 0.47, -9.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width * 1.55, 28, 18, 32]} />
        <meshStandardMaterial color={theme.surface} roughness={0.62} metalness={0.08} />
      </mesh>
      <mesh position={[0, height * 0.42, -9.2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width * 1.2, 28]} />
        <meshBasicMaterial color={theme.glass} transparent opacity={0.12} />
      </mesh>
      {gates.map((index) => (
        <GlassGate key={index} theme={theme} index={index} width={width} height={height} />
      ))}
      <GenerationConsole theme={theme} width={width} />
    </group>
  );
}

function GlassGate({ theme, index, width, height }: { theme: Record<string, string>; index: number; width: number; height: number }) {
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!group.current) return;
    const progress = useExhibitionStore.getState().scrollProgress;
    const phase = THREE.MathUtils.clamp(1 - Math.abs(progress * 7 - index) * 0.5, 0, 1);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, (index % 2 ? -1 : 1) * phase * 0.08, 3, delta);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, phase * 0.08, 3, delta);
  });

  return (
    <group ref={group} position={[0, 0, -2.8 - index * 2.7]}>
      <mesh position={[-width * 0.38, 0, 0]} rotation={[0, 0.16, 0]}>
        <boxGeometry args={[0.035, height * 0.7, 0.5]} />
        <meshStandardMaterial color={theme.glass} transparent opacity={0.32} roughness={0.18} metalness={0.08} />
      </mesh>
      <mesh position={[width * 0.38, 0, 0]} rotation={[0, -0.16, 0]}>
        <boxGeometry args={[0.035, height * 0.7, 0.5]} />
        <meshStandardMaterial color={theme.glass} transparent opacity={0.26} roughness={0.2} metalness={0.08} />
      </mesh>
      <mesh position={[0, -height * 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width * 0.75, 0.035]} />
        <meshBasicMaterial color={theme.scan} transparent opacity={0.24} toneMapped={false} />
      </mesh>
    </group>
  );
}

function GenerationConsole({ theme, width }: { theme: Record<string, string>; width: number }) {
  const group = useRef<THREE.Group>(null);
  const modules = useMemo(() => Array.from({ length: 16 }, (_, index) => index), []);

  useFrame((_, delta) => {
    if (!group.current) return;
    const progress = useExhibitionStore.getState().scrollProgress;
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, -1.2 + progress * 0.4, 2, delta);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, (progress - 0.2) * 0.08, 2.8, delta);
  });

  return (
    <group ref={group} position={[0, -1.18, -1.2]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <boxGeometry args={[width * 0.78, 0.08, 0.18]} />
        <meshStandardMaterial color={theme.metal} roughness={0.34} metalness={0.42} />
      </mesh>
      {modules.map((item) => {
        const column = item % 8;
        const row = Math.floor(item / 8);
        return (
          <mesh key={item} position={[(column - 3.5) * 0.34, -0.02, -0.14 - row * 0.16]} rotation={[-Math.PI / 2, 0, 0]}>
            <boxGeometry args={[0.22, 0.09, 0.018]} />
            <meshBasicMaterial
              color={item % 3 === 0 ? theme.energy : item % 3 === 1 ? theme.scan : theme.warning}
              transparent
              opacity={0.3}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}
