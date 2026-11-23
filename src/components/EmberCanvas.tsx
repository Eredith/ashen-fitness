import { useEffect, useRef } from 'react';

export function EmberCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const embers = Array.from({ length: prefersReduced ? 14 : 36 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.1 + 0.7,
      vy: -(Math.random() * 0.55 + 0.2),
      vx: (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.65 + 0.2,
    }));

    let rafId = 0;
    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const e of embers) {
        if (!prefersReduced) {
          e.x += e.vx + Math.sin(e.y * 0.015) * 0.22;
          e.y += e.vy;
          if (e.y < -10) {
            e.y = height + 10;
            e.x = Math.random() * width;
          }
        }
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 109, 40, ${e.alpha})`;
        ctx.fill();
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 opacity-75"
    />
  );
}
