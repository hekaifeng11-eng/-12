import { useRef, useCallback, useEffect } from 'react';
import * as THREE from 'three';

export interface RenderLoopTargets {
  renderer: THREE.WebGLRenderer;
  composer: any;
  camera: THREE.PerspectiveCamera;
  cameraRig: THREE.Group;
  cube: THREE.Group;
  tubeMeshes: THREE.Mesh[];
  outerGlowMeshes: THREE.Mesh[];
  connectionMeshes: THREE.Mesh[];
  bgMaterial?: THREE.ShaderMaterial;
  dustMaterial?: THREE.ShaderMaterial;
  scene?: THREE.Scene;
  starFields?: THREE.Points[];

  speedLines?: THREE.Points | null;
  floatingDebris?: THREE.Group | null;
  energyGrid?: THREE.Mesh | null;
  orbitDots?: THREE.Points | null;
  pulseRings?: THREE.Group | null;
}

export function useIntroRenderLoop(
  targets: RenderLoopTargets | null,
  frameIdRef: React.MutableRefObject<number>
) {
  const clockRef = useRef(new THREE.Clock());
  const cubeFloatRef = useRef({ y: 0, x: 0, z: 0 });
  const targetsRef = useRef<RenderLoopTargets | null>(null);

  // Mouse interaction state - enhanced for smooth camera orbit
  const mouseState = useRef({
    isDragging: false,
    lastX: 0,
    lastY: 0,
    deltaX: 0,
    deltaY: 0,
    targetRotateX: 0,
    targetRotateY: 0,
    currentRotateX: 0,
    currentRotateY: 0,
    mouseX: 0,
    mouseY: 0,
  });

  // Camera rig reference for mouse interaction
  const cameraRigRef = useRef<THREE.Group | null>(null);
  const mouseOffset = useRef(new THREE.Vector3(0, 0, 0));

  // Update targets ref when targets change
  useEffect(() => {
    targetsRef.current = targets;
  }, [targets]);

  useEffect(() => {
    // Hide default cursor on body for immersive experience
    document.body.style.cursor = 'none';

    const handleMouseDown = (e: MouseEvent) => {
      mouseState.current.isDragging = true;
      mouseState.current.lastX = e.clientX;
      mouseState.current.lastY = e.clientY;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const ms = mouseState.current;

      // Always track normalized mouse position for parallax
      ms.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      ms.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

      if (ms.isDragging) {
        // Calculate delta
        ms.deltaX = e.clientX - ms.lastX;
        ms.deltaY = e.clientY - ms.lastY;
        ms.lastX = e.clientX;
        ms.lastY = e.clientY;

        // Apply rotation with higher sensitivity for more dramatic effect
        const sensitivity = 0.008;
        ms.targetRotateY += ms.deltaX * sensitivity;
        ms.targetRotateX += ms.deltaY * sensitivity;

        // Clamp rotation to ±PI/3 for wider range
        ms.targetRotateX = Math.max(
          -Math.PI / 3,
          Math.min(Math.PI / 3, ms.targetRotateX)
        );
        ms.targetRotateY = Math.max(
          -Math.PI / 3,
          Math.min(Math.PI / 3, ms.targetRotateY)
        );
      } else {
        // Enhanced parallax when not dragging - stronger spatial feel
        const parallaxStrength = 0.4;
        ms.targetRotateY = ms.mouseX * parallaxStrength;
        ms.targetRotateX = ms.mouseY * parallaxStrength * 0.7;
      }
    };

    const handleMouseUp = () => {
      mouseState.current.isDragging = false;
    };

    // Bind to window for better UX - user can drag anywhere
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'default';
    };
  }, []);

  const frameCountRef = useRef(0);

  const animate = useCallback(() => {
    const currentTargets = targetsRef.current;
    if (!currentTargets) {
      frameIdRef.current = requestAnimationFrame(animate);
      return;
    }

    frameIdRef.current = requestAnimationFrame(animate);
    frameCountRef.current++;
    const elapsed = clockRef.current.getElapsedTime();

    const { camera, cameraRig, composer, cube, tubeMeshes, outerGlowMeshes, connectionMeshes, bgMaterial, dustMaterial, scene, starFields, speedLines, floatingDebris, energyGrid, orbitDots, pulseRings } = currentTargets;
    const cubeGroup = cube as any;

    // Update background material time
    if (bgMaterial && bgMaterial.uniforms && bgMaterial.uniforms.uTime) {
      bgMaterial.uniforms.uTime.value = elapsed;
    }

    // Update dust material time
    if (dustMaterial && dustMaterial.uniforms && dustMaterial.uniforms.uTime) {
      dustMaterial.uniforms.uTime.value = elapsed;
    }

    // Update starfields
    if (starFields) {
      starFields.forEach((starField, i) => {
        const mat = starField.material as THREE.ShaderMaterial;
        if (mat.uniforms && mat.uniforms.uTime) {
          mat.uniforms.uTime.value = elapsed;
        }
        // Slow rotation for parallax effect
        const speeds = [0.0005, 0.0015, 0.003];
        starField.rotation.y += speeds[i] || 0.0005;
      });
    }

    // Update speed lines
    if (speedLines) {
      const mat = speedLines.material as THREE.ShaderMaterial;
      if (mat.uniforms && mat.uniforms.uTime) {
        mat.uniforms.uTime.value = elapsed;
      }
    }

    // Update floating debris
    if (floatingDebris) {
      floatingDebris.children.forEach((child) => {
        const mesh = child as THREE.Mesh & { rotationSpeed?: { x: number; y: number; z: number }; floatSpeed?: number; floatOffset?: number };
        if (mesh.rotationSpeed) {
          mesh.rotation.x += mesh.rotationSpeed.x;
          mesh.rotation.y += mesh.rotationSpeed.y;
          mesh.rotation.z += mesh.rotationSpeed.z;
        }
        if (mesh.floatSpeed && mesh.floatOffset !== undefined) {
          mesh.position.y += Math.sin(elapsed * mesh.floatSpeed + mesh.floatOffset) * 0.001;
        }
      });
    }

    // Update energy grid
    if (energyGrid) {
      const mat = energyGrid.material as THREE.ShaderMaterial;
      if (mat.uniforms && mat.uniforms.uTime) {
        mat.uniforms.uTime.value = elapsed;
      }
      // Slow rotation
      energyGrid.rotation.y += 0.0003;
      energyGrid.rotation.x += 0.0001;
    }

    // Update orbit particles
    if (orbitDots) {
      const mat = orbitDots.material as THREE.ShaderMaterial;
      if (mat.uniforms && mat.uniforms.uTime) {
        mat.uniforms.uTime.value = elapsed;
      }
    }

    // Update pulse rings
    if (pulseRings) {
      pulseRings.children.forEach((ring) => {
        const mat = (ring as THREE.Mesh).material as THREE.ShaderMaterial;
        if (mat.uniforms && mat.uniforms.uTime) {
          mat.uniforms.uTime.value = elapsed;
        }
      });
    }

    // Store cameraRig reference
    if (cameraRig && cameraRigRef.current !== cameraRig) {
      cameraRigRef.current = cameraRig;
    }

    // Smooth cube rotation
    cube.rotation.x += 0.002;
    cube.rotation.y += 0.003;

    // Floating animation for cube - absolute position
    const floatY = Math.sin(elapsed * 0.8) * 0.03;
    const floatX = Math.cos(elapsed * 0.6) * 0.015;
    const floatZ = Math.sin(elapsed * 0.5) * 0.01;

    cubeFloatRef.current.y += (floatY - cubeFloatRef.current.y) * 0.05;
    cubeFloatRef.current.x += (floatX - cubeFloatRef.current.x) * 0.05;
    cubeFloatRef.current.z += (floatZ - cubeFloatRef.current.z) * 0.05;

    const baseCubeY = 0;
    cube.position.y = baseCubeY + cubeFloatRef.current.y;
    cube.position.x = cubeFloatRef.current.x;
    cube.position.z = cubeFloatRef.current.z;

    // Smooth camera rotation with improved interpolation
    const ms = mouseState.current;
    ms.currentRotateX += (ms.targetRotateX - ms.currentRotateX) * 0.06;
    ms.currentRotateY += (ms.targetRotateY - ms.currentRotateY) * 0.06;

    // Apply mouse offset to camera (local position within rig)
    // This separates GSAP animation (rig position) from mouse interaction (camera offset)
    const orbitRadius = 3.0;
    const targetOffsetX = Math.sin(ms.currentRotateY) * orbitRadius;
    const targetOffsetY = Math.sin(ms.currentRotateX) * orbitRadius * 0.6;
    const targetOffsetZ = Math.cos(ms.currentRotateY) * orbitRadius * 0.3;

    mouseOffset.current.x += (targetOffsetX - mouseOffset.current.x) * 0.04;
    mouseOffset.current.y += (targetOffsetY - mouseOffset.current.y) * 0.04;
    mouseOffset.current.z += (targetOffsetZ - mouseOffset.current.z) * 0.04;

    camera.position.copy(mouseOffset.current);
    
    // Look at a point slightly offset for parallax depth
    const lookAtOffsetX = ms.currentRotateY * 0.5;
    const lookAtOffsetY = -ms.currentRotateX * 0.3;
    camera.lookAt(lookAtOffsetX, lookAtOffsetY, 0);

    // Update tube materials
    tubeMeshes.forEach((tube, i) => {
      const mat = tube.material as THREE.ShaderMaterial;
      if (mat.uniforms) {
        mat.uniforms.uTime.value = elapsed;
        mat.uniforms.uGlowIntensity.value = 2.8 + Math.sin(elapsed * 1.5 + i * 0.8) * 0.4;
      }
    });

    // Update outer glow materials
    outerGlowMeshes.forEach((glow, i) => {
      const mat = glow.material as THREE.ShaderMaterial;
      if (mat.uniforms) {
        mat.uniforms.uTime.value = elapsed;
      }
    });

    // Update connection lines
    connectionMeshes.forEach((conn, i) => {
      const mat = conn.material as THREE.ShaderMaterial;
      if (mat.uniforms) {
        mat.uniforms.uTime.value = elapsed;
      }
    });

    // Update edge material
    if (cubeGroup.edges) {
      const edgeMat = cubeGroup.edges.material as THREE.ShaderMaterial;
      if (edgeMat.uniforms) {
        edgeMat.uniforms.uTime.value = elapsed;
      }
    }

    // Update face material time uniform
    if (cubeGroup.faceMesh) {
      const faceMat = cubeGroup.faceMesh.material as THREE.ShaderMaterial;
      if (faceMat.uniforms && faceMat.uniforms.uTime) {
        faceMat.uniforms.uTime.value = elapsed;
      }
    }

    // Render using composer if available, otherwise fallback to renderer
    if (scene && currentTargets.renderer) {
      if (currentTargets.composer) {
        currentTargets.composer.render();
      } else {
        currentTargets.renderer.render(scene, camera);
      }
    }
  }, [frameIdRef]);

  const start = useCallback(() => {
    console.log('useIntroRenderLoop start called');
    if (frameIdRef.current) {
      cancelAnimationFrame(frameIdRef.current);
    }
    animate();
  }, [animate, frameIdRef]);

  const stop = useCallback(() => {
    if (frameIdRef.current) {
      cancelAnimationFrame(frameIdRef.current);
      frameIdRef.current = 0;
    }
  }, [frameIdRef]);

  return { start, stop };
}
