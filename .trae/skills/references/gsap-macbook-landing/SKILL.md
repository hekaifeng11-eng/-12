---
name: "gsap-macbook-landing"
description: "Apple 风格 3D 滚动产品页参考实现。学习 SplitText 文字动画、ScrollTrigger pinned sections、3D 场景与滚动同步。当用户需要产品展示页、Apple 风格动画或 3D 滚动网站时调用。"
---

# GSAP MacBook Landing Skill

> 参考: [adrianhajdin/gsap_macbook_landing](https://github.com/adrianhajdin/gsap_macbook_landing) (187 stars)
> 技术栈: React + Three.js + GSAP + TailwindCSS

## 核心学习点

### 1. 3D 滚动产品展示架构

```tsx
// 固定 Canvas + 滚动内容叠加
<div className="relative">
  {/* 固定背景的 3D 场景 */}
  <div className="fixed inset-0 z-0">
    <Canvas>
      <ProductModel />
      <Environment preset="city" />
    </Canvas>
  </div>

  {/* 滚动驱动的 HTML 内容 */}
  <div className="relative z-10">
    <section data-section="hero">...</section>
    <section data-section="features">...</section>
    <section data-section="specs">...</section>
  </div>
</div>
```

### 2. ScrollTrigger Pinned Sections

```tsx
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Pin 住整个 section，内部元素随滚动动画
useGSAP(() => {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.pinned-section',
      start: 'top top',
      end: '+=300%', // 滚动 3 屏高度
      pin: true,
      scrub: 1,
      snap: {
        snapTo: (progress) => Math.round(progress * 3) / 3,
        duration: { min: 0.2, max: 0.5 },
      },
    },
  });

  // 分阶段动画
  tl.to('.product', { rotationY: 180, duration: 1 })
    .to('.feature-1', { opacity: 1, y: 0 }, 0.3)
    .to('.feature-2', { opacity: 1, y: 0 }, 0.6)
    .to('.product', { scale: 0.8, z: -2 }, 0.8);
}, { scope: containerRef });
```

### 3. SplitText 文字拆分动画

```tsx
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

useGSAP(() => {
  const titleSplit = new SplitText('.hero-title', { type: 'chars' });
  const subtitleSplit = new SplitText('.hero-subtitle', { type: 'words' });

  // 字符逐个飞入
  gsap.from(titleSplit.chars, {
    y: 100,
    opacity: 0,
    rotateX: -90,
    duration: 0.8,
    ease: 'back.out(1.7)',
    stagger: 0.03,
  });

  // 单词淡入
  gsap.from(subtitleSplit.words, {
    opacity: 0,
    y: 20,
    duration: 0.6,
    stagger: 0.05,
    delay: 0.5,
  });
}, { scope: containerRef });
```

### 4. 3D 模型与滚动同步

```tsx
import { useFrame } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';

function ProductModel() {
  const meshRef = useRef<Mesh>(null);
  const scroll = useScroll();

  useFrame(() => {
    if (!meshRef.current) return;

    // 获取滚动进度 (0-1)
    const r1 = scroll.range(0, 1 / 3);
    const r2 = scroll.range(1 / 3, 1 / 3);
    const r3 = scroll.range(2 / 3, 1 / 3);

    // 根据滚动分段控制模型
    meshRef.current.rotation.y = r1 * Math.PI * 2;
    meshRef.current.rotation.x = r2 * Math.PI * 0.5;
    meshRef.current.scale.setScalar(1 - r3 * 0.3);
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[2, 1.4, 0.1]} />
      <meshStandardMaterial color="#c0c0c0" metalness={0.9} roughness={0.1} />
    </mesh>
  );
}
```

### 5. Clip Path 形状动画

```tsx
// CSS clip-path 配合 GSAP 实现几何过渡
useGSAP(() => {
  gsap.fromTo('.clip-reveal',
    { clipPath: 'circle(0% at 50% 50%)' },
    {
      clipPath: 'circle(100% at 50% 50%)',
      scrollTrigger: {
        trigger: '.clip-reveal',
        start: 'top 80%',
        end: 'top 20%',
        scrub: true,
      },
    }
  );
});
```

### 6. 响应式 3D 场景

```tsx
<Canvas
  camera={{ position: [0, 0, 5], fov: 50 }}
  dpr={[1, 2]}
  gl={{ antialias: true, alpha: true }}
  style={{ width: '100%', height: '100vh' }}
>
  <PerspectiveCamera makeDefault position={[0, 0, isMobile ? 8 : 5]} />
  <ProductModel />
</Canvas>
```

## 项目结构参考

```
src/
├── components/
│   ├── Hero.tsx           # 首屏 + 3D 产品
│   ├── Features.tsx       # 特性滚动 section
│   ├── Specs.tsx          # 规格 pinned section
│   └── VideoSection.tsx   # 视频 storytelling
├── hooks/
│   └── useScrollAnimation.ts
├── models/
│   └── ProductModel.tsx   # Three.js 产品模型
└── App.tsx
```

## 关键技巧

1. **Pinned Section 高度**: 使用 `end: "+=300%"` 控制滚动距离
2. **Snap 吸附**: 让用户滚动后自动对齐到关键帧
3. **3D + HTML 同步**: HTML 内容使用 `position: relative` 覆盖在固定 Canvas 上
4. **性能**: 3D 场景使用 `frameloop="demand"` 减少不必要的渲染

## 适用场景

- 产品发布页
- 作品集展示
- 品牌故事页
- 任何需要 3D + 滚动叙事的页面
