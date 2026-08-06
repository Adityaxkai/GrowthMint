"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ScrollControls, Scroll, useScroll, Environment, Icosahedron, MeshDistortMaterial } from "@react-three/drei";
import { useRef, useMemo, useState, useEffect, useCallback, Suspense, lazy } from "react";
import * as THREE from "three";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";

import Navbar        from "./Navbar";
import { Toaster } from "react-hot-toast";
import ParticleNetwork from "./ParticleNetwork";

// ─── Lazy-loaded below-fold sections ─────────────────────────────────────────
import ServiceList from "./ServiceList";
import LeadForm   from "./LeadForm";
import Footer     from "./Footer";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function ss(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

// ─── Theme controller — drives CSS vars + scene.background ───────────────────
const BG_WHITE = new THREE.Color("#ffffff");
const BG_DARK  = new THREE.Color("#09090f");
const BG_BLUE  = new THREE.Color("#e0f2fe");

function ThemeController() {
  const scroll = useScroll();
  const { scene } = useThree();
  
  // Cache to store last applied CSS variable values to prevent layout thrashing
  const cache = useRef({
    text: "",
    muted: "",
    cardBg: "",
    bgHex: "",
    titleGradient: "",
    navbarBg: ""
  });

  useFrame(() => {
    const o = scroll.offset;

    // White 0.00–0.22  ➜  Dark 0.22–0.55  ➜  Blue 0.55–1.00
    let bg, text, muted, cardBg, navbarBg;
    if (o < 0.22) {
      const t = ss(0.15, 0.24, o);
      bg    = BG_WHITE.clone().lerp(BG_DARK,  t);
      text  = t < 0.5 ? "#000000" : "#ffffff";
      muted = t < 0.5 ? "#475569" : "#a1a1aa";
      cardBg = t < 0.5 ? "rgba(255, 255, 255, 0.65)" : "rgba(18, 18, 29, 0.70)";
      navbarBg = t < 0.5 ? "rgba(241, 245, 249, 0.88)" : "rgba(30, 41, 59, 0.85)";
    } else if (o < 0.55) {
      bg    = BG_DARK;
      text  = "#ffffff";
      muted = "#a1a1aa";
      cardBg = "rgba(18, 18, 29, 0.70)";
      navbarBg = "rgba(30, 41, 59, 0.85)";
    } else {
      const t = ss(0.54, 0.64, o);
      bg    = BG_DARK.clone().lerp(BG_BLUE, t);
      text  = t > 0.5 ? "#0f172a" : "#ffffff";
      muted = t > 0.5 ? "#475569" : "#a1a1aa";
      cardBg = t > 0.5 ? "rgba(219, 234, 254, 0.65)" : "rgba(18, 18, 29, 0.70)";
      navbarBg = t > 0.5 ? "rgba(203, 213, 225, 0.88)" : "rgba(30, 41, 59, 0.85)";
    }

    let titleGradient;
    if (o < 0.22) {
      const t = ss(0.15, 0.24, o);
      titleGradient = t < 0.5 
        ? "linear-gradient(135deg, #2b2585 0%, #4f46e5 35%, #06b6d4 70%, #059669 100%)" 
        : "linear-gradient(135deg, #c7d2fe 0%, #6366f1 35%, #22d3ee 70%, #34d399 100%)";
    } else if (o < 0.55) {
      titleGradient = "linear-gradient(135deg, #c7d2fe 0%, #6366f1 35%, #22d3ee 70%, #34d399 100%)";
    } else {
      const t = ss(0.54, 0.64, o);
      titleGradient = t > 0.5 
        ? "linear-gradient(135deg, #2b2585 0%, #4f46e5 35%, #06b6d4 70%, #059669 100%)" 
        : "linear-gradient(135deg, #c7d2fe 0%, #6366f1 35%, #22d3ee 70%, #34d399 100%)";
    }

    if (!scene.background || !(scene.background instanceof THREE.Color)) {
      scene.background = new THREE.Color("#ffffff");
    }
    scene.background.lerp(bg, 0.18);

    if (typeof document !== "undefined") {
      // Only set styling properties if they actually changed to prevent DOM reflow thrashing
      if (cache.current.text !== text) {
        document.documentElement.style.setProperty("--theme-text", text);
        cache.current.text = text;
      }
      if (cache.current.muted !== muted) {
        document.documentElement.style.setProperty("--theme-text-muted", muted);
        cache.current.muted = muted;
      }
      if (cache.current.cardBg !== cardBg) {
        document.documentElement.style.setProperty("--theme-card-bg", cardBg);
        cache.current.cardBg = cardBg;
      }
      if (cache.current.titleGradient !== titleGradient) {
        document.documentElement.style.setProperty("--title-gradient", titleGradient);
        cache.current.titleGradient = titleGradient;
      }
      if (cache.current.navbarBg !== navbarBg) {
        document.documentElement.style.setProperty("--theme-navbar-bg", navbarBg);
        cache.current.navbarBg = navbarBg;
      }
    }
  });

  return null;
}

// ─── Render Controller — conditionally unmounts off-screen scenes ──────────
function RenderController({ children, setVisibleStates }) {
  const scroll = useScroll();

  useFrame(() => {
    const o = scroll.offset;
    // Set visible ranges dynamically (with 0.05 padding buffer for smooth entry)
    setVisibleStates({
      neural: o < 0.38,
      mountains: o >= 0.05 && o < 0.58,
      earth: o >= 0.22 && o < 0.82,
      cards: o >= 0.45,
    });
  });

  return null;
}

// ─── Camera — per-section positions ──────────────────────────────────────────
function CameraMover() {
  const scroll = useScroll();

  useFrame((state, delta) => {
    const o = scroll.offset;

    // Fully continuous camera paths preventing target jumping:
    // Section 1 (Neural Network) → z:13, y:0
    // Section 2 (Mountains)       → z:6,  y:-1
    // Section 3 (Globe / Services)→ z:7,  y:-2
    // Section 4 (Social Cards)    → z:16, y:-0.5

    let tZ, tY;
    if (o < 0.16) {
      tZ = 13; tY = 0;
    } else if (o < 0.30) {
      const p = ss(0.16, 0.30, o);
      tZ = THREE.MathUtils.lerp(13, 6, p);
      tY = THREE.MathUtils.lerp(0, -1, p);
    } else if (o < 0.52) {
      const p = ss(0.30, 0.50, o);
      tZ = THREE.MathUtils.lerp(6, 7, p);
      tY = THREE.MathUtils.lerp(-1, -2, p);
    } else {
      const p = ss(0.52, 0.68, o);
      tZ = THREE.MathUtils.lerp(7, 16, p);
      tY = THREE.MathUtils.lerp(-2, -0.5, p);
    }

    // Faster damp speeds (5.0, 4.5) to keep the camera tightly aligned with scroll inputs
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, tZ, 5.0, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, tY, 4.5, delta);
    state.camera.lookAt(0, state.camera.position.y * 0.5, -4);
  });

  return null;
}

