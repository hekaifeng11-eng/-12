import { useRef, useMemo, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import ExhibitionWorld from './components/world/ExhibitionWorld';
import TextLayer from './components/text/TextLayer';
import BootSequence from './components/intro/BootSequence';
import HeroImageTrail from './components/hero/HeroImageTrail';
import { useMousePosition } from './hooks/useMousePosition';
import { useLenisScroll } from './hooks/useLenisScroll';
import { useExhibitionStore } from './stores/exhibitionStore';
import profile from './data/profile';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const sectionTheme = (theme: Record<string, string>, overrides: Record<string, string> = {}) => ({
  ...theme,
  ...overrides,
});

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const labTheme = profile.labTheme;
  const chapterIndex = useExhibitionStore((s) => s.chapterIndex);

  useMousePosition();
  useLenisScroll();

  const chapters = useMemo(() => [
    { id: 'hero', type: 'hero', theme: labTheme },
    { id: 'about', type: 'method', theme: sectionTheme(labTheme, { surface: '#f8f4ea', energy: '#ff3f86', scan: '#00b8ff', warning: '#ffd449' }) },
    ...profile.projects.map((project) => ({ id: project.slug, type: 'project', theme: project.palette })),
    { id: 'skills', type: 'stack', theme: sectionTheme(labTheme, { surface: '#eef7f3', energy: '#00b8ff', scan: '#59e1a8', warning: '#ff3f86' }) },
    { id: 'contact', type: 'contact', theme: sectionTheme(labTheme, { surface: '#f3eefc', energy: '#8a63ff', scan: '#00b8ff', warning: '#ffd449' }) },
  ], [labTheme]);

  const activeTheme = chapters[chapterIndex]?.theme || labTheme;

  const handleSmoothScroll = useCallback(({ progress }: { progress: number }) => {
    useExhibitionStore.getState().setScrollProgress(progress || 0);
    ScrollTrigger.update();
  }, []);

  useGSAP(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const panels = gsap.utils.toArray<HTMLElement>('[data-station-caption]');
    panels.forEach((panel) => {
      gsap.fromTo(
        panel,
        { autoAlpha: 0, y: 68, rotateX: -10, filter: 'blur(16px)', clipPath: 'inset(0 0 42% 0)' },
        {
          autoAlpha: 1,
          y: 0,
          rotateX: 0,
          filter: 'blur(0px)',
          clipPath: 'inset(0 0 0% 0)',
          duration: 1.1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: panel,
            start: 'top 84%',
            end: 'top 44%',
            scrub: 0.75,
          },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>('[data-split-title]').forEach((title) => {
      gsap.fromTo(
        title,
        { letterSpacing: '0.06em', yPercent: 18 },
        {
          letterSpacing: '0em',
          yPercent: 0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: title,
            start: 'top 82%',
            end: 'top 48%',
            scrub: 0.85,
          },
        },
      );
    });

    gsap.utils.toArray<HTMLElement>('[data-station-line-node]').forEach((node) => {
      gsap.fromTo(
        node,
        { scale: 0.54, autoAlpha: 0.35 },
        {
          scale: 1,
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: node,
            start: 'top 80%',
            end: 'top 42%',
            scrub: true,
          },
        },
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach((item) => item.kill());
    };
  }, { scope: rootRef });

  return (
    <div
      ref={rootRef}
      className="portfolio-shell"
      style={{
        '--theme-surface': activeTheme.surface || labTheme.surface,
        '--theme-ink': activeTheme.ink || labTheme.ink,
        '--theme-glass': activeTheme.glass || labTheme.glass,
        '--theme-energy': activeTheme.energy || labTheme.energy,
        '--theme-scan': activeTheme.scan || labTheme.scan,
        '--theme-warning': activeTheme.warning || labTheme.warning,
        '--theme-fog': activeTheme.fog || labTheme.fog,
      } as React.CSSProperties}
    >
      <ExhibitionWorld />
      <TextLayer ref={scrollRef} />
      <HeroImageTrail />
      <BootSequence />
    </div>
  );
}
