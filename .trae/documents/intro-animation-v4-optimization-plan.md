# 入场动画 V4 优化计划

## 用户反馈问题

### 问题1：字体遮挡立方体 + 字体效果不够惊喜 + 字体颜色
- 字体位置在顶部 5%，但动画后半段相机推进后仍可能遮挡
- 字体出场不够"镜头外飞入"的冲击力，需要更强烈的惊喜感
- 字体颜色需要调整

### 问题2：蓝色球（星云Billboard）多余 + 数码字幕
- 4个星云Billboard效果不佳，需要删除
- 改为在能量护盾上添加若隐若现、流动的数码字幕

### 问题3：开场速度感不足
- 相机推进过程缺乏速度感
- 需要增强推进过程的视觉冲击

### 问题4：总时长需要缩短，节奏把握好
- 当前动画过长，需要压缩节奏
- 保持动画节奏协调

## Skill 分析（skill-router）

根据项目技术栈（Three.js + GSAP + postprocessing）匹配：

- **gsap-lenis**: 字体动画、时间轴压缩、expo.out 缓动
- **cherrytree**: Shader 数码字幕、速度线增强、GLSL 特效
- **capsule**: 大胆排版、视觉冲击、奢华感设计
- **awwwards-portfolio**: 3D Hero 效果、Typewriter 文字效果
- **gentlerain-clone**: Canvas 粒子、轻量级滚动

## 优化方案

### 1. 字体优化（gsap-lenis + capsule + awwwards-portfolio）

**位置调整：**
- 将字体从顶部 5% 移到顶部 3%
- 进一步缩小字体大小，避免遮挡
- 确保 pointerEvents: 'none' 不阻挡鼠标交互

**出场动画（镜头外飞入 - 增强版）：**
```typescript
// 标题容器：从屏幕上方极远处俯冲飞入
tl.fromTo(titleContainer, {
  opacity: 0,
  z: -5000,        // 极远处
  y: -window.innerHeight * 1.5, // 屏幕上方外很远
  rotateX: 75,     // 更大俯冲角度
  scale: 4.0,      // 初始很大
}, {
  opacity: 1,
  z: 0,
  y: 0,
  rotateX: 0,
  scale: 1,
  duration: 1.2,
  ease: 'expo.out',
}, 0.2);

// 字符飞入：带随机延迟和旋转
tl.fromTo(chars, {
  opacity: 0,
  z: -3000,
  y: -800,
  rotateX: 60,
  rotateY: (i) => (i % 2 === 0 ? 30 : -30), // 交替旋转
  scale: 3.0,
}, {
  opacity: 1,
  z: 0,
  y: 0,
  rotateX: 0,
  rotateY: 0,
  scale: 1,
  duration: 1.0,
  ease: 'expo.out',
  stagger: {
    each: 0.04,
    from: 'center', // 从中间向两边展开
  },
}, 0.4);

// 副标题：从下方飞入 + letterSpacing 动画
tl.fromTo(subtitle, {
  opacity: 0,
  z: -2000,
  y: window.innerHeight * 0.5,
  letterSpacing: '3em',
}, {
  opacity: 1,
  z: 0,
  y: 0,
  letterSpacing: '0.6em',
  duration: 1.2,
  ease: 'power3.out',
}, 0.8);
```

**颜色调整：**
- 主标题：从冷白色 `#e0f0ff` 改为更醒目的颜色，考虑淡金色渐变或霓虹效果
- 副标题：保持淡金色 `#d4a853`
- 添加 text-shadow 增强发光感

### 2. 删除星云Billboard，增强数码字幕护盾（cherrytree）

**删除：**
- 删除 4 个星云Billboard（已删除）
- 确保 IntroScene.tsx 中没有残留代码

**增强数码字幕护盾：**
```glsl
// 更精致的数码雨效果
uniform float uTime;
uniform float uOpacity;

// 生成伪随机数码字符
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// 生成十六进制字符图案
float hexDigit(vec2 uv, float seed) {
  float h = hash(vec2(seed, floor(uv.y * 8.0)));
  // 模拟 0-9, A-F 的亮度
  return step(0.3, h) * step(h, 0.85);
}

void main() {
  // 菲涅尔边缘发光
  vec3 viewDir = normalize(cameraPosition - vPosition);
  float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 3.0);
  
  // 数码雨网格 - 垂直流动
  float gridScale = 20.0;
  vec2 gridUV = fract(vUv * gridScale);
  vec2 gridID = floor(vUv * gridScale);
  
  // 流动速度
  float flowSpeed = 1.2;
  float flowOffset = uTime * flowSpeed;
  
  // 每个格子有独立的数码字符
  float charSeed = hash(gridID);
  float charPattern = hexDigit(gridUV, charSeed);
  
  // 垂直流动条纹 - 像矩阵数码雨
  float streak = fract(vUv.y * gridScale + flowOffset + charSeed * 5.0);
  float streakFade = smoothstep(0.0, 0.2, streak) * smoothstep(1.0, 0.6, streak);
  
  // 水平扫描线
  float scanLine = sin(vUv.y * 60.0 + uTime * 4.0) * 0.5 + 0.5;
  scanLine = smoothstep(0.85, 1.0, scanLine) * 0.25;
  
  // 随机闪烁
  float flicker = hash(gridID + floor(uTime * 10.0)) * 0.3 + 0.7;
  
  // 组合效果
  float digitalPattern = charPattern * streakFade * flicker;
  digitalPattern += scanLine * 0.4;
  
  // 颜色：青绿色数码发光
  vec3 digitalColor = vec3(0.15, 0.95, 0.85) * digitalPattern;
  vec3 edgeColor = vec3(0.25, 0.75, 1.0) * fresnel * 0.5;
  
  vec3 finalColor = digitalColor + edgeColor;
  
  // 透明度：若隐若现
  float alpha = digitalPattern * 0.5 + fresnel * 0.25;
  alpha *= uOpacity;
  
  gl_FragColor = vec4(finalColor, alpha);
}
```

