import { useRef, useMemo } from 'react';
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

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const labTheme = profile.labTheme;
  const chapterIndex = useExhibitionStore((s) => s.chapterIndex);

  useMousePosition();
  useLenisScroll();

  const chapters = useMemo(() => [
    { id: 'hero', type: 'hero', theme: labTheme },
    { id: 'about', type: 'method', theme: { ...labTheme, surface: '#f8f4ea', energy: '#ff3f86', scan: '#00b8ff' } },
    ...profile.projects.map((project) => ({ id: project.slug, type: 'project', theme: project.palette })),
    { id: 'skills', type: 'stack', theme: { ...labTheme, surface: '#eef7f3', energy: '#00b8ff', scan: '#59e1a8' } },
    { id: 'contact', type: 'contact', theme: { ...labTheme, surface: '#f3eefc', energy: '#8a63ff', scan: '#00b8ff' } },
  ], [labTheme]);

  const activeTheme = chapters[chapterIndex]?.theme || labTheme;

  useGSAP(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Caption reveal animation
    const panels = gsap.utils.toArray<HTMLElement>('[data-station-caption]');
    panels.forEach((panel) => {
      gsap.fromTo(
        panel,
        { autoAlpha: 0, y: 48 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: panel,
            start: 'top 85%',
            end: 'top 55%',
            scrub: 0.6,
          },
        },
      );
    });

    // Title letter spacing animation
    gsap.utils.toArray<HTMLElement>('[data-split-title]').forEach((title) => {
      gsap.fromTo(
        title,
        { letterSpacing: '0.04em', yPercent: 12, autoAlpha: 0.6 },
        {
          letterSpacing: '0em',
          yPercent: 0,
          autoAlpha: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: title,
            start: 'top 80%',
            end: 'top 50%',
            scrub: 0.7,
          },
        },
      );
    });

    // Art slot scale animation
    gsap.utils.toArray<HTMLElement>('[data-station-line-node]').forEach((node) => {
      gsap.fromTo(
        node,
        { scale: 0.92, autoAlpha: 0.4 },
        {
          scale: 1,
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: node,
            start: 'top 85%',
            end: 'top 45%',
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
