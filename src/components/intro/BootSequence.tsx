import { useRef, useEffect, useState, useCallback } from 'react';
import gsap from 'gsap';
import { useExhibitionStore } from '../../stores/exhibitionStore';
import IntroScene from './IntroScene';

export default function BootSequence() {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const clickPromptRef = useRef<HTMLDivElement>(null);
  const [showScene, setShowScene] = useState(true);
  const [canClick, setCanClick] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const setBooted = useExhibitionStore((s) => s.setBooted);

  const handleTransition = useCallback(() => {
    if (!canClick || isTransitioning) return;
    setIsTransitioning(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setShowScene(false);
        setBooted(true);
      },
    });

    // Creative transition: everything explodes outward and fades
    if (textRef.current) {
      tl.to(
        textRef.current,
        {
          scale: 1.5,
          opacity: 0,
          filter: 'blur(20px)',
          duration: 0.8,
          ease: 'power3.in',
        },
        0
      );
    }

    if (clickPromptRef.current) {
      tl.to(
        clickPromptRef.current,
        {
          y: 30,
          opacity: 0,
          duration: 0.4,
          ease: 'power2.in',
        },
        0
      );
    }

    // Container fade with scale effect
    if (containerRef.current) {
      tl.to(
        containerRef.current,
        {
          scale: 1.1,
          opacity: 0,
          duration: 1.2,
          ease: 'power2.inOut',
        },
        0.2
      );
    }
  }, [canClick, isTransitioning, setBooted]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setShowScene(false);
      setBooted(true);
      return;
    }

    const tl = gsap.timeline({
      delay: 0.2,
    });

    // Text animation - dramatic 3D entrance from far outside camera
    if (textRef.current) {
      const chars = textRef.current.querySelectorAll('.char');
      const subtitle = textRef.current.querySelector('.subtitle');
      const titleContainer = textRef.current.querySelector('.title-container');

      // Title container: dramatic fly in from extremely far
      if (titleContainer) {
        tl.fromTo(
          titleContainer,
          {
            opacity: 0,
            z: -5000,
            y: -window.innerHeight * 1.5,
            rotateX: 75,
            scale: 4.0,
          },
          {
            opacity: 1,
            z: 0,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 1.2,
            ease: 'expo.out',
          },
          0.2
        );
      }

      // Characters fly in with alternating rotation from center
      tl.fromTo(
        chars,
        {
          opacity: 0,
          z: -3000,
          y: -800,
          rotateX: 60,
          rotateY: (i: number) => (i % 2 === 0 ? 30 : -30),
          scale: 3.0,
        },
        {
          opacity: 1,
          z: 0,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          duration: 1.0,
          ease: 'expo.out',
          stagger: {
            each: 0.04,
            from: 'center',
          },
        },
        0.4
      );

      // Subtitle fly in from below with letter spacing animation
      if (subtitle) {
        tl.fromTo(
          subtitle,
          {
            opacity: 0,
            z: -2000,
            y: window.innerHeight * 0.5,
            letterSpacing: '3em',
          },
          {
            opacity: 1,
            z: 0,
            y: 0,
            letterSpacing: '0.6em',
            duration: 1.2,
            ease: 'power3.out',
          },
          0.8
        );
      }
    }

    // Show click prompt after animation settles
    tl.call(() => {
      setCanClick(true);
    }, [], 5.0);

    if (clickPromptRef.current) {
      tl.fromTo(
        clickPromptRef.current,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          ease: 'power2.out',
        },
        5.0
      );

      // Pulse animation for click prompt
      tl.to(
        clickPromptRef.current,
        {
          scale: 1.05,
          duration: 1.5,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        },
        6.0
      );
    }

    return () => {
      tl.kill();
    };
  }, [setBooted]);

  if (!showScene) return null;

  const title = 'BU-ER';
  const subtitle = 'Yang SAN';

  return (
    <div
      ref={containerRef}
      onClick={handleTransition}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        cursor: canClick ? 'pointer' : 'default',
      }}
    >
      <IntroScene />

      {/* Text Overlay - positioned at top to avoid blocking center cube */}
      <div
        ref={textRef}
        style={{
          position: 'absolute',
          top: '3%',
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          pointerEvents: 'none',
          zIndex: 10,
        }}
      >
        <div
          className="title-container"
          style={{
            fontSize: 'clamp(1.5rem, 5vw, 3.5rem)',
            fontWeight: 900,
            letterSpacing: '0.3em',
            color: '#f0e6d3',
            textShadow: '0 0 30px rgba(212, 168, 83, 0.6), 0 0 60px rgba(212, 168, 83, 0.3), 0 0 120px rgba(212, 168, 83, 0.15)',
            perspective: '1000px',
            fontFamily: "'Syncopate', 'Orbitron', 'Montserrat', 'Arial Black', sans-serif",
            textTransform: 'uppercase',
            lineHeight: 1.0,
            textAlign: 'center',
            transformStyle: 'preserve-3d',
          }}
        >
          {title.split('').map((char, i) => (
            <span
              key={i}
              className="char"
              style={{
                display: 'inline-block',
                opacity: 0,
                transformStyle: 'preserve-3d',
                color: 'inherit',
              }}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </div>
        <div
          className="subtitle"
          style={{
            fontSize: 'clamp(0.8rem, 2vw, 1.2rem)',
            fontWeight: 300,
            letterSpacing: '0.6em',
            color: '#d4a853',
            marginTop: '1rem',
            opacity: 0,
            transform: 'translateY(10px)',
            fontFamily: "'Syncopate', 'Montserrat', 'Helvetica Neue', sans-serif",
            textTransform: 'uppercase',
            textAlign: 'center',
            textShadow: '0 0 20px rgba(212, 168, 83, 0.4)',
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* Click Prompt */}
      <div
        ref={clickPromptRef}
        style={{
          position: 'absolute',
          bottom: '15%',
          left: '50%',
          transform: 'translateX(-50%)',
          opacity: 0,
          pointerEvents: 'none',
          zIndex: 11,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 'clamp(0.7rem, 1.5vw, 1rem)',
            fontWeight: 300,
            letterSpacing: '0.4em',
            color: '#d4a853',
            textTransform: 'uppercase',
          }}
        >
          Click to Enter
        </div>
        <div
          style={{
            width: '1px',
            height: '40px',
            background: 'linear-gradient(to bottom, #d4a853, transparent)',
            margin: '12px auto 0',
            opacity: 0.6,
          }}
        />
      </div>
    </div>
  );
}
