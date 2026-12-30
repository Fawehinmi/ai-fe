"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * Motion for the home page. Mark elements instead of writing animations:
 *   data-hero="title | text | recording" plays once on load (start state in globals.css)
 *   data-reveal                        rises into place when scrolled to
 *   data-stagger                       its children follow each other in
 *   data-photo                         opens like a page being turned over
 *   data-model                         the crosses land, then the line is drawn
 * Nothing moves for people who ask their device for less motion.
 */
export function LandingMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia(root);
      media.add("(prefers-reduced-motion: no-preference)", () => {
        // On a slow connection the words are already on screen by now. Leave them there.
        const title = root.current?.querySelector("[data-hero=title]");
        const late = !title || getComputedStyle(title).visibility === "visible";
        gsap.set("[data-hero]", { visibility: "visible", animation: "none" });
        if (!late) {
          SplitText.create(title, {
            type: "lines",
            ignore: "span",
            mask: "lines",
            autoSplit: true,
            onSplit: (split) => gsap.from(split.lines, { yPercent: 105, duration: 0.9, stagger: 0.09, delay: 0.1, ease: "power3.out", onComplete: () => split.revert() }),
          });
          gsap.from("[data-hero=text]", { y: 16, autoAlpha: 0, duration: 0.7, stagger: 0.1, delay: 0.5, ease: "power3.out" });
          gsap.from("[data-hero=recording]", { y: 96, autoAlpha: 0, duration: 1.1, delay: 0.5, ease: "power3.out" });
        }

        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
          gsap.from(element, { y: 28, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 86%", once: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((element) => {
          gsap.from(element.children, { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 86%", once: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-photo]").forEach((element) => {
          const trigger = { trigger: element, start: "top 82%", once: true };
          gsap.from(element, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "power3.inOut", clearProps: "clipPath", scrollTrigger: trigger });
          gsap.from(element.querySelector("img"), { scale: 1.12, duration: 1.5, ease: "power3.out", scrollTrigger: trigger });
        });
        gsap.utils.toArray<HTMLElement>("[data-model]").forEach((element) => {
          gsap
            .timeline({ scrollTrigger: { trigger: element, start: "top 70%", once: true } })
            .from(element.querySelectorAll("[data-cross]"), { scale: 0.4, autoAlpha: 0, duration: 0.35, stagger: 0.05, ease: "power3.out" })
            .from(element.querySelector("[data-line]"), { clipPath: "inset(0% 100% 0% 0%)", duration: 0.9, ease: "power2.inOut", clearProps: "clipPath" }, "-=0.1");
        });
      });
    },
    { scope: root }
  );

  return <div ref={root}>{children}</div>;
}
