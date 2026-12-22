"use client";

import shades from "./portrait-dots.json";
import { useEffect, useRef } from "react";

const columns = 120;
const rows = 52;
// Render at double resolution to keep the small circles smooth on retina screens.
const scale = 2;
const pitch = 6 * scale;
const dotRadius = 1.7 * scale;
const width = columns * pitch;
const height = rows * pitch;
const maxFall = 44 * scale;

type Drop = { x: number; y: number; start: number; distance: number };

function drawDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
  ctx.fill();
}

// One byte per dot, sampled offline by scripts/portrait-dots.mjs.
function paintPortrait(ctx: CanvasRenderingContext2D) {
  const tones = atob(shades);
  const dots = new Map<number, string>();
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, width, height);
  for (let index = 0; index < tones.length; index++) {
    const tone = tones.charCodeAt(index);
    if (tone === 255) continue;
    const color = `rgb(${tone}, ${tone}, ${tone})`;
    dots.set(index, color);
    drawDot(
      ctx,
      ((index % columns) + 0.5) * pitch,
      (Math.floor(index / columns) + 0.5) * pitch,
      color,
    );
  }
  return dots;
}

export function PixelPortrait() {
  const overlay = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = overlay.current!;
    const ctx = canvas.getContext("2d");
    const base = document.createElement("canvas");
    base.width = width;
    base.height = height;
    const buffer = base.getContext("2d");
    const fallback = () => {
      canvas.hidden = true;
    };
    if (!ctx || !buffer) return fallback();
    const visible = paintPortrait(buffer);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let pointer: { col: number; row: number; touch: boolean } | null = null;
    let nextDrop = 0;

    const drops = new Map<number, Drop>();
    const fall = (now: number) => {
      ctx.drawImage(base, 0, 0);
      if (motion.matches) {
        drops.clear();
        frame = 0;
        return;
      }
      if (pointer && now >= nextDrop) {
        scatter(pointer.col, pointer.row, now, 2, pointer.touch ? 5 : 4);
        nextDrop = now + 65 + Math.random() * 45;
      }
      for (const [index, { x, y, start, distance }] of drops) {
        const t = Math.max(0, (now - start) / 800);
        if (t >= 1) {
          drops.delete(index);
          continue;
        }
        ctx.globalAlpha = 1 - t * t;
        const color = visible.get(index);
        if (!color) continue;
        drawDot(ctx, x, y, "white");
        drawDot(ctx, x, y + distance * t * t, color);
      }
      ctx.globalAlpha = 1;
      frame = drops.size || pointer ? requestAnimationFrame(fall) : 0;
    };

    function scatter(
      cx: number,
      cy: number,
      now: number,
      count: number,
      radius: number,
    ) {
      const nearby: number[] = [];
      for (let row = cy - radius; row <= cy + radius; row++) {
        for (let col = cx - radius; col <= cx + radius; col++) {
          if (
            col < 0 ||
            col >= columns ||
            (col - cx) ** 2 + (row - cy) ** 2 > radius ** 2
          )
            continue;
          const index = row * columns + col;
          if (visible.has(index) && !drops.has(index)) nearby.push(index);
        }
      }
      for (let i = 0; i < count && nearby.length; i++) {
        const [index] = nearby.splice(
          Math.floor(Math.random() * nearby.length),
          1,
        );
        drops.set(index, {
          x: ((index % columns) + 0.5) * pitch,
          y: (Math.floor(index / columns) + 0.5) * pitch,
          start: now,
          distance: maxFall * (0.5 + Math.random() * 0.5),
        });
      }
    }

    function animate() {
      if (!frame && visible.size && !motion.matches && (pointer || drops.size))
        frame = requestAnimationFrame(fall);
    }

    const reveal = (dots: Map<number, string>) => {
      const order = Array.from(dots.keys());
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      let drawn = 0;
      let elapsed = 0;
      let previous: number | undefined;
      const step = (now: number) => {
        // Count visible frames only. A stalled first paint must not skip the reveal.
        if (previous !== undefined && !document.hidden)
          elapsed += Math.min(50, now - previous);
        previous = now;
        const progress = elapsed / 800;
        if (motion.matches || progress >= 1) {
          ctx.drawImage(base, 0, 0);
          frame = 0;
          animate();
          return;
        }
        const count = Math.floor(progress * order.length);
        while (drawn < count) {
          const index = order[drawn++];
          drawDot(
            ctx,
            ((index % columns) + 0.5) * pitch,
            (Math.floor(index / columns) + 0.5) * pitch,
            dots.get(index)!,
          );
        }
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      drops.clear();
      ctx.clearRect(0, 0, width, height);
      if (motion.matches) ctx.drawImage(base, 0, 0);
      else reveal(visible);
    };
    function restore(event: PageTransitionEvent) {
      if (event.persisted) start();
    }
    function point(event: PointerEvent) {
      if (!event.isPrimary) return;
      const touch = event.pointerType === "touch";
      if (touch && event.type !== "pointerdown" && !pointer?.touch) return;
      const bounds = canvas.getBoundingClientRect();
      const col = Math.floor(
        ((event.clientX - bounds.left) / bounds.width) * columns,
      );
      const row = Math.floor(
        ((event.clientY - bounds.top) / bounds.height) * rows,
      );
      pointer = { col, row, touch };
      if (touch && event.type === "pointerdown" && !motion.matches) {
        scatter(col, row, performance.now(), 16, 5);
      }
      animate();
    }
    function leave() {
      pointer = null;
      nextDrop = 0;
    }
    function endPointer(event: PointerEvent) {
      if (
        !event.isPrimary ||
        (event.type === "pointerup" && event.pointerType === "mouse")
      )
        return;
      leave();
    }
    function preventTouchMenu(event: MouseEvent) {
      if (pointer?.touch) event.preventDefault();
    }

    start();
    window.addEventListener("pageshow", restore);
    canvas.addEventListener("pointerenter", point);
    canvas.addEventListener("pointermove", point);
    canvas.addEventListener("pointerdown", point);
    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointerleave", endPointer);
    canvas.addEventListener("pointercancel", endPointer);
    canvas.addEventListener("contextmenu", preventTouchMenu);
    window.addEventListener("blur", leave);
    motion.addEventListener("change", animate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", restore);
      canvas.removeEventListener("pointerenter", point);
      canvas.removeEventListener("pointermove", point);
      canvas.removeEventListener("pointerdown", point);
      canvas.removeEventListener("pointerup", endPointer);
      canvas.removeEventListener("pointerleave", endPointer);
      canvas.removeEventListener("pointercancel", endPointer);
      canvas.removeEventListener("contextmenu", preventTouchMenu);
      window.removeEventListener("blur", leave);
      motion.removeEventListener("change", animate);
    };
  }, []);

  return (
    <div className="pixel-portrait">
      <canvas
        ref={overlay}
        width={width}
        height={height}
        role="img"
        aria-label="바위 위에 서서 안개에 잠긴 산을 바라보는 남자의 뒷모습을 담은 흑백 픽셀화"
      />
    </div>
  );
}
