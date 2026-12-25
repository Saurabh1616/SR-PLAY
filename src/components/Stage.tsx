import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { stage } from '../scene/stage.ts';
import type { PanelField } from '../scene/PanelField.ts';
import { Tooltip, type TooltipHandle } from './Tooltip.tsx';

/**
 * One canvas behind every page. Three.js is fetched after first paint; until it
 * arrives, or if it never does, the pages show a flat version of the panels.
 */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tip = useRef<TooltipHandle>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let field: PanelField | null = null;
    let gone = false;
    let hovering = false;

    const start = async () => {
      // Creating a context is slow, so the one made to test support is the one used.
      const gl = canvas.current!.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' });
      if (!gl) return stage.setStatus('unavailable');
      try {
        const { PanelField, isOpenArea } = await import('../scene/PanelField.ts');
        if (gone) return;
        field = new PanelField(canvas.current!, gl, {
          onHover(id, x, y) {
            tip.current?.show(id, x, y);
            if (Boolean(id) !== hovering) {
              hovering = Boolean(id);
              document.documentElement.toggleAttribute('data-over-panel', hovering);
            }
          },
        });
        await field.start();
        const onClick = (e: MouseEvent) => {
          if (!isOpenArea(e.target) || stage.state.focus) return;
          const id = field?.pick(e.clientX, e.clientY);
          if (id) navigate(`/service/${id}`, { viewTransition: true });
        };
        addEventListener('click', onClick);
        stopClicks = () => removeEventListener('click', onClick);
        if (gone) stopClicks();
      } catch (err) {
        console.warn('3D scene unavailable, showing the flat version.', err);
        field?.dispose();
        stage.setStatus('unavailable');
      }
    };
    let stopClicks = () => {};

    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 60));
    idle(() => void (gone || start()), { timeout: 400 });

    return () => {
      gone = true;
      stopClicks();
      field?.dispose();
      stage.setStatus('pending');
    };
  }, [navigate]);

  return (
    <>
      <canvas ref={canvas} className="stage-canvas" aria-hidden="true" />
      <Tooltip ref={tip} />
    </>
  );
}