// ─── Crystal fly-through (bridge zone) ───────────────────────────────────────
function FloatingCrystals() {
  const scroll = useScroll();

  const crystals = useMemo(() =>
    Array.from({ length: 12 }).map(() => ({
      pos: [(Math.random() - 0.5) * 28, (Math.random() - 0.5) * 8, -6 - Math.random() * 18],
      rot: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
      scale: 0.12 + Math.random() * 0.5,
      speed: 0.1 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
    })), []);

  const refs = useRef([]);

  useFrame((state, delta) => {
    const o = scroll.offset;
    // Fully visible in Section 2 (about section viewport: 0.15–0.34)
    const enter = ss(0.15, 0.27, o);
    const exit  = 1 - ss(0.28, 0.34, o);
    const vis   = enter * exit;

    refs.current.forEach((ref, i) => {
      if (!ref) return;
      if (ref.material) ref.material.opacity = vis * 0.88;
    });
  });

  return (
    <group>
      {crystals.map((c, i) => (
        <Icosahedron
          key={i}
          ref={el => (refs.current[i] = el)}
          args={[c.scale, 0]}
          position={c.pos}
          rotation={c.rot}
        >
          <meshStandardMaterial
            color="#e0f2fe"
            metalness={0.8}
            roughness={0.2}
            transparent
            opacity={0}
          />
        </Icosahedron>
      ))}
    </group>
  );
}

