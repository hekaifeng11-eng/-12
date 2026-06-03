import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useExhibitionStore } from '../../stores/exhibitionStore';
import profile from '../../data/profile';
import ExhibitionHall from './ExhibitionHall';
import CameraRig from '../lens/CameraRig';
import ProximityField from '../lens/ProximityField';
import ProjectShowcase from '../projects/ProjectShowcase';
import PostFX from './PostFX';

function WorldContent() {
  const scrollProgress = useExhibitionStore((s) => s.scrollProgress);
  const chapterIndex = useExhibitionStore((s) => s.chapterIndex);
  const theme = profile.labTheme;

  // Get active project theme for dynamic lighting
  const activeProject = chapterIndex >= 2 && chapterIndex <= 5
    ? profile.projects[chapterIndex - 2]
    : null;
  const activePalette = activeProject?.palette || theme;

  return (
    <>
      <color attach="background" args={[theme.surface]} />
      <fog attach="fog" args={[theme.fog, 8, 32]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[3.2, 5.2, 5.5]} intensity={1.2} color="#fff8ee" />
      <pointLight position={[-3.4, 2.3, -3.8]} intensity={4.5} color={activePalette.energy} />
      <pointLight position={[3.4, 2.1, -11]} intensity={3.8} color={activePalette.scan} />

      <ExhibitionHall theme={theme} />
      <ProximityField theme={theme} />
      <CameraRig intensity={0.6} />
      <ProjectShowcase />

      <PostFX />
    </>
  );
}

export default function ExhibitionWorld() {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        pointerEvents: 'none',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 52, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <WorldContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
