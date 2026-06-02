import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

export default function PostFX() {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <EffectComposer enabled={!isMobile}>
      <Bloom
        intensity={0.35}
        luminanceThreshold={0.75}
        luminanceSmoothing={0.4}
        mipmapBlur
      />
      <Vignette
        offset={0.35}
        darkness={0.45}
        eskil={false}
      />
    </EffectComposer>
  );
}
