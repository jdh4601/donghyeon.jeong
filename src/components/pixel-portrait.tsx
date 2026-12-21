"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const columns = 120;
const rows = 52;
const pitch = 6;
const size = 3;
const width = columns * pitch;
const height = rows * pitch;
const maxFall = 44;

type Drop = { x: number; y: number; start: number; distance: number };

const bayer = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function paintPortrait(ctx: CanvasRenderingContext2D, image: HTMLImageElement) {
  // Keep the figure in proportion and extend only the landscape on either side.
  const landscape = 40;
  const sampleHeight = rows / 0.65;
  ctx.imageSmoothingQuality = "high";
  for (const [from, span, left, cells] of [
    [0, 0.25, 0, landscape],
    [0.25, 0.5, landscape, columns - 2 * landscape],
    [0.75, 0.25, columns - landscape, landscape],
  ]) {
    // Scale the full responsive image so srcset density cannot shift the crop.
    const sampleWidth = cells / span;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, 0, cells, rows);
    ctx.clip();
    ctx.drawImage(
      image,
      left - from * sampleWidth,
      -sampleHeight * 0.13,
      sampleWidth,
      sampleHeight,
    );
    ctx.restore();
  }
  const samples = ctx.getImageData(0, 0, columns, rows).data;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, width, height);
  const visible = new Set<number>();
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
      ctx.fillStyle = `rgb(${shade} ${shade} ${shade})`;
      ctx.fillRect(col * pitch, row * pitch, size, size);
      visible.add(index);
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
    if (!ctx || !buffer) return;
    let visible = new Set<number>();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let hover: { col: number; row: number } | null = null;
    let nextDrop = 0;

    const drops = new Map<number, Drop>();
    const fall = (now: number) => {
      ctx.drawImage(base, 0, 0);
      if (motion.matches) {
        drops.clear();
        frame = 0;
        return;
      }
      if (hover && now >= nextDrop) {
        scatter(hover.col, hover.row, now, 1);
        nextDrop = now + 65 + Math.random() * 45;
      }
      for (const [index, { x, y, start, distance }] of drops) {
        const t = Math.max(0, (now - start) / 800);
        if (t >= 1) {
          drops.delete(index);
          continue;
        }
        ctx.globalAlpha = 1 - t * t;
        ctx.fillStyle = "white";
        ctx.fillRect(x, y, size, size);
        ctx.drawImage(
          base,
          x,
          y,
          size,
          size,
          x,
          y + Math.round(distance * t * t),
          size,
          size,
        );
      }
      ctx.globalAlpha = 1;
      frame = drops.size || hover ? requestAnimationFrame(fall) : 0;
    };

    function scatter(cx: number, cy: number, now: number, count: number) {
      const radius = 3;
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
          x: (index % columns) * pitch,
          y: Math.floor(index / columns) * pitch,
          start: now,
          distance: maxFall * (0.5 + Math.random() * 0.5),
        });
      }
    }

    function animate() {
      if (!frame && visible.size && !motion.matches && (hover || drops.size))
        frame = requestAnimationFrame(fall);
    }

    const refresh = () => {
      visible = paintPortrait(buffer, image);
      ctx.drawImage(base, 0, 0);
      animate();
    };
    function point(event: PointerEvent) {
      const touch = event.pointerType === "touch";
      if (touch !== (event.type === "pointerdown")) return;
      const bounds = image.getBoundingClientRect();
      const col = Math.floor(
        ((event.clientX - bounds.left) / bounds.width) * columns,
      );
      const row = Math.floor(
        ((event.clientY - bounds.top) / bounds.height) * rows,
      );
      if (touch) {
        if (!motion.matches) scatter(col, row, performance.now(), 16);
      } else {
        hover = { col, row };
      }
      animate();
    }
    function leave() {
      hover = null;
      nextDrop = 0;
    }

    image.addEventListener("load", refresh);
    if (image.complete && image.naturalWidth) refresh();
    image.addEventListener("pointerenter", point);
    image.addEventListener("pointermove", point);
    image.addEventListener("pointerdown", point);
    image.addEventListener("pointerleave", leave);
    image.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    motion.addEventListener("change", animate);
    return () => {
      cancelAnimationFrame(frame);
      image.removeEventListener("load", refresh);
      image.removeEventListener("pointerenter", point);
      image.removeEventListener("pointermove", point);
      image.removeEventListener("pointerdown", point);
      image.removeEventListener("pointerleave", leave);
      image.removeEventListener("pointercancel", leave);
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
        style={{ aspectRatio: `${width} / ${height}` }}
        sizes="(max-width: 767px) 100vw, 720px"
        preload
        draggable={false}
      />
      <canvas ref={overlay} width={width} height={height} aria-hidden="true" />
    </div>
  );
}
