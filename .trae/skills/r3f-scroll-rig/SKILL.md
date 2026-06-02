---
name: "r3f-scroll-rig"
description: "DOM/WebGL scroll synchronization, R3F official recommendation. GlobalCanvas, ScrollScene, ViewportScrollScene. Invoke when syncing 3D with DOM scrolling or progressive WebGL enhancement."
---

# R3F Scroll Rig Skill

> Reference: [@14islands/r3f-scroll-rig](https://github.com/14islands/r3f-scroll-rig)
> Stack: React + Three.js + Lenis
> Features: DOM/WebGL sync, GlobalCanvas, ScrollScene, ViewportScrollScene

## Core Techniques

### 1. Setup GlobalCanvas and SmoothScrollbar

```tsx
import { GlobalCanvas, SmoothScrollbar } from '@14islands/r3f-scroll-rig';

function App() {
  return (
    <>
      <GlobalCanvas
        camera={{ fov: 50 }}
        scaleMultiplier={0.01}
        globalRender={true}
      />
      <SmoothScrollbar />
      <YourApp />
    </>
  );
}
```

### 2. ScrollScene - Track DOM Element

```tsx
import { UseCanvas, ScrollScene } from '@14islands/r3f-scroll-rig';

function HtmlComponent() {
  const el = useRef<HTMLDivElement>(null);

  return (
    <>
      <div ref={el}>Track me!</div>
      <UseCanvas>
        <ScrollScene track={el}>
          {(props) => (
            <mesh {...props}>
              <planeGeometry />
              <meshBasicMaterial color="turquoise" />
            </mesh>
          )}
        </ScrollScene>
      </UseCanvas>
    </>
  );
}
```

### 3. ViewportScrollScene - Independent Viewport

```tsx
import { ViewportScrollScene } from '@14islands/r3f-scroll-rig';

function ViewportComponent() {
  const el = useRef<HTMLDivElement>(null);

  return (
    <>
      <div ref={el} style={{ width: '100%', height: '500px' }}>
        Viewport area
      </div>
      <UseCanvas>
        <ViewportScrollScene track={el}>
          {(props) => (
            <>
              <perspectiveCamera makeDefault position={[0, 0, 5]} />
              <ambientLight />
              <mesh {...props}>
                <boxGeometry />
                <meshStandardMaterial color="orange" />
              </mesh>
              <OrbitControls />
            </>
          )}
        </ViewportScrollScene>
      </UseCanvas>
    </>
  );
}
```

### 4. useTracker Hook

```tsx
import { useTracker } from '@14islands/r3f-scroll-rig';

function TrackedMesh() {
  const el = useRef<HTMLDivElement>(null);
  const { scale, position, inViewport } = useTracker(el);

  return (
    <>
      <div ref={el} style={{ width: '200px', height: '200px' }} />
      <UseCanvas>
        <mesh scale={scale} position={position}>
          <boxGeometry />
          <meshStandardMaterial color={inViewport ? 'green' : 'red'} />
        </mesh>
      </UseCanvas>
    </>
  );
}
```

### 5. Load Image from DOM

```tsx
import { useImageAsTexture } from '@14islands/r3f-scroll-rig';

function ImageMesh() {
  const imgRef = useRef<HTMLImageElement>(null);
  const texture = useImageAsTexture(imgRef);

  return (
    <>
      <img ref={imgRef} src="/image.jpg" alt="" style={{ display: 'none' }} />
      <UseCanvas>
        <mesh>
          <planeGeometry args={[2, 2]} />
          <meshBasicMaterial map={texture} />
        </mesh>
      </UseCanvas>
    </>
  );
}
```

### 6. Post Processing Integration

```tsx
import { EffectComposer, Bloom } from '@react-three/postprocessing';

function App() {
  return (
    <>
      <GlobalCanvas globalRender={false}>
        <EffectComposer>
          <Bloom intensity={1.5} luminanceThreshold={0.2} />
        </EffectComposer>
      </GlobalCanvas>
      <SmoothScrollbar />
      <YourApp />
    </>
  );
}
```

## Key Patterns

| Pattern | Component | Use Case |
|---------|-----------|----------|
| DOM Tracking | `ScrollScene` | Sync 3D with HTML |
| Independent Viewport | `ViewportScrollScene` | Separate camera/light |
| Manual Tracking | `useTracker` | Custom sync logic |
| Image Loading | `useImageAsTexture` | DOM → WebGL texture |
| Post Processing | `EffectComposer` | Visual effects |

## Important Notes

- `GlobalCanvas` stays mounted between page navigations
- `scaleMultiplier` fixes Z-fighting (default 1 = 1px = 1 unit)
- Use `frameloop="demand"` for performance
- `ViewportScrollScene` renders in separate pass
- HMR may not work with inline `UseCanvas` children

## Performance Tips

- Define `UseCanvas` children as top-level functions
- Use `globalRender={false}` with post-processing
- Set `scaleMultiplier={0.01}` for large scenes
- Use `dpr={[1, 2]}` on GlobalCanvas
- Disable SmoothScrollbar on mobile
