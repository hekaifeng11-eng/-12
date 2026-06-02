---
name: "gsap-lenis"
description: "GSAP + Lenis 动画引擎组合。提供 ScrollTrigger 滚动动画、SplitText 文字拆分、时间轴编排和平滑滚动集成。当用户需要入场动画、滚动驱动动画、文字动画或平滑滚动时调用。"
---

# GSAP + Lenis Skill

## 核心能力
- **GSAP**: 专业级 JavaScript 动画引擎，支持时间轴、缓动函数、复杂序列编排
- **@gsap/react**: React 集成钩子 `useGSAP`，自动处理作用域和清理
- **ScrollTrigger**: 滚动触发动画，支持 scrub、pin、snap
- **SplitText**: 文字拆分动画（现在免费）
- **Lenis**: 平滑滚动库，与 GSAP ScrollTrigger 完美同步

## 安装

```bash
npm install gsap @gsap/react lenis
```

## 基础用法

### GSAP + React 集成

```tsx
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

export default function AnimatedSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // 基础动画
    gsap.from('.box', {
      y: 100,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.1,
    });

    // ScrollTrigger 滚动动画
    gsap.to('.scroll-element', {
      x: 500,
      scrollTrigger: {
        trigger: '.scroll-element',
        start: 'top center',
        end: 'bottom center',
        scrub: true,
      },
    });
  }, { scope: containerRef });

  return <div ref={containerRef}>...</div>;
}
```

### Timeline 时间轴编排

```tsx
useGSAP(() => {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.section',
      start: 'top top',
      end: '+=2000',
      scrub: 1,
      pin: true,
    },
  });

  tl.from('.title', { y: -100, opacity: 0, duration: 0.8 })
    .from('.subtitle', { y: 50, opacity: 0 }, '-=0.4')
    .to('.content', { scale: 1.1 }, '+=0.2');
}, { scope: containerRef });
```

### Lenis 平滑滚动

```tsx
import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

export function useLenisScroll() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // 与 ScrollTrigger 同步
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return lenisRef;
}
```

### SplitText 文字动画

```tsx
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

useGSAP(() => {
  const split = new SplitText('.title', { type: 'chars,words' });

  gsap.from(split.chars, {
    y: 40,
    opacity: 0,
    rotateX: -90,
    duration: 0.8,
    ease: 'power3.out',
    stagger: 0.06,
  });
}, { scope: containerRef });
```

## 入场动画最佳实践

### 相机推进 + 元素显现

```tsx
// 相机从远处推近
masterTl.to(camera.position, {
  z: 6.45,
  duration: 1.0,
  ease: 'power2.inOut',
}, 0);

// 文字字符飞入
const chars = textRef.querySelectorAll('.char');
tl.fromTo(chars,
  { opacity: 0, y: 40, rotateX: -90 },
  { opacity: 1, y: 0, rotateX: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06 },
  0.8
);

// 曲线绘制效果
masterTl.to(material.uniforms.uProgress, {
  value: 1,
  duration: 1.4,
  ease: 'power3.out',
}, 0.5);
```

## 关键 API

| API | 用途 |
|-----|------|
| `gsap.to/from/fromTo` | 基础补间动画 |
| `gsap.timeline` | 时间轴序列 |
| `useGSAP` | React 作用域钩子 |
| `ScrollTrigger.create` | 独立滚动触发器 |
| `SplitText` | 文字拆分 |
| `Lenis` | 平滑滚动实例 |

## 缓动函数推荐

- `power2.out` / `power3.out`: 通用平滑出场
- `power2.inOut`: 对称缓动
- `expo.out`: 快速启动平滑结束
- `elastic.out(1, 0.3)`: 弹性效果
- `CustomEase.create("name", "0.45,0.05,0.55,0.95")`: 自定义曲线

## 性能优化

- 使用 `will-change: transform` 在动画元素上
- 优先动画 `transform` 和 `opacity`
- 使用 `gsap.context()` 批量清理
- ScrollTrigger 使用 `scrub: true` 而非事件监听
- Lenis 设置合适的 `lerp` 值（0.1-0.2）
