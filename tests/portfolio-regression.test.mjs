import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const profileSource = await readFile(new URL('../src/data/profile.ts', import.meta.url), 'utf8');
const appSource = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const worldSource = await readFile(new URL('../src/components/world/ExhibitionWorld.tsx', import.meta.url), 'utf8');
const textSource = await readFile(new URL('../src/components/text/TextLayer.tsx', import.meta.url), 'utf8');
const introSource = await readFile(new URL('../src/components/intro/BootSequence.tsx', import.meta.url), 'utf8');
const cssSource = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
const heroTrailSource = await readFile(new URL('../src/components/hero/HeroImageTrail.tsx', import.meta.url), 'utf8');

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

// Package dependencies
assert.ok(pkg.dependencies.gsap, 'GSAP is required for timeline-directed scene changes');
assert.ok(pkg.dependencies['@gsap/react'], '@gsap/react is required for React-safe intro and scroll timelines');
assert.ok(pkg.dependencies.lenis, 'Lenis is required for smooth wheel pacing');
assert.ok(pkg.dependencies['@react-three/fiber'], 'React Three Fiber is required for the immersive lab scene');
assert.ok(pkg.dependencies.three, 'Three.js is required for shader and proximity effects');
assert.ok(pkg.dependencies['@react-three/postprocessing'], 'postprocessing is required for high-end bloom/vignette lab optics');
assert.ok(pkg.dependencies.zustand, 'Zustand is required for scene state management');

// App structure
assert.match(appSource, /ExhibitionWorld/, 'App should render the Three.js exhibition world');
assert.match(appSource, /TextLayer/, 'App should render synchronized text layer');
assert.match(appSource, /BootSequence/, 'App should render a strong lab startup entry animation');
assert.match(appSource, /useMousePosition/, 'App should use mouse position hook');
assert.match(appSource, /useLenisScroll/, 'App should drive the portfolio with Lenis smooth scrolling');
assert.match(appSource, /labTheme/, 'App should consume labTheme rather than old galleryTheme');
assert.match(appSource, /HeroImageTrail/, 'App should render Hero image trail');

// Component composition
for (const componentName of ['ExhibitionHall', 'ProximityField', 'PostFX', 'HeroImageTrail', 'ProjectShowcase', 'ProjectMediaPlane']) {
  assert.match(allSource, new RegExp(componentName), `ExhibitionWorld should compose ${componentName}`);
}

// World store usage
assert.match(worldSource, /useExhibitionStore/, 'ExhibitionWorld should use zustand store for scroll sync');

// Shader features
assert.match(allSource, /uScanProgress/, 'project shader should expose scroll-driven scan progress');
assert.match(allSource, /uProximity/, 'project shader should react to pointer proximity');
assert.match(allSource, /coverUv/, 'image shader should cover/crop images by aspect ratio instead of stretching them');

// TextLayer structure
assert.match(textSource, /station-caption/, 'TextLayer should use station captions instead of blocking cards');
assert.doesNotMatch(textSource, /copy-card/, 'TextLayer should not use blocking copy-card overlays');
assert.doesNotMatch(cssSource, /copy-card/, 'CSS should not keep old copy-card overlay styling');

// Hero trail zone (region-based, not global)
assert.match(heroTrailSource, /data-trail-zone/, 'HeroImageTrail should only trigger inside trail zone');
assert.match(heroTrailSource, /isInZone/, 'HeroImageTrail should track zone entry/exit');
assert.doesNotMatch(heroTrailSource, /window\.addEventListener\('mousemove'/, 'HeroImageTrail should not use global mousemove');

// Profile theme
assert.match(profileSource, /labTheme/, 'profile should define the shared AI imaging lab theme');
for (const visualKey of ['surface:', 'glass:', 'energy:', 'scan:', 'warning:', 'fog:']) {
  assert.match(profileSource, new RegExp(visualKey), `profile should include ${visualKey}`);
}

// BootSequence
assert.match(introSource, /BootSequence/, 'BootSequence should render a boot sequence');
assert.match(introSource, /IntroScene/, 'BootSequence should use IntroScene');
assert.match(introSource, /BU-ER/, 'BootSequence should show BU-ER title');
assert.match(introSource, /Yang SAN/, 'BootSequence should show Yang SAN subtitle');

// Mouse/cursor
assert.match(allSource, /useMousePosition/, 'cursor layer should behave like a camera/proximity field');
assert.match(allSource, /--lab-focus-x/, 'cursor layer should publish lab focus coordinates');

// Old code removal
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

// Content verification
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
];

for (const text of requiredContent) {
  assert.match(profileSource, new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `profile content should include ${text}`);
}

// Assets path migration
assert.match(profileSource, /\/assets\/images\/avatar\/avatar\.jpg/, 'avatar should use /assets/ path');
assert.match(profileSource, /\/assets\/images\/hero-trail\/hero-trail-01\.jpg/, 'hero trail should use /assets/ path');
assert.match(profileSource, /\/assets\/images\/projects\/project-air-motion\.jpg/, 'project images should use /assets/ path');
assert.match(profileSource, /\/assets\/videos\/projects\/air-motion-preview\.mp4/, 'project videos should use /assets/ path');

// 15 hero trail images
assert.match(profileSource, /heroTrailImages\s*=\s*\[/, 'profile should define heroTrailImages array');
const trailMatches = profileSource.match(/hero-trail-\d+\.jpg/g);
assert.ok(trailMatches && trailMatches.length >= 15, `profile should have at least 15 hero trail images, found ${trailMatches?.length || 0}`);

// Project differentiation
assert.match(profileSource, /layoutMode/, 'projects should have layoutMode for alternating layout');
assert.match(profileSource, /motionMode/, 'projects should have motionMode for differentiated effects');
assert.match(profileSource, /description/, 'projects should have description field');
assert.match(profileSource, /tags/, 'projects should have tags field');

// HeroImageTrail in App
assert.match(appSource, /HeroImageTrail/, 'App should include HeroImageTrail component');

// ProjectShowcase in World
assert.match(worldSource, /ProjectShowcase/, 'ExhibitionWorld should include ProjectShowcase');

// Asset existence check
const assetPaths = [
  'assets/images/avatar/avatar.jpg',
  'assets/images/hero-trail/hero-trail-01.jpg',
  'assets/images/hero-trail/hero-trail-15.jpg',
  'assets/images/projects/project-air-motion.jpg',
  'assets/images/projects/project-asset-library.jpg',
  'assets/images/projects/project-character-swap.jpg',
  'assets/images/projects/project-rasengan.jpg',
  'assets/images/projects/rasengan-code.jpg',
  'assets/videos/projects/air-motion-preview.mp4',
  'assets/videos/projects/character-swap-preview.mp4',
  'assets/videos/projects/rasengan-preview.mp4',
];

for (const assetPath of assetPaths) {
  try {
    await access(new URL(`../public/${assetPath}`, import.meta.url));
  } catch {
    assert.fail(`Asset should exist: ${assetPath}`);
  }
}

console.log('portfolio Pro 4.0 regression checks passed');
