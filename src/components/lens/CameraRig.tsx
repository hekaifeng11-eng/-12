import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useExhibitionStore } from '../../stores/exhibitionStore';

export default function CameraRig({ intensity = 1 }: { intensity?: number }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0, 5.5));

  useFrame((_, delta) => {
    const mouse = useExhibitionStore.getState().mouse;
    const progress = useExhibitionStore.getState().scrollProgress;

    targetPos.current.x = mouse.nx * 0.35 * intensity;
    targetPos.current.y = mouse.ny * 0.2 * intensity;
    targetPos.current.z = 5.5 - progress * 3.2;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.current.x, 2.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.current.y, 2.5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.current.z, 1.8, delta);

    camera.lookAt(
      THREE.MathUtils.damp(camera.position.x * 0.3, mouse.nx * 0.15, 2.5, delta),
      THREE.MathUtils.damp(camera.position.y * 0.3, mouse.ny * 0.1, 2.5, delta),
      -2 - progress * 2,
    );
  });

  return null;
}
