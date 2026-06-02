---
name: "r3f-drei"
description: "React Three Fiber + Drei 3D 场景构建。提供声明式 Three.js、实用工具组件、曲线、文字、环境和滚动控制。当用户需要 3D 场景、React 集成 Three.js、3D 文字或环境贴图时调用。"
---

# R3F + Drei Skill

## 核心能力
- **@react-three/fiber**: React 渲染器 for Three.js，声明式 JSX 写 3D
- **@react-three/drei**: R3F 工具集，包含 OrbitControls、Text3D、Environment、ScrollControls 等
- 支持 `useFrame` 动画循环、`useThree` 场景访问

## 安装

```bash
npm install three @react-three/fiber @react-three/drei
npm install -D @types/three
```

## 基础用法

### Canvas 场景搭建

```tsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei';

function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 50 }}
      dpr={[1, 2]} // 限制像素比
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1.2} />
      <MyMesh />
      <OrbitControls enableDamping />
      <Environment preset="city" />
    </Canvas>
  );
}
```

### useFrame 动画

```tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';

function RotatingBox() {
  const meshRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += delta * 0.5;
    meshRef.current.rotation.y += delta * 0.3;
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="orange" />
    </mesh>
  );
}
```

### Drei 实用组件

```tsx
import {
  Float,           // 悬浮动画
  Text3D,          // 3D 文字
  Center,          // 居中
  MeshTransmissionMaterial, // 玻璃材质
  ContactShadows,  // 接触阴影
  useTexture,      // 纹理加载
  useGLTF,         // 模型加载
  Line,            // 线条
  Tube,            // 管道
} from '@react-three/drei';

// 3D 文字
<Text3D
  font="/fonts/inter-bold.json"
  size={1.2}
  height={0.3}
  bevelEnabled
  bevelSize={0.02}
>
  Hello
  <meshStandardMaterial color="#d4a853" />
</Text3D>

// 浮动动画
<Float speed={2} rotationIntensity={0.3} floatIntensity={0.5}>
  <MyModel />
</Float>

// 管道曲线（用于发光曲线动画）
const curve = new THREE.CatmullRomCurve3(points);
<Tube args={[curve, 64, 0.1, 8, false]}>
  <meshStandardMaterial color="#ffd700" emissive="#ffaa00" />
</Tube>
```

### ScrollControls 滚动控制

```tsx
import { ScrollControls, useScroll } from '@react-three/drei';

function App() {
  return (
    <Canvas>
      <ScrollControls pages={3} damping={0.1}>
        <ScrollScene />
      </ScrollControls>
    </Canvas>
  );
}

function ScrollScene() {
  const scroll = useScroll();

  useFrame(() => {
    const r1 = scroll.range(0 / 3, 1 / 3); // 第一段滚动进度
    const r2 = scroll.range(1 / 3, 1 / 3); // 第二段
    // 根据滚动进度驱动动画
  });

  return <group>...</group>;
}
```

### Instancing 实例化（性能优化）

```tsx
import { Instances, Instance } from '@react-three/drei';

function ManyBoxes({ count = 1000 }) {
  const positions = useMemo(() =>
    Array.from({ length: count }, () => [
      Math.random() * 10 - 5,
      Math.random() * 10 - 5,
      Math.random() * 10 - 5,
    ] as [number, number, number]),
    [count]
  );

  return (
    <Instances limit={count}>
      <boxGeometry />
      <meshStandardMaterial />
      {positions.map((pos, i) => (
        <Instance key={i} position={pos} />
      ))}
    </Instances>
  );
}
```

## 自定义 Shader 材质

```tsx
import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';

const GlowMaterial = shaderMaterial(
  { uTime: 0, uColor: new THREE.Color('#d4a853'), uProgress: 0 },
  // vertex shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // fragment shader
  `
    uniform vec3 uColor;
    uniform float uProgress;
    varying vec2 vUv;
    void main() {
      float glow = exp(-pow((vUv.y - 0.5) * 8.0, 2.0));
      gl_FragColor = vec4(uColor * glow * 2.5, glow * uProgress);
    }
  `
);

extend({ GlowMaterial });

// 使用
<mesh>
  <tubeGeometry args={[curve, 200, 0.008, 12, false]} />
  <glowMaterial uColor="#d4a853" uProgress={1} transparent blending={THREE.AdditiveBlending} />
</mesh>
```

## 性能优化清单

- ✅ 使用 `dpr={[1, 2]}` 限制像素比
- ✅ 使用 `Instances` 批量渲染
- ✅ 使用 `useMemo` 缓存几何体/材质
- ✅ 卸载时 dispose 几何体和材质
- ✅ 使用 `Suspense` 包裹异步加载内容
- ✅ 使用 `frameloop="demand"` 按需渲染

## 关键 Hooks

| Hook | 用途 |
|------|------|
| `useFrame` | 每帧动画回调 |
| `useThree` | 访问 renderer, scene, camera |
| `useLoader` | 加载纹理/模型 |
| `useScroll` | ScrollControls 滚动进度 |
| `useTexture` | 加载纹理 |
| `useGLTF` | 加载 GLTF 模型 |
