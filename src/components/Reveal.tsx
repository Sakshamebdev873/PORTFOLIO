"use client";

import { useEffect } from "react";

// Scroll reveals for everything below the hero. Elements with [data-reveal] get the class
// "in" when they scroll into view; the CSS does the motion. Waits for the entrance to finish,
// and does nothing for people who prefer reduced motion (content stays visible).
export default function Reveal() {
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    root.classList.add("reveal-ready");

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );
    const start = () => els.forEach((el) => io.observe(el));
    const busy = () => root.classList.contains("entrance-playing") || root.classList.contains("entrance-pending");

    let mo: MutationObserver | null = null;
    if (busy()) {
      mo = new MutationObserver(() => {
        if (!busy()) { mo?.disconnect(); start(); }
      });
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    } else {
      start();
    }
    return () => {
      mo?.disconnect();
      io.disconnect();
      root.classList.remove("reveal-ready");
      els.forEach((el) => el.classList.remove("in"));
    };
  }, []);
  return null;
}
