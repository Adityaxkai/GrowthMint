"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";

export default function ScrollProvider({ children }) {
  const lenisRef = useRef(null);

  useEffect(() => {
    // We only initialize Lenis on the main window if there is no WebGL ScrollControls 
    // container intercepting scroll, or we target the custom scroll container.
    // Drei's ScrollControls creates an internal scroll wrapper.
    // Let's search for Drei's scroll container and bind Lenis to it for ultra-smooth easing!
    let lenis = null;

    const initLenis = () => {
      // Find Drei's ScrollControls container (a div with overflow-y: scroll or auto inside the canvas wrapper)
      const canvasWrapper = document.querySelector('div[style*="position: absolute"]');
      const allDivs = Array.from(document.querySelectorAll("div"));
      const scrollContainer = allDivs.find((el) => {
        const s = el.style;
        return s.overflowY === "scroll" || s.overflow === "scroll" || s.overflowY === "auto";
      });

      if (scrollContainer) {
        lenis = new Lenis({
          wrapper: scrollContainer, // Bind Lenis to Drei's scroll wrapper
          content: scrollContainer.firstElementChild, // Bind Lenis to Drei's content scroll container
          duration: 1.0,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // smooth exponential ease-out
          smooth: true,
          mouseMultiplier: 0.95,
          smoothTouch: false,
        });

        // Frame tick loop
        let rafId;
        const raf = (time) => {
          lenis.raf(time);
          rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);

        lenisRef.current = lenis;

        return () => {
          cancelAnimationFrame(rafId);
          lenis.destroy();
        };
      } else {
        // Fallback: Initialize on window
        lenis = new Lenis({
          duration: 1.0,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smooth: true,
        });

        let rafId;
        const raf = (time) => {
          lenis.raf(time);
          rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);

        lenisRef.current = lenis;

        return () => {
          cancelAnimationFrame(rafId);
          lenis.destroy();
        };
      }
    };

    // Poll until Drei scroll container is mounted
    let cleanup = null;
    const pollInterval = setInterval(() => {
      const allDivs = Array.from(document.querySelectorAll("div"));
      const found = allDivs.find((el) => el.style.overflowY === "scroll" || el.style.overflow === "scroll");
      if (found) {
        cleanup = initLenis();
        clearInterval(pollInterval);
      }
    }, 150);

    // Fallback init
    setTimeout(() => {
      if (!lenis) {
        cleanup = initLenis();
        clearInterval(pollInterval);
      }
    }, 1000);

    return () => {
      clearInterval(pollInterval);
      if (cleanup) cleanup();
    };
  }, []);

  return <>{children}</>;
}
