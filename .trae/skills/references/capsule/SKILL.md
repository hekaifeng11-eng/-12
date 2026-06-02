---
name: "capsule"
description: "Awwwards 获奖站克隆参考。学习滚动驱动动画、几何过渡、视频 storytelling 和奢华现代感设计。当用户需要 Awwwards 风格网站、高端品牌页或滚动叙事时调用。"
---

# Capsule (Awwwards Clone) Skill

> 参考: [adrianhajdin/award-winning-website](https://github.com/adrianhajdin/award-winning-website)
> 技术栈: React + Vite + Tailwind CSS + GSAP
> 灵感: Zentry 获奖网站

## 核心学习点

### 1. 滚动驱动动画架构

```tsx
// 全局滚动动画管理
useGSAP(() => {
  // 所有 section 的入场动画
  gsap.utils.toArray<HTMLElement>('.section').forEach((section) => {
    gsap.from(section.querySelectorAll('.animate-item'), {
      y: 60,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.1,
      scrollTrigger: {
        trigger: section,
        start: 'top 80%',
        toggleActions: 'play none none reverse',
      },
    });
  });
});
```

### 2. Clip Path 几何过渡

```tsx
// 独特的几何形状揭示效果
function GeometricReveal() {
  useGSAP(() => {
    // 多边形展开
    gsap.fromTo('.geo-reveal',
      { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)' },
      {
        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
        duration: 1.2,
        ease: 'power4.inOut',
        scrollTrigger: {
          trigger: '.geo-reveal',
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        },
      }
    );

    // 圆形扩散
    gsap.fromTo('.circle-reveal',
      { clipPath: 'circle(0% at 50% 50%)' },
      {
        clipPath: 'circle(150% at 50% 50%)',
        duration: 1.5,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.circle-reveal',
          start: 'top 75%',
          scrub: 0.5,
        },
      }
    );
  });

  return (
    <div className="geo-reveal">
      <img src="/image.jpg" alt="" />
    </div>
  );
}
```

### 3. 视频 Storytelling

```tsx
// 视频与滚动同步
function VideoStory() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useGSAP(() => {
    const video = videoRef.current;
    if (!video) return;

    ScrollTrigger.create({
      trigger: '.video-section',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        // 根据滚动进度控制视频播放
        video.currentTime = self.progress * video.duration;
      },
    });
  });

  return (
    <section className="video-section h-[300vh]">
      <div className="sticky top-0 h-screen">
        <video
          ref={videoRef}
          src="/story.mp4"
          muted
          playsInline
          className="w-full h-full object-cover"
        />
      </div>
    </section>
  );
}
```

### 4. 奢华感设计系统

```css
/* 颜色系统 */
:root {
  --gold: #d4a853;
  --gold-light: #f0d78c;
  --dark: #0a0a0f;
  --dark-surface: #14141a;
  --cream: #f8f4ea;
}

/* 排版 */
.font-display {
  font-family: 'Playfair Display', serif;
  letter-spacing: -0.02em;
}

.font-body {
  font-family: 'Inter', sans-serif;
  letter-spacing: 0.01em;
}

/* 动效 */
.transition-luxury {
  transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1);
}
```

### 5. 鼠标跟随效果

```tsx
function MagneticButton({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);

  useGSAP(() => {
    const btn = ref.current;
    if (!btn) return;

    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      gsap.to(btn, {
        x: x * 0.3,
        y: y * 0.3,
        duration: 0.3,
        ease: 'power2.out',
      });
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    });
  });

  return <button ref={ref}>{children}</button>;
}
```

### 6. 页面转场动画

```tsx
import { AnimatePresence, motion } from 'framer-motion';

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
```

## 关键设计原则

1. **留白**: 大量使用 padding 和 margin 创造呼吸感
2. **大字体**: 标题使用 clamp(3rem, 10vw, 8rem)
3. **微交互**: 按钮、链接都有细腻的 hover 效果
4. **层次**: 通过 z-index 和透明度创造深度
5. **一致性**: 动画缓动函数统一使用 `cubic-bezier(0.16, 1, 0.3, 1)`

## 适用场景

- 高端品牌官网
- 设计作品集
- 奢侈品展示
- 创意机构网站
