import { useEffect, useRef } from 'react';
import type { EditionId } from '../data/portfolioData';

interface KineticBackdropProps {
  edition: EditionId;
}

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
}

export function KineticBackdrop({ edition }: KineticBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const rgb =
      getComputedStyle(document.documentElement)
        .getPropertyValue('--constellation-rgb')
        .trim() || '39, 50, 122';

    const count = Math.min(Math.max(Math.floor((width * height) / 34000), 22), 48);
    const nodes: NodePoint[] = Array.from({ length: count }, (_, i) => ({
      x: ((i * 197.3) % 100) / 100 * width,
      y: ((i * 131.7) % 100) / 100 * height,
      vx: (Math.sin(i * 2.1) * 0.16),
      vy: (Math.cos(i * 1.7) * 0.14),
      r: 1.3 + (i % 3) * 0.65,
      phase: i * 0.7,
    }));

    const pointer = { x: -9999, y: -9999, active: false };

    const handleMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerleave', handleLeave, { passive: true });

    let frame = 0;

    const draw = () => {
      frame += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Update nodes gently
      for (const n of nodes) {
        if (!reducedMotion) {
          n.x += n.vx + Math.sin(frame + n.phase) * 0.08;
          n.y += n.vy + Math.cos(frame * 0.9 + n.phase) * 0.07;

          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 170 && dist > 1) {
              const force = (1 - dist / 170) * 0.25;
              n.x -= (dx / dist) * force;
              n.y -= (dy / dist) * force;
            }
          }

          if (n.x < -30) n.x = width + 30;
          if (n.x > width + 30) n.x = -30;
          if (n.y < -30) n.y = height + 30;
          if (n.y > height + 30) n.y = -30;
        }
      }

      // Draw crisp constellation lines
      const maxDist = 158;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.14;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Subtle pointer tether
        if (pointer.active && !reducedMotion) {
          const pdx = pointer.x - a.x;
          const pdy = pointer.y - a.y;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist < 190) {
            const alpha = (1 - pDist / 190) * 0.22;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        // Node dot
        ctx.beginPath();
        ctx.fillStyle = `rgba(${rgb}, 0.28)`;
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
    };
  }, [edition]);

  return (
    <div
      aria-hidden="true"
      className="kinetic-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Weightless drifting iridescent aurora orbs */}
      <div
        className="animate-orb-a absolute -left-[12vw] -top-[10vh] h-[58vw] w-[58vw] max-h-[760px] max-w-[760px] rounded-full blur-[95px]"
        style={{ background: 'var(--orb-1)' }}
      />
      <div
        className="animate-orb-b absolute -right-[10vw] top-[12vh] h-[54vw] w-[54vw] max-h-[700px] max-w-[700px] rounded-full blur-[100px]"
        style={{ background: 'var(--orb-2)' }}
      />
      <div
        className="animate-orb-a absolute bottom-[-16vh] left-[18vw] h-[52vw] w-[52vw] max-h-[680px] max-w-[680px] rounded-full blur-[105px]"
        style={{ background: 'var(--orb-3)', animationDelay: '-9s' }}
      />
      <div
        className="animate-orb-b absolute bottom-[12vh] right-[12vw] h-[44vw] w-[44vw] max-h-[560px] max-w-[560px] rounded-full blur-[95px]"
        style={{ background: 'var(--orb-4)', animationDelay: '-14s' }}
      />

      {/* Interactive subtle floating constellation mesh */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-95" />
    </div>
  );
}