// ─── Static Platform Showcase Card (Featured Work) ───────────────────────────
function StaticShowcaseCard({ platform, letter, service, likes, rotateY = 0, accentColor }) {
  return (
    <div 
      className="relative w-full rounded-2xl border p-6 select-none overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-[1.03] backdrop-blur-sm pointer-events-auto h-[210px] flex flex-col justify-between"
      style={{
        transform: `perspective(800px) rotateY(${rotateY}deg)`,
        transformStyle: "preserve-3d",
        borderColor: "rgba(0, 0, 0, 0.08)",
        background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.04) 100%), var(--theme-card-bg, rgba(255,255,255,0.85))",
        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.05)",
      }}
    >
      <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl" style={{ backgroundColor: accentColor }} />
      <div className="relative z-10 h-full flex flex-col justify-between text-left">
        <div className="flex justify-between items-start w-full">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white" style={{ backgroundColor: accentColor }}>
              {letter}
            </div>
            <div>
              <p className="text-xs font-bold" style={{ color: "var(--theme-text)" }}>@growthmint.agency</p>
              <p className="text-[10px] text-slate-500 font-medium">{platform}</p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-slate-500 bg-slate-200/40 dark:bg-slate-700/30 px-2 py-0.5 rounded-full">Active</span>
        </div>
        <div className="mt-3">
          <h3 className="text-base font-bold tracking-tight" style={{ color: "var(--theme-text)" }}>{service}</h3>
          <p className="text-xs text-slate-500 mt-1 font-medium">Transforming your brand with AI 🚀</p>
        </div>
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-200/30 w-full text-[11px] font-semibold text-slate-500">
          <span>❤ {likes} Likes</span>
          <span>💬 Comment ↗ Share</span>
        </div>
      </div>
    </div>
  );
}


