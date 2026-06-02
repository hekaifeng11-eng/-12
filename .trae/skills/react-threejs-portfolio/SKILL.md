---
name: "react-threejs-portfolio"
description: "3D 个人作品集参考。学习 React + Three.js + Framer Motion + Lenis 的 Scroll Lock 机制、3D 展示和页面转场。当用户需要 3D 作品集、个人网站或滚动锁定体验时调用。"
---

# React Three.js Portfolio Skill

> 参考: React + Three.js + Framer Motion + Lenis 作品集
> 技术栈: React + Three.js + Framer Motion + Lenis
> 核心: Scroll Lock 机制、3D 展示、页面转场

## 核心学习点

### 1. Scroll Lock 滚动锁定

```tsx
import { useEffect, useState } from 'react';
import Lenis from 'lenis';

function useScrollLock() {
  const [isLocked, setIsLocked] = useState(false);
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const instance = new Lenis({
      duration: 1.2,
      smoothWheel: true,
    });
    setLenis(instance);

    function raf(time: number) {
      instance.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => instance.destroy();
  }, []);

  const lock = () => {
    setIsLocked(true);
    lenis?.stop();
    document.body.style.overflow = 'hidden';
  };

  const unlock = () => {
    setIsLocked(false);
    lenis?.start();
    document.body.style.overflow = '';
  };

  return { isLocked, lock, unlock, lenis };
}

// 使用场景：打开项目详情时锁定背景滚动
function ProjectDetail({ onClose }: { onClose: () => void }) {
  const { lock, unlock } = useScrollLock();

  useEffect(() => {
    lock();
    return () => unlock();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: '100%' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: '100%' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 bg-black"
    >
      {/* 项目详情内容 */}
    </motion.div>
  );
}
```

### 2. 3D 项目展示卡片

```tsx
import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture, Float } from '@react-three/drei';
import { motion } from 'framer-motion';

function ProjectCard3D({ project, onClick }: { project: Project; onClick: () => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const texture = useTexture(project.image);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    meshRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.3) * 0.05;
  });

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <mesh
        ref={meshRef}
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 1.05 : 1}
      >
        <planeGeometry args={[3, 2]} />
        <meshStandardMaterial
          map={texture}
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
    </Float>
  );
}

// HTML 覆盖层
function ProjectCard({ project }: { project: Project }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      className="relative h-[60vh] cursor-pointer"
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.4 }}
    >
      <Canvas className="absolute inset-0">
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <ProjectCard3D project={project} onClick={() => setIsOpen(true)} />
      </Canvas>

      <div className="absolute bottom-0 left-0 p-6">
        <h3 className="text-2xl font-bold text-white">{project.title}</h3>
        <p className="text-gray-300">{project.category}</p>
      </div>

      <AnimatePresence>
        {isOpen && <ProjectDetail onClose={() => setIsOpen(false)} />}
      </AnimatePresence>
    </motion.div>
  );
}
```

### 3. 页面转场动画

```tsx
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

const pageVariants = {
  initial: {
    opacity: 0,
    y: 20,
    filter: 'blur(10px)',
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    filter: 'blur(10px)',
    transition: {
      duration: 0.4,
    },
  },
};

function PageTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
```

### 4. 3D 头像/头像展示

```tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Float, ContactShadows } from '@react-three/drei';

function Avatar3D() {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF('/models/avatar.glb');

  useFrame((state) => {
    if (!groupRef.current) return;
    // 跟随鼠标轻微旋转
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      state.mouse.x * 0.3,
      0.05
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      state.mouse.y * 0.1,
      0.05
    );
  });

  return (
    <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.3}>
      <group ref={groupRef}>
        <primitive object={scene} scale={1.5} position={[0, -1, 0]} />
      </group>
      <ContactShadows
        position={[0, -1.5, 0]}
        opacity={0.5}
        scale={10}
        blur={2}
      />
    </Float>
  );
}
```

### 5. 技能展示轨道动画

```tsx
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';

function SkillOrbit({ skills }: { skills: string[] }) {
  const groupRef = useRef<THREE.Group>(null);
  const radius = 3;

  const positions = useMemo(() => {
    return skills.map((_, i) => {
      const angle = (i / skills.length) * Math.PI * 2;
      return [
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.3,
        Math.sin(angle) * radius,
      ];
    });
  }, [skills]);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
  });

  return (
    <group ref={groupRef}>
      {skills.map((skill, i) => (
        <Text
          key={skill}
          position={positions[i] as [number, number, number]}
          fontSize={0.3}
          color="#d4a853"
          anchorX="center"
          anchorY="middle"
        >
          {skill}
        </Text>
      ))}
    </group>
  );
}
```

## 项目结构

```
src/
├── components/
│   ├── Hero.tsx              # 3D 头像 + 介绍
│   ├── ProjectGrid.tsx       # 项目网格
│   ├── ProjectDetail.tsx     # 项目详情（Scroll Lock）
│   ├── SkillOrbit.tsx        # 3D 技能展示
│   └── Contact.tsx           # 联系表单
├── hooks/
│   ├── useScrollLock.ts
│   ├── useLenis.ts
│   └── useMousePosition.ts
├── pages/
│   ├── Home.tsx
│   ├── About.tsx
│   └── Projects.tsx
└── App.tsx
```

## 关键技巧

1. **Scroll Lock**: 打开模态框/详情页时锁定背景滚动
2. **Framer Motion + R3F**: HTML 动画和 3D 动画分开处理
3. **资源预加载**: 使用 `useGLTF.preload()` 和 `useTexture.preload()`
4. **响应式 3D**: 根据屏幕尺寸调整相机位置和模型大小

## 适用场景

- 个人作品集网站
- 设计师/开发者展示页
- 创意简历
- 3D 产品展示
