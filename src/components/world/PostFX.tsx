import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { useMemo } from 'react';

function useDeviceTier() {
  return useMemo(() => {
    if (typeof window === 'undefined') return 'desktop';
    const width = window.innerWidth;
    const dpr = window.devicePixelRatio || 1;

    // Mobile: small screen or low DPR
    if (width < 768 || dpr < 2) return 'mobile';
    // Tablet: medium screen
    if (width < 1024) return 'tablet';
    return 'desktop';
  }, []);
}

export default function PostFX() {
  const tier = useDeviceTier();

  // Mobile: disable post-processing entirely
  if (tier === 'mobile') {
    return null;
  }

  // Tablet: minimal post-processing
  if (tier === 'tablet') {
    return (
      <EffectComposer>
        <Bloom
          intensity={0.2}
          luminanceThreshold={0.8}
          luminanceSmoothing={0.5}
          mipmapBlur={false}
        />
      </EffectComposer>
    );
  }

  // Desktop: full post-processing
  return (
    <EffectComposer>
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
