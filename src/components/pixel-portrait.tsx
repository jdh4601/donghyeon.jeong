"use client";

import Image from "next/image";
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

const bayer = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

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

function paintPortrait(ctx: CanvasRenderingContext2D, image: HTMLImageElement) {
  // Keep the figure in proportion and extend only the landscape on either side.
  const landscape = 40;
  const sampleHeight = rows / 0.65;
  const sample = document.createElement("canvas");
  sample.width = columns;
  sample.height = rows;
  const reader = sample.getContext("2d", { willReadFrequently: true });
  if (!reader) return null;
  reader.imageSmoothingQuality = "high";
  for (const [from, span, left, cells] of [
    [0, 0.25, 0, landscape],
    [0.25, 0.5, landscape, columns - 2 * landscape],
    [0.75, 0.25, columns - landscape, landscape],
  ]) {
    // Scale the full responsive image so srcset density cannot shift the crop.
    const sampleWidth = cells / span;
    reader.save();
    reader.beginPath();
    reader.rect(left, 0, cells, rows);
    reader.clip();
    reader.drawImage(
      image,
      left - from * sampleWidth,
      -sampleHeight * 0.13,
      sampleWidth,
      sampleHeight,
    );
    reader.restore();
  }
  const samples = reader.getImageData(0, 0, columns, rows).data;
  // The source is opaque. Reject incomplete draws and solid black readbacks.
  let hasContrast = false;
  for (let i = 0; i < samples.length; i += 4) {
    if (!samples[i + 3]) return null;
    if (samples[i] !== samples[0]) hasContrast = true;
  }
  if (!hasContrast) return null;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, width, height);
  const visible = new Map<number, string>();
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const index = row * columns + col;
      const i = index * 4;
      const r = samples[i],
        g = samples[i + 1],
        b = samples[i + 2];
      const tone = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 255;
      // Thin and lighten the outer dots without changing the central halftone.
      const side = Math.min(1, col / 12, (columns - 1 - col) / 12);
      const vertical = Math.min(1, row / 7, (rows - 1 - row) / 9);
      const edge = 1 - (1 - side * vertical) ** 1.6;
      const density = Math.max(0.5, 1.14 - tone * 0.9) * edge;
      // Stable variation keeps the edges from forming rows or flickering on reload.
      const jitter = ((col * 37 + row * 17 + col * row * 13) % 101) / 101;
      const threshold = (bayer[row % 4][col % 4] + 0.5) / 16;
      if (density <= threshold * edge + jitter * (1 - edge)) continue;
      const shade = Math.round(255 * (1 - (1 - tone) * Math.sqrt(edge)));
      const color = `rgb(${shade} ${shade} ${shade})`;
      drawDot(ctx, (col + 0.5) * pitch, (row + 0.5) * pitch, color);
      visible.set(index, color);
    }
  }
  return visible;
}

export function PixelPortrait() {
  const portrait = useRef<HTMLImageElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = portrait.current!;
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
    let visible = new Map<number, string>();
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
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.max(0, (now - start) / 800);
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

    let revision = 0;
    let retry = 0;
    const refresh = async () => {
      const current = ++revision;
      cancelAnimationFrame(retry);
      try {
        await image.decode();
      } catch {
        if (current === revision && !visible.size) fallback();
        return;
      }
      const paint = (remaining: number) => {
        if (current !== revision) return;
        const dots = paintPortrait(buffer, image);
        if (!dots) {
          if (remaining > 0)
            retry = requestAnimationFrame(() => paint(remaining - 1));
          else if (!visible.size) fallback();
          return;
        }
        const first = !visible.size && !canvas.hidden;
        canvas.hidden = false;
        visible = dots;
        if (first && !motion.matches) {
          reveal(dots);
          return;
        }
        cancelAnimationFrame(frame);
        frame = 0;
        ctx.drawImage(base, 0, 0);
        animate();
      };
      paint(2);
    };
    function point(event: PointerEvent) {
      if (!event.isPrimary) return;
      const touch = event.pointerType === "touch";
      if (touch && event.type !== "pointerdown" && !pointer?.touch) return;
      const bounds = image.getBoundingClientRect();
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

    image.addEventListener("error", fallback);
    image.addEventListener("load", refresh);
    if (image.complete && !image.naturalWidth) fallback();
    if (image.complete && image.naturalWidth) refresh();
    image.addEventListener("pointerenter", point);
    image.addEventListener("pointermove", point);
    image.addEventListener("pointerdown", point);
    image.addEventListener("pointerup", endPointer);
    image.addEventListener("pointerleave", endPointer);
    image.addEventListener("pointercancel", endPointer);
    image.addEventListener("contextmenu", preventTouchMenu);
    window.addEventListener("blur", leave);
    motion.addEventListener("change", animate);
    return () => {
      revision++;
      cancelAnimationFrame(retry);
      cancelAnimationFrame(frame);
      image.removeEventListener("error", fallback);
      image.removeEventListener("load", refresh);
      image.removeEventListener("pointerenter", point);
      image.removeEventListener("pointermove", point);
      image.removeEventListener("pointerdown", point);
      image.removeEventListener("pointerup", endPointer);
      image.removeEventListener("pointerleave", endPointer);
      image.removeEventListener("pointercancel", endPointer);
      image.removeEventListener("contextmenu", preventTouchMenu);
      window.removeEventListener("blur", leave);
      motion.removeEventListener("change", animate);
    };
  }, []);

  return (
    <div className="pixel-portrait">
      <Image
        ref={portrait}
        src="/images/profile.png"
        alt="바위 위에 서서 안개에 잠긴 산을 바라보는 남자의 뒷모습을 담은 흑백 픽셀화"
        width={1254}
        height={1254}
        style={{ aspectRatio: `${width} / ${height}`, opacity: 0 }}
        sizes="(max-width: 767px) 100vw, 720px"
        preload
        draggable={false}
      />
      <canvas ref={overlay} width={width} height={height} aria-hidden="true" />
    </div>
  );
}
