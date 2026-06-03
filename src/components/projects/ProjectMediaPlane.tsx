import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { projectVertexShader, projectFragmentShader } from '../../shaders/projectMediaShaders';
import { useExhibitionStore } from '../../stores/exhibitionStore';

interface ProjectMediaPlaneProps {
  imageSrc: string;
  videoSrc?: string;
  index: number;
  energyColor: string;
  scanColor: string;
}

export default function ProjectMediaPlane({
  imageSrc,
  videoSrc,
  index,
  energyColor,
  scanColor,
}: ProjectMediaPlaneProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();

  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(imageSrc);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }, [imageSrc]);

  const videoTexture = useMemo(() => {
    if (!videoSrc) return null;
    const video = document.createElement('video');
    video.src = videoSrc;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = 'anonymous';
    video.play().catch(() => {});
    const tex = new THREE.VideoTexture(video);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }, [videoSrc]);

  const uniforms = useMemo(
    () => ({
      uTexture: { value: videoTexture || texture },
      uResolution: { value: new THREE.Vector2(viewport.width, viewport.height) },
      uImageResolution: { value: new THREE.Vector2(1920, 1080) },
      uTime: { value: 0 },
      uScanProgress: { value: 0 },
      uProximity: { value: 0 },
      uEnergyColor: { value: new THREE.Color(energyColor) },
      uScanColor: { value: new THREE.Color(scanColor) },
    }),
    [texture, videoTexture, viewport.width, viewport.height, energyColor, scanColor],
  );

  // Update image resolution when texture loads
  useEffect(() => {
    if (texture.image) {
      uniforms.uImageResolution.value.set(texture.image.width || 1920, texture.image.height || 1080);
    }
  }, [texture, uniforms]);

  useFrame((state, delta) => {
    if (!materialRef.current) return;
    const mat = materialRef.current;
    mat.uniforms.uTime.value += delta;

    const chapterCount = 8;
    const chapterStart = (index + 2) / chapterCount;
    const chapterEnd = (index + 3) / chapterCount;
    const scrollProgress = useExhibitionStore.getState().scrollProgress;
    const localProgress = THREE.MathUtils.clamp(
      (scrollProgress - chapterStart) / (chapterEnd - chapterStart),
      0,
      1,
    );
    mat.uniforms.uScanProgress.value = localProgress;

    const mouse = useExhibitionStore.getState().mouse;
    const prox = Math.max(0, 1 - Math.sqrt(mouse.nx * mouse.nx + mouse.ny * mouse.ny) / 1.5);
    mat.uniforms.uProximity.value = prox;
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[viewport.width * 0.4, viewport.height * 0.5]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={projectVertexShader}
        fragmentShader={projectFragmentShader}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
}
