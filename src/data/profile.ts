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
  '/images/hero-trail-01.jpg',
  '/images/hero-trail-02.jpg',
  '/images/hero-trail-03.jpg',
  '/images/hero-trail-04.jpg',
  '/images/hero-trail-05.jpg',
  '/images/hero-trail-06.jpg',
  '/images/hero-trail-07.jpg',
  '/images/hero-trail-08.jpg',
  '/images/hero-trail-09.jpg',
  '/images/hero-trail-10.jpg',
  '/images/hero-trail-11.jpg',
  '/images/hero-trail-12.jpg',
];

export const projects = [
  {
    slug: 'air-motion',
    title: '超绝空气人物微动感',
    subtitle: 'Z Image Air 空灵感 8K 直出人物图工作流 + 可灵 AI 视频生成',
    image: '/images/ziran-character.jpg',
    video: '/videos/air-motion-preview.mp4',
    palette: {
      surface: '#f0f4f8',
      ink: '#1a1a2e',
      glass: '#dbe4f0',
      energy: '#00b8ff',
      scan: '#59e1a8',
      warning: '#ff3f86',
      fog: '#d5dde8',
    },
  },
  {
    slug: 'asset-library',
    title: '人物资产库 / GPTImage2',
    subtitle: '利用 GPTImage2 生成，体现紧跟 AI 模型迭代',
    image: '/images/jianlai-assets.jpg',
    palette: {
      surface: '#f8f5f0',
      ink: '#1a1a2e',
      glass: '#f0e8db',
      energy: '#ffd449',
      scan: '#ff8c42',
      warning: '#ff3f86',
      fog: '#e8e0d5',
    },
  },
  {
    slug: 'character-swap',
    title: '燕云人物替换视频',
    subtitle: 'Runninghub 人物替换工作流，融合多个人物替换工作流优点',
    image: '/images/yanyun-swap.jpg',
    video: '/videos/character-swap-preview.mp4',
    palette: {
      surface: '#f5f0f8',
      ink: '#1a1a2e',
      glass: '#e8dbf0',
      energy: '#8a63ff',
      scan: '#ff3f86',
      warning: '#00b8ff',
      fog: '#e0d5e8',
    },
  },
  {
    slug: 'rasengan',
    title: '螺旋丸 / Vibecoding',
    subtitle: '有完整项目代码库，用代码能量核心驱动视觉呈现',
    image: '/images/project-rasengan.jpg',
    palette: {
      surface: '#f0f8f5',
      ink: '#1a1a2e',
      glass: '#dbf0e8',
      energy: '#59e1a8',
      scan: '#00b8ff',
      warning: '#ffd449',
      fog: '#d5e8e0',
    },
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
  avatar: '/images/avatar.jpg',
  heroTrailImages,
  labTheme,
  projects,
  skills,
  contact,
};

export default profile;
