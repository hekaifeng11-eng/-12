# 入场动画深度优化计划 V2

## 问题诊断

### 1. 线条效果问题（"像水管"）

**根本原因：**

* 当前使用 `TubeGeometry` 渲染线条，物理半径过大（0.02-0.06），体积感过强

* Shader 中的发光是基于 Tube 的 UV 坐标（vUv.y 是圆周方向），这种"管道发光"模式看起来像空心水管

* 缺乏 Shopify 参考网站那种"能量丝线"的纤细、锐利感

* 没有实现真正的"尾迹/拖尾"（trail）效果

**Shopify 参考网站特征：**

* 线条极细（几乎像1-2px的线）

* 发光是后期处理（Bloom）产生的光晕，而非几何体本身的粗细

* 有流畅的绘制动画（draw-on effect）

* 线条颜色有渐变（从头部亮白色到尾部淡金色）

* 交织处有能量爆发效果

### 2. 背景问题（"纯黑色"）

**根本原因：**

* 当前背景是 `SphereGeometry(80)` + Shader，但颜色过于单一（深蓝黑色调）

* 缺乏真正的"深空"层次感：星云、银河、不同深度的星场

* dust particles 数量太少（300个），运动幅度小，几乎不可见

* 没有远景、中景、近景的分离

### 3. 开场镜头太空（"推进过程空"）

**根本原因：**

* 相机从 z=-12 推进到 z=2，但场景内容只有5条曲线和一个立方体

* 缺乏"沿途景观"——在相机路径上应该有更多视觉元素

* 没有前景遮挡物来增强深度感和速度感

* 缺乏粒子流、光斑等增强速度感的元素

***

## 优化方案

### 阶段一：线条重构（核心优先级）

#### 1.1 改用 `Line` + `LineMaterial` 或细 Tube + 强 Bloom

**方案A（推荐）：保持Tube但大幅优化**

* 将 Tube 半径缩小到 0.003-0.008（极细）

* 增强 Bloom intensity 到 3.0+，让细线产生强烈光晕

* 修改 Fragment Shader，实现"头部亮、尾部暗"的渐变效果

* 添加真正的尾迹系统：每条线后面跟随一串逐渐衰减的粒子/线段

**方案B（备选）：使用 THREE.Line + 自定义 Shader**

* 使用 `THREE.Line` 配合 `LineBasicMaterial` 或自定义 ShaderMaterial

* 通过 `glLineWidth` 控制粗细（但受WebGL限制，最大通常为1）

* 主要依靠后期 Bloom 产生发光效果

#### 1.2 Shader 重构

```glsl
// 新的线条Fragment Shader核心逻辑：
// 1. 基于曲线进度(vProgress)的颜色渐变
// 2. 头部白色-hot，尾部淡金色-transparent
// 3. 能量脉冲沿曲线传播
// 4. 交织处爆发效果
```

#### 1.3 添加尾迹系统

* 每条主曲线后面跟随 20-50 个"尾迹粒子"

* 尾迹使用 `Points` 或 `InstancedMesh` 实现

* 尾迹颜色从头部金色渐变到透明

* 尾迹有轻微的随机漂移，增加有机感

### 阶段二：背景重构（高优先级）

#### 2.1 多层星场系统

**远景层（最慢移动）：**

* 2000+ 微小星星点

* 极慢的旋转/漂移

* 颜色：冷白色、淡蓝色

**中景层（中等移动）：**

* 500 颗中等亮度星星

* 带有微弱的闪烁动画

* 颜色：暖白色、淡金色

**近景层（较快移动，视差效果）：**

* 100 颗较大、较亮的星星

* 明显的闪烁和颜色变化

* 对鼠标移动有视差反应

#### 2.2 星云效果

* 使用 3-5 个大型 Billboard 平面（始终面向相机）

* 每个 Billboard 使用星云纹理 + Shader

* 星云颜色：淡紫色、淡蓝色、淡金色

* 极慢的旋转和形变动画

#### 2.3 银河/光带

* 在背景球体上添加一个淡淡的银河光带

* 使用 Shader 中的噪声函数生成

* 颜色：淡蓝白色

