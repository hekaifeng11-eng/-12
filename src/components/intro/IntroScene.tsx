import { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import {
  EffectComposer,
  RenderPass,
  BloomEffect,
  ChromaticAberrationEffect,
  VignetteEffect,
  NoiseEffect,
  EffectPass,
} from 'postprocessing';
import {
  createBezierCurve,
  createGlowCurve,
  createGlowCurveOuter,
  createConnectionLine,
  createEnhancedCube,
} from '../../geometry/curveGeometryFactory';
import {
  createStarField,
  createSpeedLines,
  createFloatingDebris,
  createEnergyGrid,
} from '../../geometry/starFieldFactory';
import {
  createEnergyShield,
  createOrbitDots,
  createPulseRings,
} from '../../geometry/shieldFactory';
import { GOLD_COLOR, CENTER_GLOW } from '../../shaders/curveShaders';
import { useIntroAnimation } from '../../hooks/useIntroAnimation';
import { useIntroRenderLoop } from '../../hooks/useIntroRenderLoop';

export default function IntroScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameIdRef = useRef<number>(0);

  const [animationTargets, setAnimationTargets] = useState<{
    camera: THREE.PerspectiveCamera;
    cameraRig: THREE.Group;
    tubeMeshes: THREE.Mesh[];
    outerGlowMeshes: THREE.Mesh[];
    connectionMeshes: THREE.Mesh[];
    centerLight: THREE.PointLight;
    cube: THREE.Group;
  } | null>(null);

  const [renderTargets, setRenderTargets] = useState<{
    renderer: THREE.WebGLRenderer;
    composer: any;
    camera: THREE.PerspectiveCamera;
    cameraRig: THREE.Group;
    cube: THREE.Group;
    tubeMeshes: THREE.Mesh[];
    outerGlowMeshes: THREE.Mesh[];
    connectionMeshes: THREE.Mesh[];
    bgMaterial: THREE.ShaderMaterial | null;
    dustMaterial: THREE.ShaderMaterial | null;
    starFields: THREE.Points[];
    nebulas: THREE.Mesh[];
    speedLines: THREE.Points | null;
    floatingDebris: THREE.Group | null;
    energyGrid: THREE.Mesh | null;
  } | null>(null);

  useIntroAnimation(animationTargets);
  const { start: startRenderLoop, stop: stopRenderLoop } = useIntroRenderLoop(renderTargets, frameIdRef);

  useEffect(() => {
    console.log('IntroScene useEffect called');
    const container = containerRef.current;
    if (!container) {
      console.log('No container, returning');
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030308, 0.02);

    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    camera.position.set(0, 0, 0);
    camera.lookAt(0, 0, 0);

    // Create camera rig for smooth animation + mouse interaction separation
    const cameraRig = new THREE.Group();
    cameraRig.position.set(0, 0, -12.0);
    cameraRig.add(camera);
    scene.add(cameraRig);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x030308, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // EffectComposer for post-processing
    const composer = new EffectComposer(renderer);

    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomEffect = new BloomEffect({
      intensity: 0.8,
      luminanceThreshold: 0.3,
      luminanceSmoothing: 0.9,
      mipmapBlur: true,
      radius: 0.5,
    });

    const chromaticEffect = new ChromaticAberrationEffect();
    chromaticEffect.offset.set(0.0003, 0.0003);

    const vignetteEffect = new VignetteEffect({
      offset: 0.3,
      darkness: 0.4,
    });

    const noiseEffect = new NoiseEffect({
      premultiply: true,
      blendFunction: 13, // BlendFunction.COLOR_DODGE
    });

    const effectPass = new EffectPass(camera, bloomEffect, chromaticEffect, vignetteEffect, noiseEffect);
    composer.addPass(effectPass);

    // Lighting setup
    const ambientLight = new THREE.AmbientLight(0x1a1a2e, 0.3);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(GOLD_COLOR, 2.0, 25);
    pointLight1.position.set(5, 5, 6);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xffaa44, 1.5, 25);
    pointLight2.position.set(-5, -3, 5);
    scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0xffd700, 1.0, 20);
    pointLight3.position.set(0, 8, 3);
    scene.add(pointLight3);

    const centerLight = new THREE.PointLight(CENTER_GLOW, 0, 12);
    centerLight.position.set(0, 0, 0);
    scene.add(centerLight);

    // Background - enhanced deep space with layered depth and parallax
    const bgGeometry = new THREE.SphereGeometry(80, 64, 64);
    const bgMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        varying vec3 vNormal;
        void main() {
          vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vWorldPosition;
        varying vec3 vNormal;
        
        // Smooth hash function
        float hash(vec3 p) {
          p = fract(p * vec3(443.897, 441.423, 437.195));
          p += dot(p, p.yzx + 19.19);
          return fract((p.x + p.y) * p.z);
        }
        
        // Layered noise for nebula effect
        float nebula(vec3 p, float scale) {
          float h1 = hash(p * scale + uTime * 0.005);
          float h2 = hash(p * scale * 2.0 + uTime * 0.003);
          float h3 = hash(p * scale * 4.0 + uTime * 0.002);
          float h4 = hash(p * scale * 8.0 + uTime * 0.001);
          return h1 * 0.4 + h2 * 0.3 + h3 * 0.2 + h4 * 0.1;
        }
        
        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPosition);
          float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 2.0);
          
          // Deep space gradient - more blue-purple tones
          vec3 deepColor = vec3(0.008, 0.006, 0.018);
          vec3 midColor = vec3(0.015, 0.012, 0.028);
          vec3 nearColor = vec3(0.025, 0.018, 0.035);
          
          // Create nebula-like clouds - multiple layers
          float nebula1 = nebula(vWorldPosition, 0.05);
          float nebula2 = nebula(vWorldPosition + 200.0, 0.03);
          float nebula3 = nebula(vWorldPosition + 400.0, 0.015);
          
          // Base color mixing with depth
          vec3 color = mix(deepColor, midColor, nebula1 * 0.6 + fresnel * 0.15);
          color = mix(color, nearColor, nebula2 * 0.3);
          color += vec3(0.012, 0.008, 0.018) * nebula3 * 0.4;
          
          // Add subtle color variation (purple-blue tint in nebula regions)
          vec3 tintColor = vec3(0.020, 0.012, 0.035);
          color += tintColor * nebula1 * 0.25;
          
          // Distant stars - multiple layers for depth perception
          float star1 = smoothstep(0.995, 1.0, hash(vWorldPosition * 3.0)) * 0.12;
          float star2 = smoothstep(0.990, 1.0, hash(vWorldPosition * 1.5 + 100.0)) * 0.08;
          float star3 = smoothstep(0.997, 1.0, hash(vWorldPosition * 6.0 + 200.0)) * 0.06;
          float star4 = smoothstep(0.9995, 1.0, hash(vWorldPosition * 12.0)) * 0.04;
          
          float starGlow = star1 + star2 + star3 + star4;
          
          // Slow twinkle with varied speeds
          float twinkle1 = 0.7 + 0.3 * sin(uTime * 0.15 + hash(vWorldPosition) * 6.28);
          float twinkle2 = 0.8 + 0.2 * sin(uTime * 0.25 + hash(vWorldPosition * 2.0) * 6.28);
          starGlow *= mix(twinkle1, twinkle2, 0.5);
          
          // Star color - cool white with slight blue tint
          color += vec3(starGlow * 0.85, starGlow * 0.90, starGlow * 0.95);
          
          // Subtle vignette from edges
          color *= 0.85 + 0.15 * (1.0 - fresnel);
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const bgMesh = new THREE.Mesh(bgGeometry, bgMaterial);
    scene.add(bgMesh);

    // Create layered starfield system
    const farStars = createStarField('far');
    const midStars = createStarField('mid');
    const nearStars = createStarField('near');
    scene.add(farStars, midStars, nearStars);
    const starFields = [farStars, midStars, nearStars];

    // Nebulas removed - replaced with digital shield effect

    // Create speed lines for intro
    const speedLines = createSpeedLines();
    scene.add(speedLines);

    // Create floating debris
    const floatingDebris = createFloatingDebris(30);
    scene.add(floatingDebris);

    // Create energy grid
    const energyGrid = createEnergyGrid();
    scene.add(energyGrid);

    // Create orbit dots
    const orbitDots = createOrbitDots(80, 2.0);
    orbitDots.position.set(0, 0, -7.3);
    scene.add(orbitDots);

    // Create pulse rings
    const pulseRings = createPulseRings(3);
    pulseRings.position.set(0, 0, -7.3);
    scene.add(pulseRings);

    // Curves setup
    const curves: THREE.CubicBezierCurve3[] = [
      createBezierCurve(
        new THREE.Vector3(-6, 5, -4),
        new THREE.Vector3(-3, 2, -1),
        new THREE.Vector3(1, -1, 0.5),
        new THREE.Vector3(0, 0, 0)
      ),
      createBezierCurve(
        new THREE.Vector3(6, -5, -3),
        new THREE.Vector3(3, -2, 0),
        new THREE.Vector3(-1, 1, -0.5),
        new THREE.Vector3(0, 0, 0)
      ),
      createBezierCurve(
        new THREE.Vector3(-5, -4, -2),
        new THREE.Vector3(-2, -1, 1),
        new THREE.Vector3(2, 3, -1),
        new THREE.Vector3(0, 0, 0)
      ),
      createBezierCurve(
        new THREE.Vector3(5, 6, -3),
        new THREE.Vector3(2, 3, -0.5),
        new THREE.Vector3(-2, -2, 0.5),
        new THREE.Vector3(0, 0, 0)
      ),
      createBezierCurve(
        new THREE.Vector3(0, 7, -2),
        new THREE.Vector3(-3, 4, 0),
        new THREE.Vector3(3, -3, -0.5),
        new THREE.Vector3(0, 0, 0)
      ),
    ];

    const tubeMeshes: THREE.Mesh[] = [];
    const outerGlowMeshes: THREE.Mesh[] = [];

    curves.forEach((curve, i) => {
      const tube = createGlowCurve(curve, 0.004 + i * 0.0005, 400);
      scene.add(tube);
      tubeMeshes.push(tube);

      const outerGlow = createGlowCurveOuter(curve, 0.012 + i * 0.001, 400);
      scene.add(outerGlow);
      outerGlowMeshes.push(outerGlow);
    });

    // Connection lines between curves
    const connectionMeshes: THREE.Mesh[] = [];
    const connectionPairs = [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [1, 3]
    ];

    connectionPairs.forEach(([i, j]) => {
      const curve1 = curves[i];
      const curve2 = curves[j];
      const t1 = 0.6 + Math.random() * 0.2;
      const t2 = 0.6 + Math.random() * 0.2;
      const point1 = curve1.getPoint(t1);
      const point2 = curve2.getPoint(t2);

      const conn = createConnectionLine(point1, point2, 0.0015, 80);
      scene.add(conn);
      connectionMeshes.push(conn);
    });

    const cube = createEnhancedCube();
    cube.position.set(0, 0, -7.3);
    cube.scale.set(0.3, 0.3, 0.3);
    cube.rotation.set(4.16, -1.98, 2.43);
    scene.add(cube);

    const animTargets = {
      camera,
      cameraRig,
      tubeMeshes,
      outerGlowMeshes,
      connectionMeshes,
      centerLight,
      cube,
      orbitDots,
      pulseRings,
    };

    const rendTargets = {
      renderer,
      composer,
      camera,
      cameraRig,
      cube,
      tubeMeshes,
      outerGlowMeshes,
      connectionMeshes,
      bgMaterial,
      dustMaterial: null,
      scene,
      starFields,

      speedLines,
      floatingDebris,
      energyGrid,
      orbitDots,
      pulseRings,
    };

    setAnimationTargets(animTargets);
    setRenderTargets(rendTargets);

    function handleResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    }

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      stopRenderLoop();

      const cubeGroup = cube as any;

      tubeMeshes.forEach((tube) => {
        tube.geometry.dispose();
        (tube.material as THREE.Material).dispose();
      });
      outerGlowMeshes.forEach((glow) => {
        glow.geometry.dispose();
        (glow.material as THREE.Material).dispose();
      });
      connectionMeshes.forEach((conn) => {
        conn.geometry.dispose();
        (conn.material as THREE.Material).dispose();
      });
      cubeGroup.faceMesh.geometry.dispose();
      (cubeGroup.faceMesh.material as THREE.Material).dispose();
      cubeGroup.edges.geometry.dispose();
      (cubeGroup.edges.material as THREE.Material).dispose();

      if (cubeGroup.innerLines && Array.isArray(cubeGroup.innerLines)) {
        cubeGroup.innerLines.forEach((lines: THREE.LineSegments) => {
          lines.geometry.dispose();
          (lines.material as THREE.Material).dispose();
        });
      }

      if (cubeGroup.cornerMeshes && Array.isArray(cubeGroup.cornerMeshes)) {
        cubeGroup.cornerMeshes.forEach((corner: THREE.Mesh) => {
          corner.geometry.dispose();
          (corner.material as THREE.Material).dispose();
        });
      }

      if (cubeGroup.centerMarkers && Array.isArray(cubeGroup.centerMarkers)) {
        cubeGroup.centerMarkers.forEach((marker: THREE.Mesh) => {
          marker.geometry.dispose();
          (marker.material as THREE.Material).dispose();
        });
      }

      bgGeometry.dispose();
      bgMaterial.dispose();

      // Dispose starfields
      starFields.forEach((starField) => {
        starField.geometry.dispose();
        (starField.material as THREE.Material).dispose();
      });

      // Dispose speed lines
      if (speedLines) {
        speedLines.geometry.dispose();
        (speedLines.material as THREE.Material).dispose();
      }

      // Dispose floating debris
      if (floatingDebris) {
        floatingDebris.children.forEach((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          if (mesh.material) {
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m) => m.dispose());
            } else {
              mesh.material.dispose();
            }
          }
        });
      }

      // Dispose energy grid
      if (energyGrid) {
        energyGrid.geometry.dispose();
        (energyGrid.material as THREE.Material).dispose();
      }

      // composer.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [stopRenderLoop]);

  useEffect(() => {
    console.log('renderTargets effect:', renderTargets ? 'has targets' : 'null');
    if (renderTargets) {
      console.log('Starting render loop from useEffect');
      startRenderLoop();
    }
  }, [renderTargets, startRenderLoop]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        cursor: 'grab',
      }}
    />
  );
}
