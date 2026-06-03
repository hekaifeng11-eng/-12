export const labTheme = {
  surface: '#f5f5f7',
  ink: '#1a1a2e',
  glass: '#e8e8ed',
  energy: '#ff3f86',
  scan: '#00b8ff',
  warning: '#ffd449',
  fog: '#e0e0e5',
  metal: '#c0c0c8',
};

export const heroTrailImages = [
  '/assets/images/hero-trail/hero-trail-01.jpg',
  '/assets/images/hero-trail/hero-trail-02.jpg',
  '/assets/images/hero-trail/hero-trail-03.jpg',
  '/assets/images/hero-trail/hero-trail-04.jpg',
  '/assets/images/hero-trail/hero-trail-05.jpg',
  '/assets/images/hero-trail/hero-trail-06.jpg',
  '/assets/images/hero-trail/hero-trail-07.jpg',
  '/assets/images/hero-trail/hero-trail-08.jpg',
  '/assets/images/hero-trail/hero-trail-09.jpg',
  '/assets/images/hero-trail/hero-trail-10.jpg',
  '/assets/images/hero-trail/hero-trail-11.jpg',
  '/assets/images/hero-trail/hero-trail-12.jpg',
  '/assets/images/hero-trail/hero-trail-13.jpg',
  '/assets/images/hero-trail/hero-trail-14.jpg',
  '/assets/images/hero-trail/hero-trail-15.jpg',
];

export const projects = [
  {
    slug: 'air-motion',
    title: '超绝空气人物微动感',
    subtitle: 'Z Image Air 空灵感 8K 直出人物图工作流 + 可灵 AI 视频生成',
    description:
      '通过 Z Image Air 工作流生成空灵感 8K 人物图，再使用可灵 AI 赋予人物微动效果，呈现超现实的空气感视觉体验。',
    image: '/assets/images/projects/project-air-motion.jpg',
    video: '/assets/videos/projects/air-motion-preview.mp4',
    tags: ['Z Image Air', '可灵 AI', '8K 人物图', '微动视频'],
    palette: {
      surface: '#f0f4f8',
      ink: '#1a1a2e',
      glass: '#dbe4f0',
      energy: '#00b8ff',
      scan: '#59e1a8',
      warning: '#ff3f86',
      fog: '#d5dde8',
    },
    layoutMode: 'media-right',
    motionMode: 'scan-reveal',
  },
  {
    slug: 'asset-library',
    title: '人物资产库 / GPTImage2',
    subtitle: '利用 GPTImage2 生成，体现紧跟 AI 模型迭代',
    description:
      '使用 GPTImage2 批量生成高质量人物资产，建立可复用的 AI 人物资产库，快速响应不同项目需求。',
    image: '/assets/images/projects/project-asset-library.jpg',
    tags: ['GPTImage2', '资产库', '批量生成', '人物资产'],
    palette: {
      surface: '#f8f5f0',
      ink: '#1a1a2e',
      glass: '#f0e8db',
      energy: '#ffd449',
      scan: '#ff8c42',
      warning: '#ff3f86',
      fog: '#e8e0d5',
    },
    layoutMode: 'media-left',
    motionMode: 'asset-grid',
  },
  {
    slug: 'character-swap',
    title: '燕云人物替换视频',
    subtitle: 'Runninghub 人物替换工作流，融合多个人物替换工作流优点',
    description:
      '基于 Runninghub 人物替换工作流，融合多个工作流优点，实现高质量的人物替换视频效果。',
    image: '/assets/images/projects/project-character-swap.jpg',
    video: '/assets/videos/projects/character-swap-preview.mp4',
    tags: ['Runninghub', '人物替换', '视频合成', '燕云十六声'],
    palette: {
      surface: '#f5f0f8',
      ink: '#1a1a2e',
      glass: '#e8dbf0',
      energy: '#8a63ff',
      scan: '#ff3f86',
      warning: '#00b8ff',
      fog: '#e0d5e8',
    },
    layoutMode: 'media-right',
    motionMode: 'video-swap',
  },
  {
    slug: 'rasengan',
    title: '螺旋丸 / Vibecoding',
    subtitle: '有完整项目代码库，用代码能量核心驱动视觉呈现',
    description:
      'Vibecoding 开发方式构建的螺旋丸特效项目，包含完整代码库，展示代码驱动视觉的能力。',
    image: '/assets/images/projects/project-rasengan.jpg',
    video: '/assets/videos/projects/rasengan-preview.mp4',
    supportImages: ['/assets/images/projects/rasengan-code.jpg'],
    tags: ['Vibecoding', 'Three.js', '特效', '代码驱动'],
    palette: {
      surface: '#f0f8f5',
      ink: '#1a1a2e',
      glass: '#dbf0e8',
      energy: '#59e1a8',
      scan: '#00b8ff',
      warning: '#ffd449',
      fog: '#d5e8e0',
    },
    layoutMode: 'media-left',
    motionMode: 'code-core',
  },
];

export const skills = [
  { category: 'AI 视频生成', items: ['可灵 AI', 'Runway', 'Pika'] },
  { category: 'AI 工作流', items: ['ComfyUI', 'GPTImage2', 'Runninghub'] },
  { category: '前端技术', items: ['Three.js', 'React', 'GSAP', 'Lenis'] },
  { category: '开发方式', items: ['Vibecoding'] },
];

export const contact = {
  xiaohongshu: '小红书 3000 粉丝',
  netease: '网易燕云十六声签约创作者',
};

export const profile = {
  name: '何凯锋',
  role: 'AI 视频创作者 / AI 工作流设计者',
  bio: '大二在读，非科班自学，持续追踪 AI 模型迭代',
  social: {
    xiaohongshu: '小红书 3000 粉丝',
    netease: '网易燕云十六声签约创作者',
  },
  avatar: '/assets/images/avatar/avatar.jpg',
  heroTrailImages,
  labTheme,
  projects,
  skills,
  contact,
};

export default profile;
