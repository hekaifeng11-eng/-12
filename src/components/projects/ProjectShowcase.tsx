import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import ProjectMediaPlane from './ProjectMediaPlane';
import { useExhibitionStore } from '../../stores/exhibitionStore';
import profile from '../../data/profile';

export default function ProjectShowcase() {
  const groupRef = useRef<THREE.Group>(null);
  const projects = profile.projects;
  const chapterIndex = useExhibitionStore((s) => s.chapterIndex);

  // Map chapter index to project index (chapters: hero=0, about=1, projects=2-5, skills=6, contact=7)
  const activeProjectIndex = chapterIndex >= 2 && chapterIndex <= 5 ? chapterIndex - 2 : -1;

  useFrame(() => {
    if (!groupRef.current) return;

    projects.forEach((_, i) => {
      const plane = groupRef.current?.children[i];
      if (!plane) return;

      const isActive = i === activeProjectIndex;
      const targetScale = isActive ? 1 : 0.85;
      const targetOpacity = isActive ? 1 : 0.3;

      plane.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1), 0.08);
      (plane as THREE.Mesh).traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.ShaderMaterial) {
          child.material.opacity = THREE.MathUtils.lerp(child.material.opacity || 1, targetOpacity, 0.08);
          child.material.transparent = true;
        }
      });
    });
  });

  return (
    <group ref={groupRef}>
      {projects.map((project, i) => (
        <group
          key={project.slug}
          position={[
            (i - 1.5) * 3.5,
            0,
            -2,
          ]}
        >
          <ProjectMediaPlane
            imageSrc={project.image}
            videoSrc={project.video}
            index={i}
            energyColor={project.palette.energy}
            scanColor={project.palette.scan}
          />
        </group>
      ))}
    </group>
  );
}
