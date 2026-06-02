---
name: "gentlerain-clone"
description: "Canvas Hero + 滚动叙事参考。学习 HTML + GSAP + Three.js + Lenis 的无框架实现，Canvas 粒子效果和滚动驱动叙事。当用户需要轻量级滚动网站、Canvas 粒子背景或纯 HTML/CSS/JS 实现时调用。"
---

# GentleRain Clone Skill

> 参考: gentlerain.ai 风格网站
> 技术栈: HTML + GSAP + Three.js + Lenis
> 特点: 无框架依赖，轻量级实现

## 核心学习点

### 1. Canvas Hero 粒子背景

```html
<!-- 纯 HTML 结构 -->
<canvas id="hero-canvas" class="fixed inset-0 z-0"></canvas>
<main class="relative z-10">
  <section class="h-screen flex items-center justify-center">
    <h1 class="text-6xl text-white">Gentle Rain</h1>
  </section>
  <!-- 更多滚动内容 -->
</main>
```

```javascript
// 原生 JS + Three.js 粒子系统
import * as THREE from 'three';

function createParticleRain() {
  const canvas = document.getElementById('hero-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 5;

  // 粒子几何体
  const particleCount = 2000;
  const positions = new Float32Array(particleCount * 3);
  const velocities = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = Math.random() * 20 - 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    velocities[i] = Math.random() * 0.02 + 0.01;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0x88ccff,
    size: 0.02,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  // 动画循环
  function animate() {
    requestAnimationFrame(animate);

    const posArray = geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      posArray[i * 3 + 1] -= velocities[i]; // Y 轴下落

      // 循环重置
      if (posArray[i * 3 + 1] < -10) {
        posArray[i * 3 + 1] = 10;
      }
    }
    geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }
  animate();

  // 响应式
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
```

### 2. Lenis 平滑滚动（Vanilla JS）

```javascript
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});

// 与 GSAP 同步
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// 手动滚动到锚点
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      lenis.scrollTo(target);
    }
  });
});
```

### 3. 滚动叙事段落

```javascript
// 每个 section 的滚动动画
gsap.utils.toArray('.narrative-section').forEach((section, i) => {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top 80%',
      end: 'top 20%',
      scrub: 1,
    },
  });

  tl.from(section.querySelector('.narrative-title'), {
    y: 50,
    opacity: 0,
    duration: 0.5,
  })
  .from(section.querySelector('.narrative-text'), {
    y: 30,
    opacity: 0,
    duration: 0.5,
  }, '-=0.3')
  .from(section.querySelector('.narrative-image'), {
    scale: 0.9,
    opacity: 0,
    duration: 0.5,
  }, '-=0.3');
});
```

### 4. 视差滚动效果

```javascript
// 多层视差
gsap.utils.toArray('.parallax-layer').forEach((layer) => {
  const speed = layer.dataset.speed || 0.5;

  gsap.to(layer, {
    y: () => window.innerHeight * speed,
    ease: 'none',
    scrollTrigger: {
      trigger: layer.parentElement,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
  });
});
```

### 5. 文字逐字揭示

```javascript
// 手动实现 SplitText 效果
function splitText(element) {
  const text = element.textContent;
  element.innerHTML = '';

  text.split('').forEach((char) => {
    const span = document.createElement('span');
    span.textContent = char === ' ' ? '\u00A0' : char;
    span.style.display = 'inline-block';
    span.style.opacity = '0';
    span.style.transform = 'translateY(20px)';
    element.appendChild(span);
  });

  return element.querySelectorAll('span');
}

// 使用
document.querySelectorAll('.reveal-text').forEach((el) => {
  const chars = splitText(el);

  gsap.to(chars, {
    opacity: 1,
    y: 0,
    duration: 0.6,
    stagger: 0.03,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: el,
      start: 'top 85%',
      toggleActions: 'play none none reverse',
    },
  });
});
```

## 项目结构

```
├── index.html
├── css/
│   └── main.css
├── js/
│   ├── main.js          # 入口
│   ├── particles.js     # Canvas 粒子
│   ├── scroll.js        # Lenis + ScrollTrigger
│   └── animations.js    # GSAP 动画
└── assets/
    └── images/
```

## 关键技巧

1. **无框架**: 纯原生 JS，无 React/Vue 依赖
2. **轻量**: 只加载必要的 Three.js 模块
3. **渐进增强**: Canvas 失败时内容仍然可访问
4. **性能**: 使用 `requestAnimationFrame` 和 `will-change`

## 适用场景

- 轻量级营销页
- 博客/杂志风格网站
- 不需要复杂状态管理的展示页
- 追求极致性能的场景
