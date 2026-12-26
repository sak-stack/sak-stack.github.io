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
  depth: number; // 0.4 = far, 1 = near
  hueIndex: 0 | 1 | 2;
  phase: number;
}

interface EdgePulse {
  from: number;
  to: number;
  t: number;
  speed: number;
  hueIndex: 0 | 1 | 2;
}

interface RippleWave {
  x: number;
  y: number;
  r: number;
  alpha: number;
  hueIndex: 0 | 1 | 2;
}

export function KineticBackdrop({ edition }: KineticBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shapesRef = useRef<HTMLDivElement>(null);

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

    const styles = getComputedStyle(document.documentElement);
    const hues = [
      styles.getPropertyValue('--canvas-hue-1').trim() || '59, 56, 212',
      styles.getPropertyValue('--canvas-hue-2').trim() || '219, 39, 119',
      styles.getPropertyValue('--canvas-hue-3').trim() || '8, 145, 178',
    ];
    const lineAlphaBase =
      parseFloat(styles.getPropertyValue('--canvas-line-alpha').trim()) || 0.18;

    const count = Math.min(Math.max(Math.floor((width * height) / 18500), 38), 78);
    const nodes: NodePoint[] = Array.from({ length: count }, (_, i) => {
      const depth = 0.45 + ((i * 37) % 100) / 180;
      return {
        x: (((i * 197.3 + 17) % 100) / 100) * width,
        y: (((i * 131.7 + 31) % 100) / 100) * height,
        vx: Math.sin(i * 2.1) * 0.28 * depth,
        vy: Math.cos(i * 1.7) * 0.24 * depth,
        r: (1.5 + (i % 3) * 0.85) * depth,
        depth,
        hueIndex: (i % 3) as 0 | 1 | 2,
        phase: i * 0.85,
      };
    });

    const pulses: EdgePulse[] = [];
    const ripples: RippleWave[] = [];
    const pointer = {
      x: width * 0.5,
      y: height * 0.35,
      tx: 0,
      ty: 0,
      active: false,
    };

    const handleMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      // Normalize for subtle 3D parallax layer shift
      pointer.tx = (e.clientX / width - 0.5) * 2;
      pointer.ty = (e.clientY / height - 0.5) * 2;
    };

    const handleLeave = () => {
      pointer.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, textarea, select, [role="dialog"]')) {
        return;
      }
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        r: 10,
        alpha: 0.45,
        hueIndex: (ripples.length % 3) as 0 | 1 | 2,
      });
      // Gently push nearby nodes outward
      for (const n of nodes) {
        const dx = n.x - e.clientX;
        const dy = n.y - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < 240) {
          const boost = (1 - dist / 240) * 1.8 * n.depth;
          n.vx += (dx / dist) * boost;
          n.vy += (dy / dist) * boost;
        }
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerleave', handleLeave, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    let frame = 0;
    let parallaxX = 0;
    let parallaxY = 0;
    const maxDist = 172;
    let pulseTick = 0;

    const drawRibbon = (
      offsetY: number,
      amp: number,
      freq: number,
      speed: number,
      hueStr: string,
      alpha: number
    ) => {
      ctx.beginPath();
      const step = 28;
      for (let x = -step; x <= width + step; x += step) {
        const y =
          offsetY +
          Math.sin(x * freq + frame * speed) * amp +
          Math.cos(x * freq * 0.55 - frame * speed * 0.7) * (amp * 0.45);
        if (x === -step) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${hueStr}, ${alpha})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    };

    const draw = () => {
      frame += 0.012;
      pulseTick++;
      ctx.clearRect(0, 0, width, height);

      // Smoothly parallax floating 3D DOM shapes
      if (!reducedMotion && shapesRef.current) {
        parallaxX += (pointer.tx - parallaxX) * 0.045;
        parallaxY += (pointer.ty - parallaxY) * 0.045;
        const scrollShift = Math.min(window.scrollY, 1800) * -0.06;
        shapesRef.current.style.transform = `translate3d(${(parallaxX * -24).toFixed(
          2
        )}px, ${(parallaxY * -18 + scrollShift).toFixed(2)}px, 0)`;
      }

      // 1. Delicate harmonic neural waveform ribbons
      drawRibbon(height * 0.28, 38, 0.0028, 0.85, hues[0], lineAlphaBase * 0.48);
      drawRibbon(height * 0.56, 46, 0.0022, -0.7, hues[1], lineAlphaBase * 0.4);
      drawRibbon(height * 0.78, 32, 0.0034, 0.55, hues[2], lineAlphaBase * 0.36);

      // 2. Soft pointer halo glow
      if (pointer.active) {
        const grad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          240
        );
        grad.addColorStop(0, `rgba(${hues[0]}, 0.14)`);
        grad.addColorStop(0.45, `rgba(${hues[1]}, 0.06)`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 240, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Update nodes gently with velocity damping back to baseline drift
      for (const n of nodes) {
        if (!reducedMotion) {
          n.x += n.vx + Math.sin(frame * 0.9 + n.phase) * 0.16 * n.depth;
          n.y += n.vy + Math.cos(frame * 0.75 + n.phase) * 0.14 * n.depth;

          // Damp high impulses from clicks
          n.vx *= 0.992;
          n.vy *= 0.992;
          if (Math.hypot(n.vx, n.vy) < 0.08 * n.depth) {
            n.vx += Math.sin(frame + n.phase) * 0.008;
            n.vy += Math.cos(frame + n.phase) * 0.008;
          }

          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 190 && dist > 18) {
              const force = (1 - dist / 190) * 0.32 * n.depth;
              n.x -= (dx / dist) * force;
              n.y -= (dy / dist) * force;
            }
          }

          if (n.x < -36) n.x = width + 36;
          if (n.x > width + 36) n.x = -36;
          if (n.y < -36) n.y = height + 36;
          if (n.y > height + 36) n.y = -36;
        }
      }

      // 4. Draw multi-chromatic neural edges & occasionally spawn light pulses
      const canSpawnPulse = !reducedMotion && pulses.length < 18 && pulseTick % 14 === 0;
      let spawned = false;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const aHue = hues[a.hueIndex];

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const strength = 1 - dist / maxDist;
            const alpha = strength * lineAlphaBase;
            const edgeGrad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
            edgeGrad.addColorStop(0, `rgba(${aHue}, ${alpha.toFixed(3)})`);
            edgeGrad.addColorStop(1, `rgba(${hues[b.hueIndex]}, ${alpha.toFixed(3)})`);
            ctx.beginPath();
            ctx.strokeStyle = edgeGrad;
            ctx.lineWidth = 0.7 + strength * 0.7;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            if (canSpawnPulse && !spawned && strength > 0.35 && Math.random() < 0.08) {
              pulses.push({
                from: i,
                to: j,
                t: 0,
                speed: 0.014 + Math.random() * 0.018,
                hueIndex: a.hueIndex,
              });
              spawned = true;
            }
          }
        }

        // Cursor tether arc
        if (pointer.active && !reducedMotion) {
          const pdx = pointer.x - a.x;
          const pdy = pointer.y - a.y;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist < 210) {
            const strength = 1 - pDist / 210;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${aHue}, ${(strength * 0.34).toFixed(3)})`;
            ctx.lineWidth = 0.9 + strength * 0.6;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        // Glowing chromatic node
        const pulseGlow = 1 + Math.sin(frame * 2.2 + a.phase) * 0.25;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${aHue}, ${(0.18 * a.depth).toFixed(3)})`;
        ctx.arc(a.x, a.y, a.r * 3.1 * pulseGlow, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = `rgba(${aHue}, ${(0.62 * a.depth).toFixed(3)})`;
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Render traveling neural data pulses along active edges
      for (let k = pulses.length - 1; k >= 0; k--) {
        const p = pulses[k];
        p.t += p.speed;
        const a = nodes[p.from];
        const b = nodes[p.to];
        if (!a || !b || p.t >= 1 || Math.hypot(a.x - b.x, a.y - b.y) > maxDist * 1.15) {
          pulses.splice(k, 1);
          continue;
        }
        const px = a.x + (b.x - a.x) * p.t;
        const py = a.y + (b.y - a.y) * p.t;
        const fade = Math.sin(p.t * Math.PI);
        const h = hues[p.hueIndex];

        ctx.beginPath();
        ctx.fillStyle = `rgba(${h}, ${(fade * 0.32).toFixed(3)})`;
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = `rgba(${h}, ${(fade * 0.92).toFixed(3)})`;
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Render interactive click ripple rings
      for (let rIdx = ripples.length - 1; rIdx >= 0; rIdx--) {
        const rip = ripples[rIdx];
        rip.r += 4.6;
        rip.alpha *= 0.955;
        if (rip.alpha < 0.015) {
          ripples.splice(rIdx, 1);
          continue;
        }
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${hues[rip.hueIndex]}, ${rip.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
        ctx.stroke();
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
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [edition]);

  return (
    <div
      aria-hidden="true"
      className="kinetic-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Multi-layered chromatic aurora orbs */}
      <div
        className="animate-orb-a absolute -left-[12vw] -top-[12vh] h-[60vw] w-[60vw] max-h-[820px] max-w-[820px] rounded-full blur-[90px]"
        style={{ background: 'var(--orb-1)' }}
      />
      <div
        className="animate-orb-b absolute -right-[10vw] top-[8vh] h-[56vw] w-[56vw] max-h-[760px] max-w-[760px] rounded-full blur-[95px]"
        style={{ background: 'var(--orb-2)' }}
      />
      <div
        className="animate-orb-a absolute bottom-[-16vh] left-[14vw] h-[54vw] w-[54vw] max-h-[740px] max-w-[740px] rounded-full blur-[100px]"
        style={{ background: 'var(--orb-3)', animationDelay: '-7s' }}
      />
      <div
        className="animate-orb-b absolute bottom-[8vh] right-[8vw] h-[44vw] w-[44vw] max-h-[600px] max-w-[600px] rounded-full blur-[92px]"
        style={{ background: 'var(--orb-4)', animationDelay: '-12s' }}
      />
      <div
        className="animate-orb-c absolute left-[42vw] top-[34vh] h-[36vw] w-[36vw] max-h-[500px] max-w-[500px] rounded-full blur-[90px]"
        style={{ background: 'var(--orb-5)' }}
      />

      {/* Subtle spatial dot lattice for depth */}
      <div className="spatial-grid absolute inset-0 opacity-75" />

      {/* Parallax floating 3D translucent geometric objects */}
      <div
        ref={shapesRef}
        className="absolute inset-0 will-change-transform"
        style={{ perspective: '1100px' }}
      >
        {/* Top-right floating glass cube / diamond */}
        <div
          className="animate-drift-prism-1 absolute right-[8%] top-[14%] h-28 w-28 rounded-2xl border backdrop-blur-md md:h-40 md:w-40"
          style={{
            background: 'var(--glass-fill)',
            borderColor: 'var(--glass-ring)',
          }}
        />

        {/* Mid-left tilted 3D gyroscopic ring */}
        <div className="absolute left-[4%] top-[44%] h-40 w-40 md:h-60 md:w-60">
          <div
            className="animate-drift-ring-3d h-full w-full rounded-full border-2"
            style={{ borderColor: 'var(--glass-ring)' }}
          />
        </div>

        {/* Lower-right floating prism hexagon-like rounded square */}
        <div
          className="animate-drift-prism-2 absolute bottom-[14%] right-[11%] h-24 w-24 rounded-[28%] border backdrop-blur-sm md:h-36 md:w-36"
          style={{
            background: 'var(--glass-fill)',
            borderColor: 'var(--glass-ring)',
          }}
        />

        {/* Top-left floating delicate orbit arc */}
        <div
          className="animate-orbit-slow absolute left-[14%] top-[18%] h-20 w-20 rounded-full border border-dashed md:h-28 md:w-28"
          style={{ borderColor: 'var(--glass-ring)' }}
        >
          <span
            className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full"
            style={{ background: 'var(--accent)' }}
          />
        </div>

        {/* Center-bottom subtle diamond outline */}
        <div
          className="animate-drift-prism-1 absolute bottom-[26%] left-[38%] h-16 w-16 rotate-45 rounded-lg border opacity-70"
          style={{
            borderColor: 'var(--glass-ring)',
            animationDelay: '-11s',
          }}
        />
      </div>

      {/* Live neural constellation canvas with light pulses, ribbons & click ripples */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
