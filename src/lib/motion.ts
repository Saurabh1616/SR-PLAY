import { useEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smooth only when asked for, so back and forward restore position instantly. */
export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: prefersStill() ? 'instant' : 'smooth' });
}

/** Pulls a control gently towards the cursor. Mouse only. */
export function useMagnetic(ref: RefObject<HTMLElement | null>, strength = 0.28) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersStill() || !matchMedia('(hover: hover)').matches) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2 - Number(gsap.getProperty(el, 'x'));
      const cy = r.top + r.height / 2 - Number(gsap.getProperty(el, 'y'));
      x((e.clientX - cx) * strength);
      y((e.clientY - cy) * strength);
    };
    const leave = () => {
      x(0);
      y(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.killTweensOf(el);
    };
  }, [ref, strength]);
}
