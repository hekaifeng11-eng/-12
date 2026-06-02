---
name: "skill-router"
description: "Project-aware skill router that analyzes the codebase and recommends relevant skills from the local skill library. Invoke at the START of EVERY task to discover applicable skills for the current project context."
---

# Skill Router

## Purpose

Before working on any task, analyze the project structure, dependencies, and existing code to identify which skills from the local `.trae/skills/` library are relevant. Then load and apply those skills to produce higher-quality output.

## When to Invoke

**CRITICAL: Invoke this skill at the beginning of EVERY new task or conversation.**

- Starting a new feature
- Refactoring existing code
- Debugging issues
- Optimizing performance
- Adding animations or visual effects
- Any code modification task

## How to Use

### Step 1: Scan Project Context

Read the following to understand the project:

```
1. package.json → dependencies, scripts, tech stack
2. Directory structure (src/components, src/hooks, etc.)
3. Key config files (vite.config.js, tsconfig.json, tailwind.config)
4. Existing code patterns in related files
```

### Step 2: Read Local Skill Library

List all available skills:

```bash
ls .trae/skills/
```

Read each SKILL.md frontmatter to understand capabilities:

```
.skills/
├── gsap-lenis/              → GSAP + Lenis 动画引擎
├── r3f-drei/                → React Three Fiber + Drei
├── postprocessing/          → Bloom, 色差, 噪点等后处理
├── rive-react/              → Rive 矢量动画
├── gsap-macbook-landing/    → Apple 风格 3D 滚动产品页
├── capsule/                 → Awwwards 获奖站克隆
├── gentlerain-clone/        → Canvas Hero + 滚动叙事
├── react-threejs-portfolio/ → 3D 个人作品集
├── cherrytree/              → Three.js + Shader 高级交互
├── awwwards-portfolio/      → 3D Hero + clip-path + typewriter
├── priyanshu-portfolio/     → 帧序列 + 磁性鼠标 + 线框隧道
├── portfolio-lou/           → 帧序列播放器 + TextScramble + DecalGeometry
├── arnaud-rocca/            → 可复用 GSAP effects + 流体 WebGL
├── theycallmegiulio/        → Perlin 噪声转场 + RGB 分裂 + 音效
├── 4wide/                   → 弯曲扭曲 + 视差 + 焦点模式
├── stringtune/              → 声明式属性动画系统
└── r3f-scroll-rig/          → DOM/WebGL 滚动同步
```

### Step 3: Match Skills to Project

Map project characteristics to skills:

| If project uses... | Then load skill... |
|---|---|
| `gsap` in package.json | `gsap-lenis` |
| `lenis` in package.json | `gsap-lenis` |
| `three` or `@react-three/fiber` | `r3f-drei` |
| `@react-three/drei` | `r3f-drei` |
| `@react-three/postprocessing` | `postprocessing` |
| `postprocessing` | `postprocessing` |
| `@rive-app/react-canvas` | `rive-react` |
| `@14islands/r3f-scroll-rig` | `r3f-scroll-rig` |
| `@fiddle-digital/string-tune` | `stringtune` |
| 3D product showcase | `gsap-macbook-landing` |
| Luxury/Awwwards style | `capsule` |
| Canvas particles, no framework | `gentlerain-clone` |
| Portfolio with 3D elements | `react-threejs-portfolio` |
| Custom shaders, GLSL | `cherrytree` |
| Scroll-driven 3D animations | `gsap-macbook-landing` + `r3f-drei` |
| 3D text, curves, tubes | `r3f-drei` |
| Bloom glow, visual effects | `postprocessing` + `cherrytree` |
| 3D Hero with planet | `awwwards-portfolio` |
| Image sequence scroll | `priyanshu-portfolio` |
| Frame canvas player | `portfolio-lou` |
| Reusable animation system | `arnaud-rocca` |
| Cinematic transitions | `theycallmegiulio` |
| Curved distortion | `4wide` |
| Declarative animations | `stringtune` |
| DOM/WebGL sync | `r3f-scroll-rig` |

### Step 4: Load Matched Skills

For each matched skill, read its full SKILL.md and apply its patterns:

```
Read: .trae/skills/<skill-name>/SKILL.md
Apply: Code patterns, best practices, API examples from the skill
```

### Step 5: Cross-Reference for Optimization

When multiple skills match, combine their insights:

**Example: 3D Portfolio with GSAP + Lenis**
- From `gsap-lenis`: Timeline编排, ScrollTrigger配置
- From `r3f-drei`: Canvas设置, useFrame动画, Drei组件
- From `postprocessing`: Bloom发光效果
- From `react-threejs-portfolio`: Scroll Lock机制, 页面转场

## Decision Matrix

### Animation Type → Skill

