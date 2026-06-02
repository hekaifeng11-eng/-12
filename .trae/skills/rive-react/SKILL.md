---
name: "rive-react"
description: "Rive 矢量动画 React 集成。提供高性能矢量动画、交互式状态机和运行时控制。当用户需要矢量动画、交互式图标、Lottie 替代方案或状态机动画时调用。"
---

# Rive React Skill

## 核心能力
- **@rive-app/react-canvas**: Rive 运行时 React 组件
- 高性能矢量动画（比 Lottie 更快更小）
- 状态机（State Machine）支持交互
- 运行时控制播放、暂停、跳转

## 安装

```bash
npm install @rive-app/react-canvas
```

## 基础用法

### Rive 组件

```tsx
import { useRive, useStateMachineInput } from '@rive-app/react-canvas';

function RiveAnimation() {
  const { rive, RiveComponent } = useRive({
    src: '/animations/hero.riv',
    stateMachines: 'State Machine 1',
    autoplay: true,
  });

  // 获取状态机输入
  const hoverInput = useStateMachineInput(
    rive,
    'State Machine 1',
    'isHover'
  );

  return (
    <div
      onMouseEnter={() => hoverInput && (hoverInput.value = true)}
      onMouseLeave={() => hoverInput && (hoverInput.value = false)}
    >
      <RiveComponent style={{ width: 400, height: 400 }} />
    </div>
  );
}
```

### 手动控制

```tsx
import { useRive } from '@rive-app/react-canvas';

function ControlledRive() {
  const { rive, RiveComponent } = useRive({
    src: '/animations/loading.riv',
    animations: 'Loading',
  });

  const play = () => rive?.play();
  const pause = () => rive?.pause();
  const stop = () => rive?.stop();

  return (
    <div>
      <RiveComponent />
      <button onClick={play}>Play</button>
      <button onClick={pause}>Pause</button>
      <button onClick={stop}>Stop</button>
    </div>
  );
}
```

### 响应式尺寸

```tsx
function ResponsiveRive() {
  const { RiveComponent } = useRive({
    src: '/animations/icon.riv',
    stateMachines: 'Interactive',
  });

  return (
    <RiveComponent
      style={{ width: '100%', height: '100%' }}
      fitLayout={true}
    />
  );
}
```

## Rive 与 Three.js 对比

| 特性 | Rive | Three.js |
|------|------|----------|
| 文件格式 | .riv | - |
| 矢量/位图 | 矢量 | 位图/3D |
| 文件大小 | 极小 | 较大 |
| 交互性 | 状态机 | 手动编码 |
| 适用场景 | UI 动画、图标 | 3D 场景、粒子 |
| 性能 | 极高 | 高 |

## 注意事项

- Rive 文件需使用 Rive 编辑器创建
- 免费版有功能限制
- 状态机名称需与编辑器中一致
- 建议使用 `fitLayout` 实现响应式

## 替代方案

如果项目需要程序化动画而非预制作动画：
- 使用 **Three.js + GSAP** 替代
- 使用 **CSS 动画** 替代简单效果
- 使用 **Lottie** 替代（文件较大但工具链成熟）
