---
name: "postprocessing"
description: "@react-three/postprocessing 后处理效果。提供 Bloom 发光、色差、噪点、景深等屏幕空间特效。当用户需要发光效果、画面滤镜、后期处理或视觉增强时调用。"
---

# Postprocessing Skill

## 核心能力
- **@react-three/postprocessing**: R3F 后处理库，基于 postprocessing.js
- 提供 Bloom、ChromaticAberration、Noise、Vignette、DepthOfField 等效果
- 使用 EffectComposer 组合多个效果

## 安装

```bash
npm install @react-three/postprocessing postprocessing
```

## 基础用法

### EffectComposer 效果组合器

```tsx
import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

function PostFX() {
  return (
    <EffectComposer>
      <Bloom
        intensity={1.5}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.9}
        mipmapBlur
      />
      <ChromaticAberration
        offset={[0.002, 0.002]}
        blendFunction={BlendFunction.NORMAL}
      />
      <Noise opacity={0.05} />
      <Vignette
        offset={0.5}
        darkness={0.5}
        eskil={false}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  );
}
```

### Bloom 发光效果

```tsx
<Bloom
  intensity={1.5}           // 发光强度
  luminanceThreshold={0.2}  // 亮度阈值（低于此值不发光）
  luminanceSmoothing={0.9}  // 亮度平滑
  mipmapBlur                // 使用 mipmap 模糊（性能更好）
  radius={0.8}              // 模糊半径
  levels={8}                // mipmap 层级
/>
```

### 自定义效果组合

```tsx
import { EffectComposer, EffectPass, RenderPass } from 'postprocessing';

// 在 R3F 外使用原生 postprocessing
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloomEffect = new BloomEffect({
  intensity: 1.5,
  luminanceThreshold: 0.2,
  luminanceSmoothing: 0.9,
});

composer.addPass(new EffectPass(camera, bloomEffect));

// 渲染循环
function animate() {
  requestAnimationFrame(animate);
  composer.render();
}
```

### 与 R3F 集成

```tsx
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';

function App() {
  return (
    <Canvas>
      <Scene />
      <EffectComposer>
        <Bloom intensity={1.5} luminanceThreshold={0.2} mipmapBlur />
      </EffectComposer>
    </Canvas>
  );
}
```

### 选择性 Bloom（仅特定物体发光）

```tsx
import { SelectiveBloom } from '@react-three/postprocessing';

// 给需要发光的物体添加 userData
<mesh userData={{ bloom: true }}>
  <sphereGeometry />
  <meshStandardMaterial emissive="#ff0000" emissiveIntensity={2} />
</mesh>

// 或使用 Selection 组件
import { Selection, Select } from '@react-three/postprocessing';

<Selection>
  <EffectComposer>
    <SelectiveBloom intensity={1.5} luminanceThreshold={0} />
  </EffectComposer>
  <Select>
    <mesh>
      <boxGeometry />
      <meshStandardMaterial emissive="#00ff00" />
    </mesh>
  </Select>
</Selection>
```

## 可用效果列表

| 效果 | 用途 |
|------|------|
| `Bloom` | 辉光/发光 |
| `ChromaticAberration` | 色差（RGB 分离） |
| `Noise` | 胶片噪点 |
| `Vignette` | 暗角 |
| `DepthOfField` | 景深 |
| `DotScreen` | 点阵屏 |
| `Glitch` | 故障效果 |
| `Grid` | 网格覆盖 |
| `HueSaturation` | 色相/饱和度 |
| `BrightnessContrast` | 亮度/对比度 |
| `ToneMapping` | 色调映射 |
| `SSAO` | 屏幕空间环境光遮蔽 |
| `SMAA` | 抗锯齿 |

## 性能优化

- 使用 `mipmapBlur` 替代传统模糊
- 限制 `levels` 数量
- 提高 `luminanceThreshold` 减少处理区域
- 在移动端降低 `dpr`
- 使用 `autoClear={false}` 避免重复清屏

## 入场动画中的后处理

```tsx
// 在入场动画中动态调整 Bloom 强度
useFrame((state) => {
  const elapsed = state.clock.getElapsedTime();
  // 入场时 Bloom 逐渐增强
  bloomRef.current.intensity = 1.0 + Math.sin(elapsed * 0.5) * 0.5;
});
```
