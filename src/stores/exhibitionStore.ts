import { create } from 'zustand';

interface MouseState {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

interface ExhibitionState {
  scrollProgress: number;
  chapterIndex: number;
  mouse: MouseState;
  booted: boolean;
  setScrollProgress: (p: number) => void;
  setChapterIndex: (i: number) => void;
  setMouse: (m: MouseState) => void;
  setBooted: (b: boolean) => void;
}

export const useExhibitionStore = create<ExhibitionState>((set) => ({
  scrollProgress: 0,
  chapterIndex: 0,
  mouse: { x: 0, y: 0, nx: 0, ny: 0 },
  booted: false,
  setScrollProgress: (p) => set({ scrollProgress: p }),
  setChapterIndex: (i) => set({ chapterIndex: i }),
  setMouse: (m) => set({ mouse: m }),
  setBooted: (b) => set({ booted: b }),
}));
