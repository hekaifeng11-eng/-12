---
name: "cherrytree"
description: "Three.js + GSAP + Lenis + Shader 3D 交互动画参考。学习自定义 GLSL Shader、粒子系统、3D 交互和高级视觉效果。当用户需要 Shader 特效、3D 粒子、高级交互动画或视觉实验时调用。"
---

# CherryTree Skill

> 参考: CherryTree 风格 3D 交互动画
> 技术栈: Three.js + GSAP + Lenis + Shader
> 核心: 自定义 GLSL、粒子系统、3D 交互

## 核心学习点

### 1. 自定义 GLSL Shader 材质

```tsx
import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';
import * as THREE from 'three';

// 顶点着色器
const vertexShader = `
  uniform float uTime;
  uniform float uHover;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vDistortion;

  // 简单噪声函数
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    vUv = uv;
    vNormal = normal;

    // 多层噪声变形
    float noise1 = snoise(position * 1.5 + uTime * 0.3) * 0.3;
    float noise2 = snoise(position * 3.0 + uTime * 0.5) * 0.15;
    float noise3 = snoise(position * 5.0 - uTime * 0.2) * 0.08;

    // 鼠标悬停变形
    float hover = uHover * 0.4;

    vec3 newPos = position + normal * (noise1 + noise2 + noise3 + hover);
    vDistortion = noise1 + noise2 + noise3;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
  }
`;

// 片段着色器
const fragmentShader = `
  uniform vec3 uColor;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vDistortion;

  void main() {
    // 基础颜色
    vec3 color = uColor;

    // 噪声颜色变化
    color += vDistortion * vec3(0.1, 0.05, 0.15);

    // 边缘发光 (Fresnel)
    vec3 viewDir = normalize(cameraPosition - vNormal);
    float fresnel = pow(1.0 - dot(viewDir, vNormal), 2.5);
    color += fresnel * vec3(0.3, 0.15, 0.5);

    // 扫描线效果
    float scanline = sin(vUv.y * 100.0 + uTime * 2.0) * 0.02;
    color += scanline;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const CustomShaderMaterial = shaderMaterial(
  {
    uTime: 0,
    uColor: new THREE.Color('#8a63ff'),
    uHover: 0,
  },
  vertexShader,
  fragmentShader
);

extend({ CustomShaderMaterial });

// 使用
function ShaderMesh() {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!meshRef.current) return;
    const material = meshRef.current.material as THREE.ShaderMaterial;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uHover.value = THREE.MathUtils.lerp(
      material.uniforms.uHover.value,
      hovered ? 1 : 0,
      0.05
    );
  });

  return (
    <mesh
      ref={meshRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[1.5, 128, 128]} />
      <customShaderMaterial />
    </mesh>
  );
}
```

### 2. 高级粒子系统

```tsx
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function ParticleField({ count = 5000 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // 球形分布
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2 + Math.random() * 3;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      // 颜色渐变
      const t = i / count;
      col[i * 3] = 0.5 + t * 0.5;     // R
      col[i * 3 + 1] = 0.2 + t * 0.3; // G
      col[i * 3 + 2] = 1.0 - t * 0.3; // B
    }

    return [pos, col];
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;

    const positionsArray = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const time = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const x = positionsArray[i3];
      const y = positionsArray[i3 + 1];
      const z = positionsArray[i3 + 2];

      // 漩涡运动
      const angle = time * 0.1 + i * 0.01;
      const radius = Math.sqrt(x * x + z * z);

      positionsArray[i3] = Math.cos(angle) * radius;
      positionsArray[i3 + 1] = y + Math.sin(time + i * 0.1) * 0.01;
      positionsArray[i3 + 2] = Math.sin(angle) * radius;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.rotation.y = time * 0.02;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
```

### 3. 后处理效果链

```tsx
import { EffectComposer, Bloom, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

function PostProcessing() {
  return (
    <EffectComposer>
      <Bloom
        intensity={2.0}
        luminanceThreshold={0.1}
        luminanceSmoothing={0.9}
        mipmapBlur
      />
      <ChromaticAberration
        offset={[0.003, 0.003]}
        blendFunction={BlendFunction.NORMAL}
      />
      <Noise opacity={0.03} />
    </EffectComposer>
  );
}
```

### 4. 交互式 3D 场景

```tsx
function InteractiveScene() {
  const groupRef = useRef<THREE.Group>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame(() => {
    if (!groupRef.current) return;

    // 平滑跟随鼠标
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      mouseRef.current.x * 0.5,
      0.02
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      mouseRef.current.y * 0.3,
      0.02
    );
  });

  return (
    <group ref={groupRef}>
      <ShaderMesh />
      <ParticleField count={3000} />
    </group>
  );
}
```

### 5. GSAP + Shader  uniform 动画

```tsx
import gsap from 'gsap';

function animateShaderUniforms(material: THREE.ShaderMaterial) {
  // 颜色过渡
  gsap.to(material.uniforms.uColor.value, {
    r: 1,
    g: 0.2,
    b: 0.5,
    duration: 3,
    ease: 'sine.inOut',
    yoyo: true,
    repeat: -1,
  });

  // 触发变形
  gsap.to(material.uniforms, {
    uHover: 1,
    duration: 1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.shader-section',
      start: 'top center',
      toggleActions: 'play reverse play reverse',
    },
  });
}
```

## 项目结构

```
src/
├── components/
│   ├── ShaderSphere.tsx    # 自定义 Shader 球体
│   ├── ParticleField.tsx   # 粒子系统
│   ├── PostProcessing.tsx  # 后处理
│   └── InteractiveScene.tsx
├── shaders/
│   ├── vertex.glsl
│   └── fragment.glsl
├── hooks/
│   └── useShaderUniforms.ts
└── App.tsx
```

## 关键技巧

1. **Shader 调试**: 使用 `r3f-perf` 监控性能
2. **噪声库**: 使用 `three-noise` 或内联 Simplex Noise
3. **Uniform 动画**: GSAP 直接动画化 shader uniform
4. **性能**: 控制粒子数量，使用 `InstancedMesh`

## 适用场景

- 视觉艺术展示
- 实验性网站
- 品牌体验页
- 音乐可视化
- 数据艺术化