### 3. 增强开场速度感（cherrytree + gsap-lenis）

**相机推进优化（更激进）：**
```typescript
// 第一阶段：极速推进
masterTl.to(cameraRig.position, {
  z: -4.0,
  duration: 1.5,   // 从2秒缩短到1.5秒
  ease: 'power3.out', // 更强烈的缓动
}, 0);

// 第二阶段：快速穿透
masterTl.to(cameraRig.position, {
  z: 2.0,
  duration: 2.0,   // 从2.5秒缩短到2秒
  ease: 'power2.inOut',
}, 1.5);

// 添加 y 轴摆动增强速度感
masterTl.to(cameraRig.position, {
  y: 0.5,
  duration: 1.0,
  ease: 'power2.out',
}, 0);

masterTl.to(cameraRig.position, {
  y: -0.2,
  duration: 1.0,
  ease: 'power2.inOut',
}, 2.0);
```

**速度线增强：**
- 增加速度线数量：500 -> 800
- 提高速度：speed * 5.0 -> speed * 8.0
- 添加径向模糊效果（通过 Shader）
- 相机推进时速度线加速

**添加 FOV 变化增强速度感：**
```typescript
// 推进时 FOV 扩大（类似速度感）
masterTl.to(camera, {
  fov: 60,
  duration: 1.0,
  ease: 'power2.out',
  onUpdate: () => camera.updateProjectionMatrix(),
}, 0);

masterTl.to(camera, {
  fov: 50,
  duration: 2.0,
  ease: 'power2.inOut',
  onUpdate: () => camera.updateProjectionMatrix(),
}, 1.5);
```

### 4. 压缩总时长（gsap-lenis）

**时间轴压缩：**

| 元素        | 当前时长 | 新时长  | 延迟   |
| --------- | ---- | ---- | ---- |
| 相机推进1    | 2.0s | 1.5s | 0s   |
| 相机推进2    | 2.5s | 2.0s | 1.5s |
| 线条淡入     | 1.0s | 0.8s | 0.2s |
| 线条绘制     | 1.5s | 1.2s | 0.2s |
| 线条汇聚     | 1.0s | 0.8s | 1.5s |
| 立方体入场    | 6s   | 4s   | 0s   |
| 立方体缩放    | 5s   | 3s   | 0.2s |
| 字体出场     | 1.0s | 1.2s | 0.2s |
| 连接线条     | 1.5s | 1.0s | 2.0s |
| 中心光      | 2.5s | 2.0s | 1.5s |

**总时长：从 ~7s 压缩到 ~5-6s**

## 实施步骤

### Step 1: 字体优化
- 修改 BootSequence.tsx：
  - 调整位置到 top 3%
  - 缩小字体大小
  - 调整颜色
  - 增强飞入动画（z: -5000, rotateX: 75, scale: 4.0, stagger from center）

### Step 2: 增强数码字幕护盾
- 修改 digitalShieldFactory.ts：
  - 优化 Shader 效果
  - 增强流动感和闪烁效果
  - 调整颜色和透明度

### Step 3: 增强速度感
- 修改 useIntroAnimation.ts：
  - 压缩相机推进时间
  - 添加 FOV 变化
  - 增强 y 轴摆动
- 修改 starFieldFactory.ts：
  - 增加速度线数量
  - 提高速度线速度

### Step 4: 压缩时间轴
- 修改 useIntroAnimation.ts：
  - 系统性缩短各元素动画时长
  - 调整延迟时间

### Step 5: 构建验证 + Chrome MCP 测试
- 运行构建
- 使用 Chrome MCP 验证效果
- 检查性能

## 预期效果

1. **字体**：从屏幕上方极远处俯冲飞入，有强烈冲击力，不遮挡立方体
2. **护盾**：带有精致流动数码字符的科技感护盾，若隐若现
3. **速度感**：开场1.5秒极速推进，FOV变化+速度线爆发
4. **时长**：总时长控制在5-6秒，节奏紧凑有力
5. **整体**：更科技感、更紧凑、更有冲击力
