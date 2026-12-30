"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import desktopDark from "@/public/images/home/dashboard-desktop-dark.webp";
import desktopLight from "@/public/images/home/dashboard-desktop-light.webp";
import phoneDark from "@/public/images/home/dashboard-phone-dark.webp";
import phoneLight from "@/public/images/home/dashboard-phone-light.webp";
import { cn } from "@/lib/utils";

const DESCRIPTION = "A learner opens a lesson from the dashboard, answers two questions, passes, and sees their progress go from 64% to 73%";

/** First frames, shown until the recording plays. Hidden ones are never downloaded. */
const FIRST_FRAMES = [
  { image: desktopLight, show: "hidden sm:block sm:dark:hidden" },
  { image: desktopDark, show: "hidden sm:dark:block" },
  { image: phoneLight, show: "sm:hidden dark:hidden" },
  { image: phoneDark, show: "hidden dark:block sm:dark:hidden" },
];

/**
 * The learner dashboard in use, recorded with a sample account. Phones get a recording of the phone layout.
 * It waits for a tap where the visitor asks for less motion or less data, and rests while off screen.
 */
export function DashboardRecording() {
  const video = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const size = window.matchMedia("(min-width: 40rem)").matches ? "desktop" : "phone";
    const theme = document.documentElement.classList.contains("dark") ? "dark" : "light";
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    paused.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(connection?.saveData);
    element.preload = paused.current ? "none" : "auto";
    element.src = `/videos/dashboard-${size}-${theme}.mp4`;

    let observer: IntersectionObserver | undefined;
    // Let the page finish arriving before anything moves inside the recording
    const wait = window.setTimeout(() => {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) element.pause();
        else if (!paused.current) element.play().catch(() => undefined);
      });
      observer.observe(element);
    }, 1200);
    return () => {
      window.clearTimeout(wait);
      observer?.disconnect();
    };
  }, []);

  function toggle() {
    const element = video.current;
    if (!element) return;
    paused.current = !element.paused;
    if (element.paused) element.play().catch(() => undefined);
    else element.pause();
  }

  return (
    <figure>
      <div className="relative aspect-[13/24] overflow-hidden rounded-xl border border-border-strong/60 bg-background shadow-[0_24px_48px_-28px_rgb(20_20_21/0.25)] sm:aspect-[16/10]">
        {FIRST_FRAMES.map(({ image, show }) => (
          <Image key={image.src} src={image} alt="" fetchPriority="high" sizes="(min-width: 1152px) 1104px, 100vw" className={cn("absolute inset-0 size-full object-cover", show)} />
        ))}
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          aria-label={DESCRIPTION}
          onPlaying={() => {
            setPlaying(true);
            setStarted(true);
          }}
          onPause={() => setPlaying(false)}
          className={cn("absolute inset-0 size-full object-cover", started ? "opacity-100" : "opacity-0")}
        />
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-4 text-sm text-muted-foreground">
        The learner dashboard, recorded with a sample account.
        <button type="button" onClick={toggle} className="-my-1 shrink-0 rounded-sm px-1 py-2 font-medium text-foreground underline-offset-4 hover:underline">
          {playing ? "Pause" : "Play"}
        </button>
      </figcaption>
    </figure>
  );
}
