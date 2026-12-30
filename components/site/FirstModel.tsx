"use client";

import { useState, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

/** x is the size of the flat and y the yearly rent, both as a percentage of the plot. */
interface Flat {
  x: number;
  y: number;
}

// Made-up rents, spread around a straight line
const FLATS: Flat[] = [
  { x: 6, y: 13 },
  { x: 13, y: 9 },
  { x: 19, y: 24 },
  { x: 27, y: 19 },
  { x: 33, y: 35 },
  { x: 40, y: 27 },
  { x: 46, y: 46 },
  { x: 54, y: 41 },
  { x: 59, y: 58 },
  { x: 67, y: 50 },
  { x: 73, y: 71 },
  { x: 81, y: 63 },
  { x: 86, y: 82 },
  { x: 94, y: 76 },
];

const SIZE = { min: 20, max: 220 };
const RENT_MAX = 14;
const ASK = 140;
const MOST = 60;

const toX = (size: number) => ((size - SIZE.min) / (SIZE.max - SIZE.min)) * 100;

/** Ordinary least squares: the first model most courses teach. */
function fit(flats: Flat[]) {
  const n = flats.length;
  const meanX = flats.reduce((sum, flat) => sum + flat.x, 0) / n;
  const meanY = flats.reduce((sum, flat) => sum + flat.y, 0) / n;
  const over = flats.reduce((sum, flat) => sum + (flat.x - meanX) * (flat.y - meanY), 0);
  const under = flats.reduce((sum, flat) => sum + (flat.x - meanX) ** 2, 0);
  const slope = under ? over / under : 0;
  return { slope, start: meanY - slope * meanX };
}

/**
 * A working model on a page of an exercise book. It learns rent from flat size,
 * and learns again each time a visitor marks another flat.
 */
export function FirstModel({ className }: { className?: string }) {
  const [added, setAdded] = useState<Flat[]>([]);
  const model = fit([...FLATS, ...added]);
  const askX = toX(ASK);
  const answer = Math.max(0, Math.min(100, model.start + model.slope * askX));
  const rent = ((answer / 100) * RENT_MAX).toFixed(1);

  function mark(flat: Flat) {
    setAdded((current) => (current.length >= MOST ? current : [...current, flat]));
  }

  function markAt(event: MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    mark({ x: ((event.clientX - box.left) / box.width) * 100, y: ((box.bottom - event.clientY) / box.height) * 100 });
  }

  return (
    <figure data-model className={cn("flex flex-col", className)}>
      {/* Pointer shortcut only. The buttons below do the same from a keyboard. */}
      <div className="relative min-h-0 flex-1 cursor-crosshair ruled-paper border-b-2 border-l-2 border-b-ink border-l-margin-line" onClick={markAt}>
        <svg data-line viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full overflow-hidden text-ink">
          <path
            d={`M 0 ${100 - model.start} L 100 ${100 - model.start - model.slope * 100}`}
            stroke="currentColor"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
            className="transition-[d] duration-300 ease-out"
          />
          <path d={`M ${askX} 100 L ${askX} ${100 - answer}`} stroke="var(--margin-line)" strokeWidth="1.5" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" className="transition-[d] duration-300 ease-out" />
        </svg>

        {[...FLATS, ...added].map((flat, index) => (
          <svg
            key={index}
            data-cross
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="pointer-events-none absolute size-3 -translate-x-1/2 translate-y-1/2 text-ink"
            style={{ left: `${flat.x}%`, bottom: `${flat.y}%` }}
          >
            <path d="M1.5 1.5 10.5 10.5 M10.5 1.5 1.5 10.5" stroke="currentColor" strokeWidth={index < FLATS.length ? 1.5 : 2.5} strokeLinecap="round" />
          </svg>
        ))}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-3.5 -translate-x-1/2 translate-y-1/2 rounded-full border-[2.5px] border-margin-line bg-background transition-[bottom] duration-300 ease-out"
          style={{ left: `${askX}%`, bottom: `${answer}%` }}
        />
        <p
          aria-live="polite"
          className="pointer-events-none absolute bottom-4 ml-3 bg-background px-1 text-sm leading-5 text-foreground"
          style={{ left: `${askX}%` }}
        >
          {ASK} m² flat
          <span className="block font-medium tabular-nums">₦{rent}m a year</span>
        </p>
        <span aria-hidden="true" className="pointer-events-none absolute left-4 top-3 text-sm text-muted-foreground">
          Rent
        </span>
      </div>

      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3 text-sm text-muted-foreground">
        <span>
          Each cross is a flat and the line is what the model has learned. {added.length > 0 && "It just learned again. "}The rents are made up.
        </span>
        <span className="flex gap-4">
          <button
            type="button"
            className="rounded-sm font-medium text-primary underline-offset-4 hover:underline"
            onClick={() => mark({ x: 8 + Math.random() * 84, y: 8 + Math.random() * 80 })}
          >
            Mark a flat
          </button>
          {added.length > 0 && (
            <button type="button" className="rounded-sm font-medium text-primary underline-offset-4 hover:underline" onClick={() => setAdded([])}>
              Start again
            </button>
          )}
        </span>
      </figcaption>
    </figure>
  );
}
