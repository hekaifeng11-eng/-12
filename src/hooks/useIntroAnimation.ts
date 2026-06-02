import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

export interface AnimationTargets {
  camera: THREE.PerspectiveCamera;
  cameraRig: THREE.Group;
  tubeMeshes: THREE.Mesh[];
  outerGlowMeshes: THREE.Mesh[];
  connectionMeshes: THREE.Mesh[];
  centerLight: THREE.PointLight;
  cube: THREE.Group;
  orbitDots?: THREE.Points;
  pulseRings?: THREE.Group;
}

export function useIntroAnimation(targets: AnimationTargets | null) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!targets) return;

    const { camera, cameraRig, tubeMeshes, outerGlowMeshes, connectionMeshes, centerLight, cube } = targets;
    const cubeGroup = cube as any;

    const masterTl = gsap.timeline({ delay: 0.3 });

    // Camera rig movement - ultra fast, speed rush feeling
    masterTl.to(
      cameraRig.position,
      {
        z: -4.0,
        duration: 1.5,
        ease: 'power3.out',
      },
      0
    );

    masterTl.to(
      cameraRig.position,
      {
        z: 2.0,
        duration: 2.0,
        ease: 'power2.inOut',
      },
      1.5
    );

    // Enhanced y-axis sway for speed sensation
    masterTl.to(
      cameraRig.position,
      {
        y: 0.5,
        duration: 1.0,
        ease: 'power2.out',
      },
      0
    );

    masterTl.to(
      cameraRig.position,
      {
        y: -0.2,
        duration: 1.0,
        ease: 'power2.inOut',
      },
      2.0
    );

    // FOV change for speed sensation
    masterTl.to(
      camera,
      {
        fov: 60,
        duration: 1.0,
        ease: 'power2.out',
        onUpdate: () => camera.updateProjectionMatrix(),
      },
      0
    );

    masterTl.to(
      camera,
      {
        fov: 50,
        duration: 2.0,
        ease: 'power2.inOut',
        onUpdate: () => camera.updateProjectionMatrix(),
      },
      1.5
    );

    // Curve animations - compressed timing
    tubeMeshes.forEach((tube, i) => {
      const material = tube.material as THREE.ShaderMaterial;
      const outerMaterial = outerGlowMeshes[i].material as THREE.ShaderMaterial;

      // Phase 1: Opacity fade in - faster
      masterTl.to(
        material.uniforms.uOpacity,
        {
          value: 0.85,
          duration: 0.8,
          ease: 'power2.out',
        },
        0.2 + i * 0.12
      );

      masterTl.to(
        outerMaterial.uniforms.uOpacity,
        {
          value: 0.5,
          duration: 0.8,
          ease: 'power2.out',
        },
        0.2 + i * 0.12
      );

      // Phase 2: Draw to weaving point (70% progress) - faster
      masterTl.to(
        material.uniforms.uProgress,
        {
          value: 0.7,
          duration: 1.2,
          ease: 'power2.inOut',
        },
        0.2 + i * 0.08
      );

      masterTl.to(
        outerMaterial.uniforms.uProgress,
        {
          value: 0.7,
          duration: 1.2,
          ease: 'power2.inOut',
        },
        0.2 + i * 0.08
      );

      // Phase 3: Weaving pause - lines intertwine

      // Phase 4: Converge to center (70% -> 100%) - faster
      masterTl.to(
        material.uniforms.uProgress,
        {
          value: 1.0,
          duration: 0.8,
          ease: 'power3.out',
        },
        1.5 + i * 0.06
      );

      masterTl.to(
        outerMaterial.uniforms.uProgress,
        {
          value: 1.0,
          duration: 0.8,
          ease: 'power3.out',
        },
        1.5 + i * 0.06
      );

      // Intersection intensity builds up as curves approach center
      masterTl.to(
        material.uniforms.uIntersectionIntensity,
        {
          value: 1.2,
          duration: 0.8,
          ease: 'power2.out',
        },
        1.8
      );

      masterTl.to(
        outerMaterial.uniforms.uIntersectionIntensity,
        {
          value: 0.8,
          duration: 0.8,
          ease: 'power2.out',
        },
        1.8
      );
    });

    // Connection lines animation - compressed
    connectionMeshes.forEach((conn, i) => {
      const material = conn.material as THREE.ShaderMaterial;
      masterTl.to(
        material.uniforms.uOpacity,
        {
          value: 0.6,
          duration: 1.0,
          ease: 'power2.out',
        },
        2.0 + i * 0.12
      );
      masterTl.to(
        material.uniforms.uProgress,
        {
          value: 1,
          duration: 1.0,
          ease: 'power2.out',
        },
        2.0 + i * 0.12
      );
    });

    // Enhanced center light for intersection glow - compressed
    masterTl.to(
      centerLight,
      {
        intensity: 5,
        duration: 2.0,
        ease: 'power2.out',
      },
      2.0
    );

    masterTl.to(
      centerLight,
      {
        intensity: 2.5,
        duration: 3.0,
        ease: 'sine.inOut',
      },
      4.0
    );

    // Cube entrance animation - compressed
    masterTl.to(
      cube.position,
      {
        z: 0,
        duration: 4,
        ease: 'power2.out',
      },
      0
    );

    masterTl.to(
      cube.scale,
      {
        x: 1,
        y: 1,
        z: 1,
        duration: 3,
        ease: 'elastic.out(1, 0.6)',
      },
      0.2
    );

    masterTl.to(
      cube.rotation,
      {
        x: 0.5,
        y: 0.35,
        z: 0.47,
        duration: 4,
        ease: 'power2.out',
      },
      0
    );

    // Face mesh with custom shader - compressed
    const faceMaterial = (cubeGroup.faceMesh as THREE.Mesh).material as THREE.ShaderMaterial;
    masterTl.to(
      faceMaterial.uniforms.uOpacity,
      {
        value: 0.9,
        duration: 1.5,
        ease: 'power2.out',
      },
      0.3
    );

    // Edge lines animation - compressed
    masterTl.to(
      (cubeGroup.edges as THREE.LineSegments).material,
      {
        opacity: 0.95,
        duration: 1.0,
        ease: 'power2.out',
      },
      0.5
    );

    // Inner lines animations with staggered timing - compressed
    if (cubeGroup.innerLines && Array.isArray(cubeGroup.innerLines)) {
      cubeGroup.innerLines.forEach((lines: THREE.LineSegments, i: number) => {
        masterTl.to(
          (lines.material as THREE.Material),
          {
            opacity: 0.25 + i * 0.15,
            duration: 0.8,
            ease: 'power2.out',
          },
          0.8 + i * 0.15
        );
      });
    }

    // Corner animations with stagger - compressed
    if (cubeGroup.cornerMeshes && Array.isArray(cubeGroup.cornerMeshes)) {
      cubeGroup.cornerMeshes.forEach((corner: THREE.Mesh, i: number) => {
        masterTl.to(
          (corner.material as THREE.Material),
          {
            opacity: 0.85,
            duration: 0.8,
            ease: 'power2.out',
          },
          0.5 + i * 0.04
        );
      });
    }

    // Center and edge marker animations - compressed
    if (cubeGroup.centerMarkers && Array.isArray(cubeGroup.centerMarkers)) {
      cubeGroup.centerMarkers.forEach((marker: THREE.Mesh, i: number) => {
        masterTl.to(
          (marker.material as THREE.Material),
          {
            opacity: 0.7,
            duration: 0.6,
            ease: 'power2.out',
          },
          0.8 + i * 0.02
        );
      });
    }

    // Orbit particles animation - compressed
    if (targets.orbitDots) {
      const orbitMaterial = targets.orbitDots.material as THREE.ShaderMaterial;
      masterTl.to(
        orbitMaterial.uniforms.uOpacity,
        {
          value: 0.8,
          duration: 1.5,
          ease: 'power2.out',
        },
        1.2
      );
    }

    // Pulse rings animation - compressed
    if (targets.pulseRings) {
      targets.pulseRings.children.forEach((ring, i) => {
        const ringMaterial = (ring as THREE.Mesh).material as THREE.ShaderMaterial;
        masterTl.to(
          ringMaterial.uniforms.uOpacity,
          {
            value: 0.5,
            duration: 0.8,
            ease: 'power2.out',
          },
          2.0 + i * 0.15
        );
      });
    }

    timelineRef.current = masterTl;

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [targets]);

  return timelineRef;
}
