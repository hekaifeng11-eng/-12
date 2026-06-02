# 入场动画 V3 优化计划

## 用户反馈问题

### 问题1：字体遮挡立方体 + 字体效果不够惊喜

* 字体位置在顶部 12%，但动画后半段相机推进后可能仍遮挡

* 字体出场不够"镜头外飞入"的冲击力

* 颜色需要调整

### 问题2：蓝色球（星云Billboard）多余

* 4个星云Billboard效果不佳，需要删除

* 改为在能量护盾上添加流动数码字幕

### 问题3：开场速度感不足

* 相机推进过程缺乏速度感

* 需要增强推进过程的视觉冲击

### 问题4：总时长需要缩短

* 当前动画过长，需要压缩节奏

## Skill 分析

根据 skill-router 匹配：

* **gsap-lenis**: 字体动画、时间轴压缩

* **cherrytree**: Shader 数码字幕、速度线增强

* **capsule**: 大胆排版、视觉冲击

## 优化方案

### 1. 字体优化（gsap-lenis + capsule）

**位置调整：**

* 将字体从顶部 12% 移到顶部 5%

* 缩小字体大小，避免遮挡

**出场动画（镜头外飞入）：**

```typescript
// 从屏幕上方外飞入
tl.fromTo(chars, {
  z: -2000,        // 从镜头远处
  y: -window.innerHeight, // 从屏幕上方外
  opacity: 0,
  rotateX: 45,     // 俯冲角度
}, {
  z: 0,
  y: 0,
  opacity: 1,
  rotateX: 0,
  duration: 1.0,
  ease: 'expo.out',
  stagger: 0.03,
});

// 副标题从下方飞入
tl.fromTo(subtitle, {
  z: -1000,
  y: window.innerHeight,
  opacity: 0,
}, {
  z: 0,
  y: 0,
  opacity: 1,
  duration: 1.2,
  ease: 'power3.out',
}, 0.5);
```

**颜色调整：**

* 主标题：冷白色 `#e0f0ff` + 淡金色描边

* 副标题：淡金色 `#d4a853`

### 2. 删除星云Billboard，添加数码字幕护盾（cherrytree）

**删除：**

* 删除 4 个星云Billboard

* 从 IntroScene.tsx 中移除 nebula 创建代码

**新增数码字幕护盾：**

```typescript
// 在能量护盾上添加流动的二进制/十六进制数码
const digitalRainShader = {
  uniforms: {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
  },
  fragmentShader: `
    // 生成随机数码字符
    float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }
    
    void main() {
      // 网格化UV
      vec2 grid = fract(vUv * 20.0);
      vec2 id = floor(vUv * 20.0);
      
      // 随机数码
      float digit = random(id + floor(uTime * 2.0));
      
      // 垂直流动
      float flow = fract(vUv.y + uTime * 0.1);
      
      // 颜色：淡青色
      vec3 color = vec3(0.2, 0.8, 1.0) * digit * flow;
      
      gl_FragColor = vec4(color, digit * flow * uOpacity);
    }
  `
};
```

### 3. 增强开场速度感（cherrytree + gsap-lenis）

**相机推进优化：**

```typescript
// 更快的初始推进
masterTl.to(cameraRig.position, {
  z: -4.0,
  duration: 2.0,  // 从4秒缩短到2秒
  ease: 'power2.out',
}, 0);

// 添加速度线爆发效果
// 在相机推进时，速度线密度增加
```

**增强速度线：**

* 增加速度线数量

* 添加径向模糊效果

* 相机推进时速度线加速

### 4. 压缩总时长（gsap-lenis）

**时间轴压缩：**

| 元素    | 原时长  | 新时长  | 延迟   |
| ----- | ---- | ---- | ---- |
| 相机推进1 | 4.0s | 2.0s | 0s   |
| 相机推进2 | 5.0s | 2.5s | 2.0s |
| 线条绘制  | 2.0s | 1.5s | 0.3s |
| 线条汇聚  | 1.5s | 1.0s | 2.0s |
| 立方体入场 | 12s  | 6s   | 0s   |
| 字体出场  | 1.5s | 1.0s | 0.5s |

**总时长：从 \~12s 压缩到 \~6-7s**

## 实施步骤

### Step 1: 删除星云Billboard

* 修改 IntroScene.tsx：删除 nebula 创建代码

* 修改 useIntroRenderLoop.ts：删除 nebula 更新代码

### Step 2: 创建数码字幕护盾

* 创建 digitalShieldFactory.ts

* 在 IntroScene.tsx 中集成

* 在 useIntroAnimation.ts 中添加动画

### Step 3: 字体优化

* 修改 BootSequence.tsx：位置、大小、颜色、动画

* 添加从镜头外飞入效果

### Step 4: 压缩时间轴

* 修改 useIntroAnimation.ts：缩短各动画时长

### Step 5: 增强速度感

* 修改 speedLines：增加密度和速度

* 修改相机推进：更快更流畅

## 预期效果

1. **字体**：从屏幕上方远处俯冲飞入，有冲击力
2. **护盾**：带有流动数码字符的科技感护盾
3. **速度感**：开场2秒快速推进，速度线爆发
4. **时长**：总时长控制在6-7秒，节奏紧凑
5. **整体**：更科技感、更紧凑、更有冲击力

