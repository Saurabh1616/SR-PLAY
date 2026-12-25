import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '../lib/motion.ts';
import { stage } from '../scene/stage.ts';

const MIN = 0.9;
const MAX = 2.4;

/**
 * The name is the progress bar: it widens as the fonts and the 3D scene arrive.
 * Capped, so a slow connection never holds the page back.
 */
export function Intro() {
  const [on, setOn] = useState(() => document.documentElement.classList.contains('intro'));
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!on) return;
    const word = root.current!.querySelector('span')!;
    const shown = { v: 0 };
    const paint = () => { word.style.fontStretch = `${50 + shown.v * 100}%`; };
    paint();

    let fonts = false;
    void document.fonts.ready.then(() => (fonts = true));
    const began = performance.now();
    let leaving = false;

    const leave = () => {
      leaving = true;
      try { sessionStorage.setItem('srplay_intro', '1'); } catch { /* it just plays again */ }
      gsap.timeline({ onComplete: () => setOn(false) })
        .to(shown, { v: 1, duration: 0.35, ease: 'power2.out', overwrite: true, onUpdate: paint })
        .add(() => document.documentElement.classList.remove('intro'), '>-0.05')
        .to(root.current, { clipPath: 'inset(0 0 0 100%)', duration: 0.75, ease: 'expo.inOut' }, '<');
    };
    const check = () => {
      if (leaving) return;
      const t = (performance.now() - began) / 1000;
      const ready = fonts && stage.status !== 'pending';
      const progress = Math.min(0.9, (t / MAX) * 0.5 + (fonts ? 0.2 : 0) + (stage.status !== 'pending' ? 0.3 : 0));
      shown.v += (progress - shown.v) * 0.12;
      paint();
      if ((ready && t > MIN) || t > MAX) leave();
    };
    gsap.ticker.add(check);
    return () => gsap.ticker.remove(check);
  }, [on]);

  if (!on) return null;
  return (
    <div ref={root} className="intro-screen" aria-hidden="true">
      <span>SR PLAY</span>
    </div>
  );
}
