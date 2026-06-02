import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useExhibitionStore } from '../../stores/exhibitionStore';
import profile from '../../data/profile';
import ExhibitionHall from './ExhibitionHall';
import CameraRig from '../lens/CameraRig';
import ProximityField from '../lens/ProximityField';
import ChapterAirMotion from '../chapters/ChapterAirMotion';
import ChapterAssetMatrix from '../chapters/ChapterAssetMatrix';
import ChapterSwapAlign from '../chapters/ChapterSwapAlign';
import ChapterCodeCore from '../chapters/ChapterCodeCore';
import PostFX from './PostFX';

function WorldContent() {
  const scrollProgress = useExhibitionStore((s) => s.scrollProgress);
  const theme = profile.labTheme;

  return (
    <>
      <color attach="background" args={[theme.surface]} />
      <fog attach="fog" args={[theme.fog, 7, 28]} />
      <ambientLight intensity={0.86} />
      <directionalLight position={[3.2, 5.2, 5.5]} intensity={1.45} color="#fff8ee" />
      <pointLight position={[-3.4, 2.3, -3.8]} intensity={5.5} color={theme.energy} />
      <pointLight position={[3.4, 2.1, -11]} intensity={4.6} color={theme.scan} />

      <ExhibitionHall theme={theme} />
      <ProximityField theme={theme} />
      <CameraRig intensity={1} />

      {profile.projects.map((project, index) => {
        if (project.slug === 'air-motion') {
          return <ChapterAirMotion key={project.slug} project={project} index={index} scrollProgress={scrollProgress} />;
        }
        if (project.slug === 'asset-library') {
          return <ChapterAssetMatrix key={project.slug} project={project} index={index} scrollProgress={scrollProgress} />;
        }
        if (project.slug === 'character-swap') {
          return <ChapterSwapAlign key={project.slug} project={project} index={index} scrollProgress={scrollProgress} />;
        }
        if (project.slug === 'rasengan') {
          return <ChapterCodeCore key={project.slug} project={project} index={index} scrollProgress={scrollProgress} />;
        }
        return null;
      })}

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
