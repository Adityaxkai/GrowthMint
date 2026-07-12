"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let scrollEl = null;
    let rafId = null;

    // @react-three/drei ScrollControls creates a div with position:absolute, overflow-y:scroll
    // We poll until we find it, then listen to its scroll event
    const findContainer = () => {
      // drei's ScrollControls creates this structure inside the canvas parent:
      // div[style*="position: absolute"][style*="overflow"]
      // OR the first child of the canvas wrapper that is scrollable
      const all = Array.from(document.querySelectorAll("div"));
      return all.find((el) => {
        const s = el.style;
        return (
          s.overflowY === "scroll" ||
          s.overflow === "scroll" ||
          s.overflowY === "auto" ||
          el.dataset.scrollContainer === "true"
        );
      });
    };

    const onScroll = () => {
      if (scrollEl) {
        setScrolled(scrollEl.scrollTop > 20);
      }
    };

    const pollInterval = setInterval(() => {
      const found = findContainer();
      if (found) {
        scrollEl = found;
        scrollEl.addEventListener("scroll", onScroll, { passive: true });
        clearInterval(pollInterval);
        // Set initial state
        onScroll();
      }
    }, 100);

    // Also fallback to window scroll
    const windowScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", windowScroll, { passive: true });

    return () => {
      clearInterval(pollInterval);
      if (rafId) cancelAnimationFrame(rafId);
      if (scrollEl) scrollEl.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", windowScroll);
    };
  }, []);

  const scrollToId = (id) => {
    const targetElement = document.getElementById(id);
    if (!targetElement) return;
    const all = Array.from(document.querySelectorAll("div"));
    const scrollEl = all.find((el) => {
      const s = el.style;
      return s.overflowY === "scroll" || s.overflow === "scroll" || s.overflowY === "auto";
    });
    if (scrollEl) {
      const rect = targetElement.getBoundingClientRect();
      const containerRect = scrollEl.getBoundingClientRect();
      const top = rect.top - containerRect.top + scrollEl.scrollTop - 70;
      scrollEl.scrollTo({ top, behavior: "smooth" });
    } else {
      const top = targetElement.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        backgroundColor: scrolled ? "rgba(241, 245, 249, 0.92)" : "transparent",
        borderBottom: scrolled ? "1px solid rgba(148, 163, 184, 0.3)" : "1px solid transparent",
        paddingTop: scrolled ? "0.2rem" : "0.5rem",
        paddingBottom: scrolled ? "0.2rem" : "0.5rem",
        boxShadow: scrolled ? "0 4px 30px rgba(0,0,0,0.10)" : "none",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(20px)" : "none",
        transition: "background-color 0.4s ease, border-bottom-color 0.4s ease, padding 0.3s ease, box-shadow 0.4s ease, backdrop-filter 0.4s ease",
      }}
    >
      <div style={{ maxWidth: "80rem", margin: "0 auto", padding: "0 3rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
          <div style={{
            width: "1.7rem", height: "1.7rem", borderRadius: "50%",
            background: scrolled ? "#1e293b" : "var(--theme-text, #000)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <span style={{ color: "#ffffff", fontWeight: "800", fontSize: "0.95rem" }}>G</span>
          </div>
          <span style={{ fontSize: "1.1rem", fontWeight: "800", letterSpacing: "-0.03em", color: scrolled ? "#1e293b" : "var(--theme-text, #000)", transition: "color 0.3s" }}>
            GrowthMint
          </span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: "1.8rem", fontSize: "0.875rem", fontWeight: "600", color: scrolled ? "#334155" : "var(--theme-text-muted, #475569)" }}>
          {["services", "about", "work"].map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => { e.preventDefault(); scrollToId(id); }}
              style={{ cursor: "pointer", textTransform: "capitalize", opacity: 1, transition: "opacity 0.2s" }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = 0.6}
              onMouseLeave={(e) => e.currentTarget.style.opacity = 1}
            >
              {id.charAt(0).toUpperCase() + id.slice(1)}
            </a>
          ))}
        </div>

        <a
          href="#contact"
          onClick={(e) => { e.preventDefault(); scrollToId("contact"); }}
          style={{
            padding: "0.35rem 1.1rem",
            borderRadius: "9999px",
            fontSize: "0.82rem",
            fontWeight: "700",
            background: scrolled ? "#1e293b" : "var(--theme-text, #000)",
            color: "#ffffff",
            cursor: "pointer",
            textDecoration: "none",
            boxShadow: "0 4px 14px rgba(0,0,0,0.15)",
            transition: "opacity 0.3s, background 0.4s ease",
            letterSpacing: "-0.01em",
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"}
          onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
        >
          Let&apos;s Talk
        </a>
      </div>
    </motion.nav>
  );
}
