import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const profileSource = await readFile(new URL('../src/data/profile.ts', import.meta.url), 'utf8');
const appSource = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const worldSource = await readFile(new URL('../src/components/world/ExhibitionWorld.tsx', import.meta.url), 'utf8');
const textSource = await readFile(new URL('../src/components/text/TextLayer.tsx', import.meta.url), 'utf8');
const introSource = await readFile(new URL('../src/components/intro/BootSequence.tsx', import.meta.url), 'utf8');
const cssSource = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');

async function readSrcTree(dirUrl) {
  const entries = await readdir(dirUrl, { withFileTypes: true });
  const chunks = [];

  for (const entry of entries) {
    const child = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, dirUrl);
    if (entry.isDirectory()) {
      chunks.push(await readSrcTree(child));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx') || entry.name.endsWith('.css')) {
      chunks.push(await readFile(child, 'utf8'));
    }
  }

  return chunks.join('\n');
}

const allSource = await readSrcTree(new URL('../src/', import.meta.url));

assert.ok(pkg.dependencies.gsap, 'GSAP is required for timeline-directed scene changes');
assert.ok(pkg.dependencies['@gsap/react'], '@gsap/react is required for React-safe intro and scroll timelines');
assert.ok(pkg.dependencies.lenis, 'Lenis is required for smooth wheel pacing');
assert.ok(pkg.dependencies['@react-three/fiber'], 'React Three Fiber is required for the immersive lab scene');
assert.ok(pkg.dependencies.three, 'Three.js is required for shader and proximity effects');
assert.ok(pkg.dependencies['@react-three/postprocessing'], 'postprocessing is required for high-end bloom/vignette lab optics');
assert.ok(pkg.dependencies.zustand, 'Zustand is required for scene state management');

assert.match(appSource, /ExhibitionWorld/, 'App should render the Three.js exhibition world');
assert.match(appSource, /TextLayer/, 'App should render synchronized text layer');
assert.match(appSource, /BootSequence/, 'App should render a strong lab startup entry animation');
assert.match(appSource, /useMousePosition/, 'App should use mouse position hook');
assert.match(appSource, /useLenisScroll/, 'App should drive the portfolio with Lenis smooth scrolling');
assert.match(appSource, /labTheme/, 'App should consume labTheme rather than old galleryTheme');
assert.match(appSource, /HeroImageTrail/, 'App should render Hero image trail');

for (const componentName of ['ExhibitionHall', 'GenerationConsole', 'GlassGate', 'ChapterAirMotion', 'ChapterAssetMatrix', 'ChapterSwapAlign', 'ChapterCodeCore', 'ProximityField', 'PostFX', 'HeroImageTrail', 'MediaStage', 'MediaPlane']) {
  assert.match(allSource, new RegExp(componentName), `ExhibitionWorld should compose ${componentName}`);
}

assert.match(worldSource, /useExhibitionStore/, 'ExhibitionWorld should use zustand store for scroll sync');
assert.match(allSource, /uScanProgress/, 'project shader should expose scroll-driven scan progress');
assert.match(allSource, /uProximity/, 'project shader should react to pointer proximity');
assert.match(allSource, /coverUv/, 'image shader should cover/crop images by aspect ratio instead of stretching them');
assert.match(allSource, /scroll-event/, 'WebGL devices should react to explicit station scroll events');

assert.match(textSource, /station-caption/, 'TextLayer should use station captions instead of blocking cards');
assert.match(textSource, /station-line/, 'TextLayer should keep a continuous narrative line');
assert.doesNotMatch(textSource, /copy-card/, 'TextLayer should not use blocking copy-card overlays');
assert.doesNotMatch(cssSource, /copy-card/, 'CSS should not keep old copy-card overlay styling');

assert.match(profileSource, /labTheme/, 'profile should define the shared AI imaging lab theme');
for (const visualKey of ['surface:', 'glass:', 'energy:', 'scan:', 'warning:', 'fog:']) {
  assert.match(profileSource, new RegExp(visualKey), `profile should include ${visualKey}`);
}

assert.match(introSource, /BootSequence/, 'BootSequence should render a boot sequence');
assert.match(introSource, /IntroScene/, 'BootSequence should use IntroScene');
assert.match(introSource, /BU-ER/, 'BootSequence should show BU-ER title');
assert.match(introSource, /Yang SAN/, 'BootSequence should show Yang SAN subtitle');
assert.match(allSource, /useMousePosition/, 'cursor layer should behave like a camera/proximity field');
assert.match(allSource, /--lab-focus-x/, 'cursor layer should publish lab focus coordinates');

assert.doesNotMatch(allSource, /CandyGalleryWorld/, 'old candy gallery world must be removed');
assert.doesNotMatch(allSource, /generation-shard/, 'old generation shard intro must be removed');
assert.doesNotMatch(allSource, /galleryTheme/, 'old galleryTheme data model must be removed');
assert.doesNotMatch(allSource, /Dopamine Candy/i, 'cheap full-site dopamine naming must be removed');
assert.doesNotMatch(allSource, /candy-/i, 'cheap candy token naming must be removed');
assert.doesNotMatch(appSource + worldSource + cssSource, /#292919/i, 'old dark green palette should stay removed');
assert.doesNotMatch(allSource, /pos\.z \+= wave/, 'project images should not use obvious wave geometry distortion');
assert.doesNotMatch(allSource, /float displacement/, 'project images should not use constant sine displacement that makes images look wavy');
assert.doesNotMatch(allSource, /Particles/, 'old particle-dot concept should be removed');
assert.doesNotMatch(allSource, /pointsMaterial/, 'the site should not rely on particle-dot visuals');

const requiredContent = [
  '何凯锋',
  'Z Image Air',
  '空灵感 8K',
  '可灵 AI',
  'GPTImage2',
  'Runninghub',
  '人物替换',
  '螺旋丸',
  '完整项目代码库',
  '小红书 3000 粉丝',
  '网易燕云十六声签约创作者',
  '/images/avatar.jpg',
  '/images/ziran-character.jpg',
  '/images/jianlai-assets.jpg',
  '/images/yanyun-swap.jpg',
  '/images/project-rasengan.jpg',
  'heroTrailImages',
];

for (const text of requiredContent) {
  assert.match(profileSource, new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `profile content should include ${text}`);
}

assert.match(profileSource, /heroTrailImages\s*=\s*\[/, 'profile should define heroTrailImages array');
assert.match(appSource, /HeroImageTrail/, 'App should include HeroImageTrail component');
assert.match(allSource, /MediaStage/, 'should include MediaStage for project WebGL display');
assert.match(allSource, /MediaPlane/, 'should include MediaPlane for media panels');

console.log('portfolio Pro 4.0 regression checks passed');
