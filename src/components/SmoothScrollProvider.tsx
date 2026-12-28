"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export default function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const lenis = new Lenis({
      lerp: 0.08,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
      infinite: false,
    });

    const handleStop  = () => lenis.stop();
    const handleStart = () => lenis.start();
    const handleJump  = (e: Event) => lenis.scrollTo((e as CustomEvent<number>).detail, { immediate: true, force: true });
    window.addEventListener("lenis:jump",  handleJump);
    window.addEventListener("lenis:stop",  handleStop);
    window.addEventListener("lenis:start", handleStart);

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      window.removeEventListener("lenis:jump",  handleJump);
      window.removeEventListener("lenis:stop",  handleStop);
      window.removeEventListener("lenis:start", handleStart);
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