| Need | Primary Skill | Secondary Skill |
|------|--------------|-----------------|
| 入场动画 (intro/boot) | `gsap-lenis` | `cherrytree` |
| 滚动驱动动画 | `gsap-lenis` | `gsap-macbook-landing` |
| 3D 场景搭建 | `r3f-drei` | - |
| 发光/后处理效果 | `postprocessing` | `cherrytree` |
| 粒子系统 | `cherrytree` | `gentlerain-clone` |
| 文字拆分动画 | `gsap-lenis` | `capsule` |
| 页面转场 | `react-threejs-portfolio` | `capsule` |
| 鼠标交互 | `cherrytree` | `react-threejs-portfolio` |
| 产品展示页 | `gsap-macbook-landing` | `capsule` |
| 作品集网站 | `react-threejs-portfolio` | `capsule` |
| 奢华感设计 | `capsule` | - |
| 轻量级滚动 | `gentlerain-clone` | `gsap-lenis` |
| Shader特效 | `cherrytree` | `postprocessing` |
| Rive动画 | `rive-react` | - |
| 3D Hero + clip-path | `awwwards-portfolio` | `r3f-drei` |
| 帧序列滚动 | `priyanshu-portfolio` | `portfolio-lou` |
| 磁性鼠标 | `priyanshu-portfolio` | `stringtune` |
| TextScramble | `portfolio-lou` | `arnaud-rocca` |
| DecalGeometry | `portfolio-lou` | `r3f-drei` |
| 可复用 effects | `arnaud-rocca` | `gsap-lenis` |
| 流体 WebGL | `arnaud-rocca` | `cherrytree` |
| 噪声转场 | `theycallmegiulio` | `cherrytree` |
| RGB 分裂 | `theycallmegiulio` | `4wide` |
| 音效集成 | `theycallmegiulio` | - |
| 弯曲扭曲 | `4wide` | `cherrytree` |
| 视差效果 | `4wide` | `stringtune` |
| 焦点模式 | `4wide` | `react-threejs-portfolio` |
| 声明式动画 | `stringtune` | - |
| DOM/WebGL 同步 | `r3f-scroll-rig` | `r3f-drei` |

### Project Type → Skill Set

| Project Type | Recommended Skills |
|-------------|-------------------|
| 3D 产品展示页 | `r3f-drei`, `gsap-macbook-landing`, `postprocessing` |
| 个人作品集 | `react-threejs-portfolio`, `gsap-lenis`, `capsule` |
| 品牌体验页 | `capsule`, `cherrytree`, `postprocessing` |
| 营销落地页 | `gentlerain-clone`, `gsap-lenis`, `capsule` |
| 数据可视化 | `cherrytree`, `r3f-drei` |
| 游戏/交互体验 | `cherrytree`, `r3f-drei`, `postprocessing` |
| Awwwards 级作品集 | `awwwards-portfolio`, `priyanshu-portfolio`, `portfolio-lou` |
| 编辑式作品集 | `portfolio-lou`, `arnaud-rocca`, `gsap-lenis` |
| 沉浸式体验 | `theycallmegiulio`, `4wide`, `cherrytree` |
| 创意工作室 | `4wide`, `stringtune`, `capsule` |
| DOM+WebGL 混合 | `r3f-scroll-rig`, `r3f-drei`, `gsap-lenis` |

## Example Workflow

**User Request**: "优化我的 3D 入场动画，添加发光效果和粒子"

1. **Scan**: Read package.json → found `three`, `gsap`, `@react-three/postprocessing`
2. **Match**: 
   - `three` + `@react-three/fiber` → `r3f-drei`
   - `gsap` → `gsap-lenis`
   - `@react-three/postprocessing` → `postprocessing`
   - Need particles + shaders → `cherrytree`
3. **Load**: Read all 4 skill files
4. **Apply**:
   - From `r3f-drei`: Use `useFrame`, `Float`, proper Canvas config
   - From `gsap-lenis`: Timeline编排, 缓动函数
   - From `postprocessing`: Bloom配置, EffectComposer
   - From `cherrytree`: 粒子系统, ShaderMaterial
5. **Output**: Optimized code combining all skill insights

## Important Rules

1. **Always scan first**: Never assume you know the project without reading package.json
2. **Read skill content**: Don't just match by name, read the actual SKILL.md content
3. **Combine insights**: Multiple skills often apply to the same task
4. **Respect project conventions**: Match existing code style, don't force alien patterns
5. **Check dependencies**: Only recommend skills for libraries already installed
6. **Suggest additions**: If a skill references a missing dependency, suggest installing it

## Skill Library Maintenance

When creating new skills, ensure they:
- Have clear `description` with trigger keywords
- Include practical code examples
- List specific use cases
- Reference the libraries they apply to

This makes the router's matching more accurate.