### 阶段三：开场镜头丰富（中优先级）

#### 3.1 添加前景粒子流

* 相机推进路径上添加"速度线"粒子

* 粒子从屏幕边缘向中心流动

* 增强速度感和方向感

#### 3.2 添加浮动几何碎片

* 在场景中散布 20-30 个小型几何碎片（四面体、八面体）

* 碎片有缓慢的旋转和浮动

* 碎片使用线框材质，带有微弱发光

#### 3.3 添加能量场/网格

* 在场景中添加一个大型线框球体或网格

* 网格随相机推进逐渐显现

* 增强空间感和科技感

#### 3.4 镜头光晕（Lens Flare）

* 在特定角度添加镜头光晕效果

* 增强电影感和视觉冲击力

### 阶段四：交互优化（低优先级）

#### 4.1 鼠标交互增强

* 鼠标移动时，背景星场产生视差效果

* 鼠标悬停时，附近线条亮度增加

* 鼠标拖动时，添加轻微的"惯性"感

***

## 技术实现细节

### 尾迹系统实现

```typescript
// 为每条曲线创建尾迹
function createCurveTrail(curve: THREE.CubicBezierCurve3, count: number = 30): THREE.Points {
  const positions = new Float32Array(count * 3);
  const opacities = new Float32Array(count);
  const sizes = new Float32Array(count);
  
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const point = curve.getPoint(t);
    positions[i * 3] = point.x;
    positions[i * 3 + 1] = point.y;
    positions[i * 3 + 2] = point.z;
    opacities[i] = 1.0 - t; // 头部不透明，尾部透明
    sizes[i] = (1.0 - t) * 0.05 + 0.01;
  }
  
  // ... 创建 Points 和 ShaderMaterial
}
```

### 多层星场实现

```typescript
// 创建三层星场
function createStarField(layer: 'far' | 'mid' | 'near'): THREE.Points {
  const config = {
    far: { count: 2000, size: 0.005, speed: 0.02, color: 0xccccff },
    mid: { count: 500, size: 0.015, speed: 0.05, color: 0xffeecc },
    near: { count: 100, size: 0.03, speed: 0.1, color: 0xffffff },
  };
  // ... 创建 Points
}
```

### 背景Shader优化

```glsl
// 增强版背景Fragment Shader
void main() {
  // 1. 深空基础色（更丰富的色调）
  vec3 deepColor = vec3(0.008, 0.01, 0.025); // 偏蓝的深空
  
  // 2. 多层星云（使用FBM噪声）
  float nebula = fbm(vWorldPosition * 0.05 + uTime * 0.001);
  vec3 nebulaColor = mix(vec3(0.02, 0.01, 0.04), vec3(0.04, 0.02, 0.06), nebula);
  
  // 3. 银河光带
  float galaxy = smoothstep(0.3, 0.0, abs(dot(normalize(vWorldPosition), galaxyPlane)));
  vec3 galaxyColor = vec3(0.06, 0.07, 0.1) * galaxy;
  
  // 4. 多层星星（带闪烁）
  // ...
  
  vec3 finalColor = deepColor + nebulaColor + galaxyColor + starColor;
}
```

***

## 实施顺序

1. **第一步：线条Shader重构**（影响最大）

   * 缩小Tube半径

   * 重写Fragment Shader实现渐变效果

   * 增强Bloom参数

2. **第二步：添加尾迹系统**

   * 为每条曲线添加尾迹粒子

   * 实现尾迹动画

3. **第三步：背景重构**

   * 替换为多层星场

   * 添加星云Billboard

   * 增强背景Shader

4. **第四步：开场镜头丰富**

   * 添加前景粒子流

   * 添加浮动碎片

   * 添加能量网格

5. **第五步：交互优化**

   * 视差效果

   * 悬停高亮

***

## 预期效果

* **线条**：纤细如丝，头部亮白色，尾部渐隐，有流畅的绘制动画和尾迹拖尾

* **背景**：深邃的星空，有层次感，星云飘渺，星星闪烁

* **开场**：相机推进时有速度线、浮动碎片，不感到空旷

* **整体**：电影级的视觉体验，流畅、精致、有深度

