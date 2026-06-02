---
name: "stringtune"
description: "Declarative animation system via HTML attributes. StringSplit, StringMagnetic, StringParallax, StringCursor, StringProgress. Invoke when building attribute-driven animations or reusable scroll effects."
---

# StringTune Skill

> Reference: [StringTune](https://www.npmjs.com/package/@fiddle-digital/string-tune)
> Stack: Vanilla JS / Any framework
> Features: StringSplit, StringMagnetic, StringParallax, StringCursor, StringProgress

## Core Techniques

### 1. Declarative HTML Attributes

```html
<!-- StringSplit - Text splitting animation -->
<div string="split" string-type="chars" string-stagger="0.05">
  Hello World
</div>

<!-- StringMagnetic - Magnetic hover effect -->
<button string="magnetic" string-strength="0.5">
  Hover Me
</button>

<!-- StringParallax - Scroll parallax -->
<div string="parallax" string-speed="0.3">
  <img src="image.jpg" />
</div>

<!-- StringCursor - Custom cursor -->
<div string="cursor" string-cursor-type="circle">
  Custom cursor area
</div>

<!-- StringProgress - Scroll progress -->
<div string="progress" string-start-color="#ff0000" string-end-color="#00ff00">
  Color changes on scroll
</div>
```

### 2. StringSplit Implementation

```typescript
class StringSplit {
  private element: HTMLElement;
  private type: 'chars' | 'words' | 'lines';
  private stagger: number;

  constructor(element: HTMLElement) {
    this.element = element;
    this.type = element.getAttribute('string-type') as 'chars' | 'words' | 'lines' || 'chars';
    this.stagger = parseFloat(element.getAttribute('string-stagger') || '0.05');
    this.init();
  }

  private init() {
    const text = this.element.textContent || '';
    this.element.innerHTML = '';

    if (this.type === 'chars') {
      const chars = text.split('');
      chars.forEach((char) => {
        const span = document.createElement('span');
        span.textContent = char === ' ' ? '\u00A0' : char;
        span.style.display = 'inline-block';
        span.style.opacity = '0';
        span.style.transform = 'translateY(20px)';
        this.element.appendChild(span);
      });

      // Animate
      gsap.to(this.element.querySelectorAll('span'), {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: this.stagger,
        ease: 'power3.out',
      });
    }

    if (this.type === 'words') {
      const words = text.split(' ');
      words.forEach((word, i) => {
        const span = document.createElement('span');
        span.textContent = word;
        span.style.display = 'inline-block';
        span.style.opacity = '0';
        span.style.marginRight = '0.3em';
        this.element.appendChild(span);
      });

      gsap.to(this.element.querySelectorAll('span'), {
        opacity: 1,
        duration: 0.6,
        stagger: this.stagger,
        ease: 'power3.out',
      });
    }
  }
}

// Auto-initialize
document.querySelectorAll('[string="split"]').forEach((el) => {
  new StringSplit(el as HTMLElement);
});
```

### 3. StringMagnetic Implementation

```typescript
class StringMagnetic {
  private element: HTMLElement;
  private strength: number;

  constructor(element: HTMLElement) {
    this.element = element;
    this.strength = parseFloat(element.getAttribute('string-strength') || '0.5');
    this.init();
  }

  private init() {
    this.element.addEventListener('mousemove', (e) => {
      const rect = this.element.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      gsap.to(this.element, {
        x: x * this.strength,
        y: y * this.strength,
        duration: 0.3,
        ease: 'power2.out',
      });
    });

    this.element.addEventListener('mouseleave', () => {
      gsap.to(this.element, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.3)',
      });
    });
  }
}
```

### 4. StringParallax Implementation

```typescript
class StringParallax {
  private element: HTMLElement;
  private speed: number;

  constructor(element: HTMLElement) {
    this.element = element;
    this.speed = parseFloat(element.getAttribute('string-speed') || '0.3');
    this.init();
  }

  private init() {
    gsap.to(this.element, {
      y: () => window.innerHeight * this.speed,
      ease: 'none',
      scrollTrigger: {
        trigger: this.element,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  }
}
```

### 5. StringProgress Implementation

```typescript
class StringProgress {
  private element: HTMLElement;
  private startColor: string;
  private endColor: string;

  constructor(element: HTMLElement) {
    this.element = element;
    this.startColor = element.getAttribute('string-start-color') || '#000000';
    this.endColor = element.getAttribute('string-end-color') || '#ffffff';
    this.init();
  }

  private init() {
    const start = this.parseColor(this.startColor);
    const end = this.parseColor(this.endColor);

    ScrollTrigger.create({
      trigger: this.element,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        const color = this.interpolateColor(start, end, self.progress);
        this.element.style.backgroundColor = color;
      },
    });
  }

  private parseColor(color: string): number[] {
    // Parse hex or rgb
    if (color.startsWith('#')) {
      const hex = color.replace('#', '');
      return [
        parseInt(hex.substring(0, 2), 16),
        parseInt(hex.substring(2, 4), 16),
        parseInt(hex.substring(4, 6), 16),
      ];
    }
    return [0, 0, 0];
  }

  private interpolateColor(start: number[], end: number[], progress: number): string {
    const r = Math.round(start[0] + (end[0] - start[0]) * progress);
    const g = Math.round(start[1] + (end[1] - start[1]) * progress);
    const b = Math.round(start[2] + (end[2] - start[2]) * progress);
    return `rgb(${r}, ${g}, ${b})`;
  }
}
```

### 6. StringCursor Implementation

```typescript
class StringCursor {
  private container: HTMLElement;
  private cursor: HTMLElement;
  private type: string;

  constructor(element: HTMLElement) {
    this.container = element;
    this.type = element.getAttribute('string-cursor-type') || 'circle';
    this.init();
  }

  private init() {
    // Create custom cursor
    this.cursor = document.createElement('div');
    this.cursor.style.cssText = `
      position: fixed;
      width: 20px;
      height: 20px;
      border: 2px solid white;
      border-radius: ${this.type === 'circle' ? '50%' : '0'};
      pointer-events: none;
      z-index: 9999;
      transition: transform 0.1s ease;
      mix-blend-mode: difference;
    `;
    document.body.appendChild(this.cursor);

    // Hide default cursor
    this.container.style.cursor = 'none';

    // Track mouse
    this.container.addEventListener('mousemove', (e) => {
      gsap.to(this.cursor, {
        x: e.clientX - 10,
        y: e.clientY - 10,
        duration: 0.1,
      });
    });

    // Scale on hoverable elements
    this.container.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        gsap.to(this.cursor, { scale: 2, duration: 0.3 });
      });
      el.addEventListener('mouseleave', () => {
        gsap.to(this.cursor, { scale: 1, duration: 0.3 });
      });
    });
  }
}
```

## Auto-Initialization

```typescript
// Initialize all StringTune effects
document.addEventListener('DOMContentLoaded', () => {
  const effects: Record<string, new (el: HTMLElement) => void> = {
    'split': StringSplit,
    'magnetic': StringMagnetic,
    'parallax': StringParallax,
    'cursor': StringCursor,
    'progress': StringProgress,
  };

  Object.entries(effects).forEach(([type, EffectClass]) => {
    document.querySelectorAll(`[string="${type}"]`).forEach((el) => {
      new EffectClass(el as HTMLElement);
    });
  });
});
```

## Key Patterns

| Pattern | Attribute | Implementation |
|---------|-----------|---------------|
| Text Split | `string="split"` | Split + stagger |
| Magnetic | `string="magnetic"` | Mouse follow |
| Parallax | `string="parallax"` | Scroll speed |
| Custom Cursor | `string="cursor"` | Fixed overlay |
| Progress | `string="progress"` | Color interpolate |

## Performance Tips

- Use IntersectionObserver for lazy init
- Debounce scroll handlers
- Use `will-change` sparingly
- Batch DOM reads/writes
