import { useRef, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { useExhibitionStore } from '../../stores/exhibitionStore';
import { mediaVertexShader, mediaFragmentShader } from '../../shaders/mediaShaders';

interface MediaPlaneProps {
  image: string;
  video?: string;
  energyColor: string;
  scanColor: string;
  scrollProgress: number;
  index: number;
}

export default function MediaPlane({ image, energyColor, scanColor, scrollProgress, index }: MediaPlaneProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const texture = useLoader(THREE.TextureLoader, image);

  const energyVec = useMemo(() => new THREE.Color(energyColor), [energyColor]);
  const scanVec = useMemo(() => new THREE.Color(scanColor), [scanColor]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uScanProgress: { value: 0 },
    uProximity: { value: 0 },
    uTexture: { value: texture },
    uEnergyColor: { value: energyVec },
    uScanColor: { value: scanVec },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uImageResolution: { value: new THREE.Vector2(1, 1) },
  }), [texture, energyVec, scanVec]);

  useFrame((state, delta) => {
    if (!materialRef.current) return;

    const mat = materialRef.current;
    mat.uniforms.uTime.value += delta;

    const chapterCount = 8;
    const chapterStart = (index + 2) / chapterCount;
    const chapterEnd = (index + 3) / chapterCount;
    const localProgress = THREE.MathUtils.clamp((scrollProgress - chapterStart) / (chapterEnd - chapterStart), 0, 1);
    mat.uniforms.uScanProgress.value = localProgress;

    const mouse = useExhibitionStore.getState().mouse;
    const prox = Math.max(0, 1 - Math.sqrt(mouse.nx * mouse.nx + mouse.ny * mouse.ny) / 1.5);
    mat.uniforms.uProximity.value = prox;
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[3.2, 2.0, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={mediaVertexShader}
        fragmentShader={mediaFragmentShader}
        uniforms={uniforms}
        transparent={false}
      />
    </mesh>
  );
}
