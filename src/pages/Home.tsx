import { useTitle } from '../lib/ui.ts';
import { stage } from '../scene/stage.ts';
import { useLayoutEffect, useRef } from 'react';
import { ScrollTrigger } from '../lib/motion.ts';
import { Hero } from './home/Hero.tsx';
import { Finder } from './home/Finder.tsx';
import { Shelves } from './home/Shelves.tsx';
import { FreePicks } from './home/FreePicks.tsx';

export function Home() {
  useTitle('SR PLAY');
  const hero = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    stage.set({ primary: hero.current, wall: wall.current, focus: null, morph: 0 });
    // Scrolling from the hero to the finder takes the triangle apart.
    const trigger = ScrollTrigger.create({
      trigger: wall.current,
      start: 'top bottom',
      end: 'center 62%',
      onUpdate: (t) => stage.set({ morph: t.progress }),
      onRefresh: (t) => stage.set({ morph: t.progress }),
    });
    return () => {
      trigger.kill();
      stage.reset();
    };
  }, []);

  return (
    <>
      <Hero box={hero} />
      <Finder box={wall} />
      <Shelves />
      <FreePicks />
    </>
  );
}
