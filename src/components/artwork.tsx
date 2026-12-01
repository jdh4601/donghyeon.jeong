"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import type home from "@/content/home.json";

export function Artwork({
  src,
  artwork,
}: {
  src: string;
  artwork: typeof home.artwork;
}) {
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open || dismissed) return;
    const outside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !stage.current?.contains(event.target)
      ) {
        setOpen(false);
        setDismissed(true);
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, dismissed]);

  return (
    <figure className="artwork" lang="en">
      <div
        ref={stage}
        className="artwork-stage"
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") {
            setDismissed(false);
            setOpen(true);
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") {
            setOpen(false);
            setDismissed(false);
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            trigger.current?.focus();
            setOpen(false);
            setDismissed(true);
          }
        }}
      >
        <button
          ref={trigger}
          className="artwork-trigger"
          aria-label={`About ${artwork.title} by ${artwork.artist}`}
          aria-expanded={open && !dismissed}
          aria-controls="artwork-label"
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) {
              setDismissed(false);
              setOpen(true);
            }
          }}
          onClick={() => {
            setDismissed(false);
            setOpen(true);
          }}
        >
          <Image
            src={src}
            unoptimized
            alt={artwork.alt}
            width={1555}
            height={1000}
            priority
            sizes="(max-width: 767px) calc(100vw - 48px), 720px"
          />
        </button>
        <div
          id="artwork-label"
          className="artwork-label"
          hidden={!open || dismissed}
        >
          <p className="artwork-artist">{artwork.artist}</p>
          <p className="artwork-title">
            <cite>{artwork.title}</cite>, {artwork.years}
          </p>
          <p className="artwork-description">{artwork.description}</p>
        </div>
      </div>
      <figcaption>
        {artwork.caption ===
        `${artwork.artist}, ${artwork.title}, ${artwork.years}` ? (
          <>
            {artwork.artist}, <cite>{artwork.title}</cite>, {artwork.years}
          </>
        ) : (
          artwork.caption
        )}
      </figcaption>
    </figure>
  );
}
