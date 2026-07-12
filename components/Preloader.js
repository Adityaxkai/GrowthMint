"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Preloader({ onComplete }) {
  const [phase, setPhase] = useState("loading"); // "loading" | "reveal" | "done"

  useEffect(() => {
    // Total display time for a minimal, premium animation loop (1.8s loading + reveal)
    const timer = setTimeout(() => {
      setPhase("reveal");
      const doneTimer = setTimeout(() => {
        setPhase("done");
        if (onComplete) onComplete();
      }, 1000);
      return () => clearTimeout(doneTimer);
    }, 2100);

    return () => clearTimeout(timer);
  }, [onComplete]);

  // Premium cubic-bezier for a cinematic "ease-in" dynamic wipe (starts slow, snaps out fast, or custom graceful curve)
  const premiumEaseIn = [0.89, 0.03, 0.68, 0.22]; 
  const premiumRevealEase = [0.76, 0, 0.24, 1]; // Smooth signature curve for the reveal transition

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: premiumEaseIn }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            background: "#ffffff", // Pure, premium light-theme background
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {/* Subtle warm & cool lighting glows to add depth to the white space */}
          <div style={{
            position: "absolute",
            width: "60vw",
            height: "60vw",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(99,102,241,0.04) 0%, transparent 70%)",
            top: "-10%",
            right: "-10%",
            pointerEvents: "none",
            filter: "blur(60px)"
          }} />
          <div style={{
            position: "absolute",
            width: "60vw",
            height: "60vw",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(6,182,212,0.03) 0%, transparent 70%)",
            bottom: "-10%",
            left: "-10%",
            pointerEvents: "none",
            filter: "blur(60px)"
          }} />

          {/* Premium Thin Grid lines - Light Theme */}
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {/* Vertical Left Line */}
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 1.5, ease: premiumRevealEase }}
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: "20%",
                width: "1px",
                background: "linear-gradient(to bottom, rgba(99,102,241,0) 0%, rgba(99,102,241,0.08) 50%, rgba(99,102,241,0) 100%)",
                transformOrigin: "top",
              }}
            />
            {/* Vertical Right Line */}
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 1.5, ease: premiumRevealEase, delay: 0.1 }}
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                right: "20%",
                width: "1px",
                background: "linear-gradient(to bottom, rgba(99,102,241,0) 0%, rgba(99,102,241,0.08) 50%, rgba(99,102,241,0) 100%)",
                transformOrigin: "bottom",
              }}
            />
            {/* Horizontal Top Accent */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.5, ease: premiumRevealEase, delay: 0.2 }}
              style={{
                position: "absolute",
                top: "15%",
                left: "10%",
                right: "10%",
                height: "1px",
                background: "linear-gradient(to right, transparent, rgba(99,102,241,0.05), transparent)",
                transformOrigin: "left",
              }}
            />
          </div>

          {/* Main Logo & Typography Block */}
          <div style={{ textAlign: "center", position: "relative", zIndex: 10 }}>
            {/* Premium Logo Mark with smooth elevation and double shadow layers */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: premiumRevealEase }}
              style={{ position: "relative", margin: "0 auto 1.75rem", width: "4.5rem", height: "4.5rem" }}
            >
              {/* Soft neon ambient back-shadow */}
              <div style={{
                position: "absolute",
                inset: -4,
                borderRadius: "50%",
                background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(6,182,212,0.15))",
                filter: "blur(12px)",
                opacity: 0.8,
              }} />
              
              {/* White outer border layer */}
              <div style={{
                position: "relative",
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                background: "#ffffff",
                border: "1px solid rgba(99,102,241,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 10px 30px rgba(99, 102, 241, 0.08), 0 1px 3px rgba(0,0,0,0.02)",
              }}>
                {/* Floating dark circle */}
                <motion.div 
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  style={{
                    width: "3.2rem",
                    height: "3.2rem",
                    borderRadius: "50%",
                    background: "#09090f",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                  }}
                >
                  <span style={{ color: "#ffffff", fontWeight: 900, fontSize: "1.45rem", letterSpacing: "-0.04em" }}>G</span>
                </motion.div>
              </div>
            </motion.div>

            {/* Typography */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: premiumRevealEase, delay: 0.15 }}
              style={{
                fontSize: "clamp(2.2rem, 5.5vw, 3.25rem)",
                fontWeight: 800,
                letterSpacing: "-0.04em",
                color: "#0f172a",
                lineHeight: 1.1,
                margin: 0,
              }}
            >
              GrowthMint
            </motion.h1>

            {/* Subtle thin separator line */}
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: 40 }}
              transition={{ duration: 1.2, ease: premiumRevealEase, delay: 0.3 }}
              style={{
                height: "1px",
                background: "rgba(99,102,241,0.25)",
                margin: "0.85rem auto 0",
              }}
            />

            {/* Dynamic tagline */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 0.45, duration: 0.8 }}
              style={{
                marginTop: "0.85rem",
                fontSize: "0.65rem",
                letterSpacing: "0.45em",
                fontWeight: 700,
                color: "#475569",
                textTransform: "uppercase",
              }}
            >
              Creative Tech Lab
            </motion.p>
          </div>

          {/* Minimal hairline progress indicator bar */}
          <div style={{
            position: "absolute",
            bottom: "16%",
            width: "140px",
            height: "1.5px",
            background: "rgba(99,102,241,0.06)",
            borderRadius: "9999px",
            overflow: "hidden",
          }}>
            <motion.div
              initial={{ scaleX: 0, originX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.8, ease: [0.76, 0, 0.24, 1] }}
              style={{
                width: "100%",
                height: "100%",
                background: "linear-gradient(90deg, #6366f1, #06b6d4)",
              }}
            />
          </div>

          {/* Reveal Curtain — Wipes out upwards with pure premium ease-in curve */}
          <AnimatePresence>
            {phase === "reveal" && (
              <motion.div
                key="curtain"
                initial={{ scaleY: 1, originY: 1 }}
                animate={{ scaleY: 0 }}
                transition={{ duration: 0.85, ease: premiumEaseIn }}
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "#09090f", // Snappy dark curtain matches the subsequent dark hero sections
                  transformOrigin: "bottom",
                  zIndex: 100,
                }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