// ─── Performance detection hook ──────────────────────────────────────────────
function usePerformanceFlags() {
  const [isMobileOrSlow, setIsMobileOrSlow] = useState(false);

  useEffect(() => {
    const checkPerformance = () => {
      if (typeof window === "undefined") return;
      const ua = navigator.userAgent || navigator.vendor || window.opera;
      const isMobileUA = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua);
      const isSmallScreen = window.innerWidth < 1024;
      
      // Basic check for WebGL support
      let hasWebGL = false;
      try {
        const canvas = document.createElement("canvas");
        hasWebGL = !!(window.WebGLRenderingContext && (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")));
      } catch (e) {
        hasWebGL = false;
      }

      setIsMobileOrSlow(isMobileUA || isSmallScreen || !hasWebGL);
    };

    checkPerformance();
    window.addEventListener("resize", checkPerformance, { passive: true });
    return () => window.removeEventListener("resize", checkPerformance);
  }, []);

  return isMobileOrSlow;
}

// ─── Fallback Hero Component for Mobile/Slow Devices ──────────────────────────
function StaticHero() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-12 px-4 bg-slate-50 text-slate-900 overflow-hidden">
      {/* Background radial glows */}
      <div 
        style={{
          position: "absolute",
          top: "-10%",
          right: "-10%",
          width: "60vw",
          height: "60vw",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)",
          filter: "blur(60px)",
          pointerEvents: "none"
        }} 
      />
      <div 
        style={{
          position: "absolute",
          bottom: "-10%",
          left: "-10%",
          width: "60vw",
          height: "60vw",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 70%)",
          filter: "blur(60px)",
          pointerEvents: "none"
        }} 
      />

      <div className="max-w-6xl w-full mx-auto flex flex-col items-center text-center relative z-10">
        <p className="text-xs uppercase tracking-[0.5em] font-semibold text-indigo-600 mb-5">
          AI-Powered Digital Agency
        </p>
        <h1 
          className="text-5xl md:text-8xl font-bold tracking-tighter mb-6 text-slate-900 select-none"
          style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.05))" }}
        >
          GrowthMint
        </h1>
        <p className="text-lg md:text-xl max-w-2xl font-medium tracking-tight text-slate-600 mb-10">
          We build futuristic 3D web apps, AI-driven brands &amp; growth systems.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-16 items-center">
          <a
            href="#services"
            onClick={(e) => {
              e.preventDefault();
              const target = document.getElementById("services");
              if (target) {
                target.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="px-8 py-3.5 rounded-full text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-md transition-all duration-300 w-full sm:w-auto"
          >
            Explore Services
          </a>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              const target = document.getElementById("contact");
              if (target) {
                target.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="px-8 py-3.5 rounded-full text-sm font-bold bg-white text-slate-850 border border-slate-200 hover:bg-slate-50 transition-all duration-300 w-full sm:w-auto"
          >
            Let's Talk
          </a>
        </div>


      </div>
    </section>
  );
}

// ─── Fallback Work Component for Mobile/Slow Devices ──────────────────────────
function StaticWork() {
  const PLATFORMS = [
    { name: "Instagram", letter: "IG", grad: "linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)", service: "🌐 Web Development", likes: "4.2K" },
    { name: "LinkedIn",  letter: "in", grad: "linear-gradient(135deg, #0077b5, #004182)",            service: "📱 App Development",  likes: "1.8K" },
    { name: "Twitter/X", letter: "X",  grad: "linear-gradient(135deg, #14171a, #2d2d2d)",            service: "🤖 AI Automation",    likes: "3.1K" },
    { name: "Facebook",  letter: "f",  grad: "linear-gradient(135deg, #1877f2, #0a53b5)",            service: "🎨 Logo Design",      likes: "2.6K" },
    { name: "Instagram", letter: "IG", grad: "linear-gradient(135deg, #f77737, #e1306c)",            service: "📈 Social Growth",    likes: "5.9K" },
    { name: "YouTube",   letter: "▶",  grad: "linear-gradient(135deg, #ff0000, #cc0000)",            service: "✨ UI/UX Design",     likes: "2.2K" },
  ];

  return (
    <section className="py-20 bg-slate-950 text-white" id="work">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.45em] font-semibold text-cyan-400 mb-4">
            Our Showcase
          </p>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4 text-white">
            Featured Work.
          </h2>
          <p className="max-w-xl mx-auto text-slate-400 text-base">
            Explore our campaigns, interfaces, and development solutions built for global brands.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {PLATFORMS.map((p, i) => (
            <div 
              key={i}
              className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 flex flex-col shadow-lg transition-transform duration-300 hover:-translate-y-2 hover:border-slate-700"
              style={{ minHeight: "420px" }}
            >
              {/* Header Bar */}
              <div className="flex items-center gap-3 p-4 bg-slate-950 border-b border-slate-800">
                <div 
                  className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs text-white"
                  style={{ background: p.grad }}
                >
                  {p.letter}
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-200">@growthmint.agency</span>
                  <span className="text-[10px] text-slate-500 font-medium">{p.name}</span>
                </div>
              </div>

              {/* Graphic/Visual Block */}
              <div 
                className="flex-1 flex flex-col items-center justify-center p-6 relative select-none"
                style={{ background: p.grad }}
              >
                <div className="absolute inset-0 bg-black/10" />
                <span className="text-8xl font-black text-white/10 relative z-10">G</span>
                <span className="text-base font-extrabold text-white/80 relative z-10 mt-2">GrowthMint</span>
              </div>

              {/* Body details */}
              <div className="p-5 text-left bg-slate-900 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">{p.service}</h3>
                  <p className="text-xs text-slate-400">Transform your brand with AI 🚀</p>
                </div>

                {/* Bottom Bar */}
                <div className="flex items-center justify-between mt-6 pt-3 border-t border-slate-800 text-xs font-bold text-slate-450">
                  <div className="flex items-center gap-3">
                    <span className="text-rose-500 font-semibold">❤ {p.likes}</span>
                    <span>💬 12</span>
                  </div>
                  <span>↗ Share</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Scene3D() {
  const isMobile = usePerformanceFlags();
  const [is3DActive, setIs3DActive] = useState(false);
  const heroRef = useRef(null);
  const [visible, setVisible] = useState({
    neural: true,
    mountains: false,
    earth: false,
    cards: false,
  });

  useEffect(() => {
    if (!isMobile) {
      setIs3DActive(true);
    }
  }, [isMobile]);

  const heroMouseX = useMotionValue(0);
  const heroMouseY = useMotionValue(0);
  
  const heroRotateX = useSpring(useTransform(heroMouseY, [-300, 300], [8, -8]), { damping: 25, stiffness: 220 });
  const heroRotateY = useSpring(useTransform(heroMouseX, [-300, 300], [-8, 8]), { damping: 25, stiffness: 220 });

  const handleHeroMouseMove = (e) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    heroMouseX.set(e.clientX - rect.left - rect.width / 2);
    heroMouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleHeroMouseLeave = () => {
    heroMouseX.set(0);
    heroMouseY.set(0);
  };

  if (!is3DActive || isMobile) {
    return (
      <div className="relative min-h-screen bg-slate-50 text-slate-900 font-sans">
        <Navbar />
        <Toaster position="top-center" />
        <main>
          <StaticHero />

          {/* Bridge: "Engineering the Future" */}
          <div 
            className="relative z-10 py-24 flex flex-col items-center justify-center text-center px-4" 
            style={{ backgroundColor: "#09090f", color: "#ffffff" }}
            id="about"
          >
            <p className="text-xs uppercase tracking-[0.45em] font-semibold text-slate-400 mb-4">
              What We Do
            </p>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter text-white">
              Engineering<br />the Future.
            </h2>
            <div className="mt-8 w-px h-14 mx-auto bg-slate-800" />
          </div>

          {/* Services */}
          <div className="relative z-10 py-16 bg-white" id="services">
            <ServiceList />
          </div>

          {/* Work */}
          <StaticWork />

          {/* Contact */}
          <div className="relative z-10 py-16 bg-white" id="contact">
            <LeadForm />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="w-screen h-screen fixed inset-0 z-0">
      <Navbar />
      
      {/* Container wrapper for ThreeJS layout */}
      <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        <Canvas
          camera={{ position: [0, 0, 13], fov: 46 }}
          dpr={1}
          gl={{
            powerPreference: "high-performance",
            antialias: true,
            alpha: false,
            stencil: false,
            depth: true
          }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[8, 10, 8]} intensity={1.2} />
          <directionalLight position={[-6, 4, -6]} intensity={0.4} color="#aaccff" />
          <Environment preset="studio" />

          {/* Snappy scroll damping (0.15) for smooth scroll matching */}
          <ScrollControls pages={7.2} damping={0.15} distance={1}>
            <ThemeController />
            <CameraMover />
            <RenderController setVisibleStates={setVisible} />

            {/* Section 1 — AI Neural Network hero */}
            {/* Removed NeuralNetwork per request */}

            {/* Section 2 — Floating Crystals (in place of HorrorMountains) */}
            {visible.mountains && <FloatingCrystals />}

            {/* Section 3 — Earth Globe (Removed per request) */}

            {/* Section 4 — Social Media Feed (Removed per request) */}
            
            {/* Floating Chrome/Platinum Bubbles (Removed per request) */}

            {/* HTML Overlay (contains text) */}
            <Scroll html style={{ width: "100%", height: "100%" }}>
              <div className="relative font-sans" style={{ color: "var(--theme-text, #000)" }}>
                <Toaster position="top-center" />

              <main>
                {/* ── Hero ── */}
                <section className="relative h-screen flex flex-col items-center justify-center text-center px-4 pointer-events-none">
                  {/* Interactive Antigravity Particle Network */}
                  <ParticleNetwork />



                  {/* ── 3D Pop-Out Hero Heading Block ── */}
                  <motion.div
                    ref={heroRef}
                    onMouseMove={handleHeroMouseMove}
                    onMouseLeave={handleHeroMouseLeave}
                    style={{
                      rotateX: heroRotateX,
                      rotateY: heroRotateY,
                      transformStyle: "preserve-3d",
                    }}
                    className="flex flex-col items-center justify-center pointer-events-auto max-w-4xl mx-auto"
                  >
                    <p
                      className="text-xs uppercase tracking-[0.5em] font-semibold mb-5 transition-colors duration-700"
                      style={{ 
                        color: "#000000",
                        transform: "translateZ(30px)",
                        transformStyle: "preserve-3d"
                      }}
                    >
                      AI-Powered Digital Agency
                    </p>
                    <h1
                      className="text-7xl md:text-9xl font-bold tracking-tighter mb-6 transition-colors duration-700 select-none"
                      style={{ 
                        color: "#000000",
                        transform: "translateZ(75px)",
                        transformStyle: "preserve-3d",
                        filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.18)) drop-shadow(0 16px 32px rgba(0,0,0,0.12))"
                      }}
                    >
                      GrowthMint
                    </h1>
                    <p
                      className="text-xl md:text-2xl max-w-2xl font-medium tracking-tight transition-colors duration-700"
                      style={{ 
                        color: "#000000",
                        transform: "translateZ(45px)",
                        transformStyle: "preserve-3d"
                      }}
                    >
                      We build futuristic 3D web apps, AI-driven brands &amp; growth systems.
                    </p>
                    <div 
                      className="mt-10 flex gap-4 pointer-events-auto"
                      style={{
                        transform: "translateZ(55px)",
                        transformStyle: "preserve-3d"
                      }}
                    >
                      <a
                        href="#services"
                        onClick={(e) => {
                          e.preventDefault();
                          const scrollContainer = document.querySelector('div[style*="overflow"]');
                          const target = document.getElementById("services");
                          if (scrollContainer && target) {
                            const top = target.getBoundingClientRect().top + scrollContainer.scrollTop;
                            scrollContainer.scrollTo({ top: top - 60, behavior: "smooth" });
                          }
                        }}
                        className="px-7 py-3 rounded-full text-sm font-semibold transition-all duration-300 border cursor-pointer"
                        style={{
                          backgroundColor: "var(--theme-text)",
                          color: "var(--background, #fff)",
                          borderColor: "var(--theme-text)",
                        }}
                      >
                        Explore Services
                      </a>
                      <a
                        href="#contact"
                        onClick={(e) => {
                          e.preventDefault();
                          const scrollContainer = document.querySelector('div[style*="overflow"]');
                          const target = document.getElementById("contact");
                          if (scrollContainer && target) {
                            const top = target.getBoundingClientRect().top + scrollContainer.scrollTop;
                            scrollContainer.scrollTo({ top: top - 60, behavior: "smooth" });
                          }
                        }}
                        className="px-7 py-3 rounded-full text-sm font-semibold transition-all duration-300 border cursor-pointer"
                        style={{
                          backgroundColor: "transparent",
                          color: "var(--theme-text)",
                          borderColor: "var(--theme-text)",
                          opacity: 0.7,
                        }}
                      >
                        Let's Talk
                      </a>
                    </div>
                  </motion.div>
                </section>

                {/* ── Bridge: "Engineering the Future" ── */}
                <div className="relative z-10 h-[55vh] flex flex-col items-center justify-center text-center px-4 pointer-events-none" id="about">
                  <p
                    className="text-xs uppercase tracking-[0.45em] font-semibold mb-4 transition-colors duration-700"
                    style={{ color: "var(--theme-text-muted)" }}
                  >
                    What We Do
                  </p>
                  <h2
                    className="text-4xl md:text-6xl font-bold tracking-tighter transition-colors duration-700"
                    style={{ color: "var(--theme-text)" }}
                  >
                    Engineering<br />the Future.
                  </h2>
                  <div
                    className="mt-8 w-px h-14 mx-auto"
                    style={{ backgroundColor: "var(--theme-text-muted)", opacity: 0.35 }}
                  />
                </div>

                {/* ── Services ── */}
                <div className="relative z-10 pb-[18vh]" id="services">
                  {/* Interactive Antigravity Particle Network Background in place of Globe */}
                  <ParticleNetwork />
                  <div className="relative z-10">
                    <ServiceList />
                  </div>
                </div>

                {/* ── Featured Work (Social Proof Section) ── */}
                <div className="relative z-10 py-[12vh] flex flex-col items-center justify-center text-center px-4" id="work">
                  {/* Interactive Antigravity Particle Network Background in place of 3D Cards */}
                  <ParticleNetwork />
                  <div className="relative z-10 w-full max-w-7xl mx-auto">
                    <p className="text-xs uppercase tracking-[0.45em] font-semibold mb-4 transition-colors duration-700" style={{ color: "var(--theme-text-muted)" }}>
                      Our Showcase
                    </p>
                    <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6 transition-colors duration-700" style={{ color: "var(--theme-text)" }}>
                      Featured Work.
                    </h2>
                    <p className="max-w-xl mx-auto text-lg transition-colors duration-300 mb-12" style={{ color: "var(--theme-text-muted)" }}>
                      Interact with our live social campaign highlight cards floating in the space below.
                    </p>
                    
                    {/* Showcase cards grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
                      <StaticShowcaseCard platform="Instagram" letter="IG" service="🌐 Web Development" likes="4.2K" rotateY={8} accentColor="#e1306c" />
                      <StaticShowcaseCard platform="LinkedIn" letter="in" service="📱 App Development" likes="1.8K" rotateY={-6} accentColor="#0077b5" />
                      <StaticShowcaseCard platform="Twitter/X" letter="X" service="🤖 AI Automation" likes="3.1K" rotateY={5} accentColor="#000000" />
                      <StaticShowcaseCard platform="Facebook" letter="f" service="🎨 Logo Design" likes="2.6K" rotateY={-8} accentColor="#1877f2" />
                      <StaticShowcaseCard platform="Instagram" letter="IG" service="📈 Social Growth" likes="5.9K" rotateY={6} accentColor="#833ab4" />
                      <StaticShowcaseCard platform="YouTube" letter="▶" service="✨ UI/UX Design" likes="2.2K" rotateY={-5} accentColor="#ff0000" />
                    </div>
                  </div>
                </div>

                {/* ── Contact ── */}
                <div className="relative z-10 py-[8vh]" id="contact">
                  {/* Interactive Antigravity Particle Network Background in place of Bubbles */}
                  <ParticleNetwork />
                  <div className="relative z-10">
                    <LeadForm />
                  </div>
                </div>
              </main>

              <Footer />
            </div>
          </Scroll>
        </ScrollControls>
      </Canvas>
      </div>
    </div>
  );
}
