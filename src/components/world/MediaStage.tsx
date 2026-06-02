import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useExhibitionStore } from '../../stores/exhibitionStore';
import MediaPlane from './MediaPlane';

interface MediaStageProps {
  project: {
    slug: string;
    title: string;
    image: string;
    video?: string;
    palette: Record<string, string>;
  };
  index: number;
  scrollProgress: number;
}

export default function MediaStage({ project, index, scrollProgress }: MediaStageProps) {
  const groupRef = useRef<THREE.Group>(null);
  const chapterCount = 8;
  const chapterStart = (index + 2) / chapterCount;
  const chapterEnd = (index + 3) / chapterCount;
  const localProgress = useMemo(
    () => THREE.MathUtils.clamp((scrollProgress - chapterStart) / (chapterEnd - chapterStart), 0, 1),
    [scrollProgress, chapterStart, chapterEnd]
  );

  useFrame(() => {
    if (!groupRef.current) return;
    const visible = localProgress > 0 && localProgress < 1;
    groupRef.current.visible = visible;
    if (visible) {
      groupRef.current.position.x = THREE.MathUtils.lerp(4, 0, localProgress);
      groupRef.current.position.z = THREE.MathUtils.lerp(-2, 0, localProgress);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(-0.3, 0, localProgress);
    }
  });

  return (
    <group ref={groupRef}>
      <MediaPlane
        image={project.image}
        video={project.video}
        energyColor={project.palette.energy}
        scanColor={project.palette.scan}
        scrollProgress={scrollProgress}
        index={index}
      />
    </group>
  );
}
