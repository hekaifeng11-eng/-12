# 超现实 AI 影像互动展览 — 技术架构文档

## 1. 架构设计

```mermaid
flowchart TD
    subgraph Frontend
        A[App.tsx] --> B[SceneDirector]
        B --> C[ExhibitionWorld]
        B --> D[TextLayer]
        B --> E[InteractionLens]
        C --> F[ChapterScene x4]
        C --> G[PostProcessing]
        E --> H[CameraRig]
        E --> I[MaterialRefract]
    end
    subgraph Data
        J[profile.ts]
        K[exhibition-data.ts]
    end
    A --> J
    B --> K
```

## 2. 技术栈

- **框架**：React 18 + Vite 6
- **3D**：Three.js 0.170 + @react-three/fiber 8.17 + @react-three/drei 9.114
- **后处理**：@react-three/postprocessing 2.19
- **动画**：GSAP 3.15 + ScrollTrigger + @gsap/react
- **平滑滚动**：Lenis 1.3
- **样式**：Tailwind CSS 4
- **状态**：Zustand（轻量场景状态）

## 3. 目录结构

```
src/
  components/
    director/          # SceneDirector 核心
      SceneDirector.tsx
      useScrollTimeline.ts
    world/             # 3D 展览世界
      ExhibitionWorld.tsx
      ExhibitionHall.tsx
      GlassInstallation.tsx
      LightRail.tsx
    chapters/          # 各章节场景
      ChapterAirMotion.tsx
      ChapterAssetMatrix.tsx
      ChapterSwapAlign.tsx
      ChapterCodeCore.tsx
    lens/              # 交互镜头
      InteractionLens.tsx
      CameraRig.tsx
      ProximityField.tsx
    text/              # 文字层
      TextLayer.tsx
      StationLabel.tsx
      ExhibitionSign.tsx
    intro/             # 开场
      BootSequence.tsx
      GlassCurtain.tsx
  hooks/
    useLenis.ts
    useMousePosition.ts
    useChapterProgress.ts
  stores/
    exhibitionStore.ts
  data/
    profile.ts
    exhibition.ts
  shaders/
    imageReveal.frag
    glassRefraction.vert
    energyCore.frag
  App.tsx
  main.tsx
  index.css
```

## 4. 关键设计决策

1. **不用 r3f-scroll-rig**：改为直接使用 Lenis + GSAP ScrollTrigger 控制滚动时间线，Three.js 场景通过 useFrame 读取滚动进度。更可控，减少耦合。
2. **不用 Framer Motion**：统一用 GSAP，ScrollTrigger 与 Three.js 动画同步更精确。
3. **场景切换**：每个章节是一个独立的 R3F `<group>`，通过滚动进度控制 visibility 和 transform，而非页面跳转。
4. **鼠标交互**：全局 mouse position 通过 Zustand store 共享，Three.js 组件订阅读取。
5. **移动端降级**：通过 `useMediaQuery` 检测，移动端禁用复杂 shader，改用 CSS 动画。
