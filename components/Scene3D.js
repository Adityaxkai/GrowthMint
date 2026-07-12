"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ScrollControls, Scroll, useScroll, Environment, Icosahedron, MeshDistortMaterial } from "@react-three/drei";
import { useRef, useMemo, useState, useCallback, Suspense, lazy } from "react";
import * as THREE from "three";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";

import Navbar        from "./Navbar";
import Preloader     from "./Preloader";
import NeuralNetwork from "./NeuralNetwork";
import HorrorMountains from "./HorrorMountains";
import SupercarScene   from "./SupercarScene";
import SocialCards     from "./SocialCards";
import { Toaster } from "react-hot-toast";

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
      const bgHex = bg.getHexString ? "#" + bg.getHexString() : "#ffffff";
      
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
      if (cache.current.bgHex !== bgHex) {
        document.documentElement.style.setProperty("--theme-bg", bgHex);
        cache.current.bgHex = bgHex;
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
    // Fully visible 0.10–0.24, fades at edges
    const enter = ss(0.08, 0.17, o);
    const exit  = 1 - ss(0.22, 0.32, o);
    const vis   = enter * exit;

    refs.current.forEach((ref, i) => {
      if (!ref) return;
      const c = crystals[i];
      ref.position.y = c.pos[1] + Math.sin(state.clock.elapsedTime * c.speed + c.phase) * 0.4;
      ref.rotation.x += delta * c.speed * 0.45;
      ref.rotation.y += delta * c.speed * 0.65;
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
          <meshPhysicalMaterial
            color="#e0f2fe"
            metalness={0.1}
            roughness={0.02}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
            transparent
            opacity={0}
          />
        </Icosahedron>
      ))}
    </group>
  );
}

// ─── Floating Platinum Bubbles (Contact Zone) ──────────────────────────────
function PlatinumBubbles() {
  const scroll = useScroll();
  const groupRef = useRef();
  const bubbleRefs = useRef([]);

  // Setup 4 large bubbles positioned at the far left and far right flanks of the form
  const bubbles = useMemo(() => [
    // Left side cluster (cX: -7.4, -6.9) - pushed far to the left margin
    { scale: 0.85, cX: -7.4, cY: 0.5,  cZ: -3.5, rX: 0.45, rY: 0.45, speed: 0.6,  phase: 0,           wobbleSpeed: 2.8 },
    { scale: 0.70, cX: -6.9, cY: -1.0, cZ: -3.5, rX: 0.40, rY: 0.40, speed: -0.8, phase: Math.PI / 2, wobbleSpeed: 2.2 },

    // Right side cluster (cX: 7.4, 6.9) - pushed far to the right margin
    { scale: 0.90, cX: 7.4,  cY: 0.5,  cZ: -3.5, rX: 0.45, rY: 0.45, speed: 0.5,  phase: Math.PI,     wobbleSpeed: 2.5 },
    { scale: 0.75, cX: 6.9,  cY: -1.0, cZ: -3.5, rX: 0.40, rY: 0.40, speed: -0.7, phase: (3 * Math.PI)/2, wobbleSpeed: 1.8 }
  ], []);

  useFrame((state, delta) => {
    const o = scroll.offset;
    // Visible in the contact section: enter 0.50→0.65, active, fades out towards the end 0.82→0.96
    const enter = ss(0.50, 0.65, o);
    const exit  = 1 - ss(0.82, 0.96, o);
    const v     = enter * exit;

    if (groupRef.current) {
      groupRef.current.visible = v > 0.002;
    }

    bubbleRefs.current.forEach((ref, i) => {
      if (!ref) return;
      const b = bubbles[i];
      
      // Calculate local orbit around the side centers
      const angle = state.clock.elapsedTime * b.speed + b.phase;
      
      ref.position.x = b.cX + Math.cos(angle) * b.rX;
      ref.position.y = b.cY + Math.sin(angle) * b.rY;
      ref.position.z = b.cZ + Math.cos(angle * 1.5) * 0.4;
      
      // Organic liquid bubble wobble (dynamic scale distortions on X, Y, Z axes)
      const wTime = state.clock.elapsedTime * b.wobbleSpeed + b.phase;
      const sX = b.scale * (1.0 + Math.sin(wTime) * 0.14);
      const sY = b.scale * (1.0 + Math.cos(wTime * 0.85) * 0.14);
      const sZ = b.scale * (1.0 + Math.sin(wTime * 1.3) * 0.14);
      
      ref.scale.set(sX * v, sY * v, sZ * v);

      if (ref.material) {
        ref.material.opacity = v * 0.9;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {bubbles.map((b, i) => (
        <mesh key={i} ref={el => (bubbleRefs.current[i] = el)}>
          <sphereGeometry args={[1, 64, 64]} />
          <MeshDistortMaterial
            color="#ffffff"
            distort={0.52}
            speed={1.8}
            roughness={0.01}        // Mirror reflection
            metalness={1.0}         // 100% metallic liquid chrome
            transmission={0.0}      // Opaque liquid silver droplet
            envMapIntensity={3.5}   // Highly polished white highlights
            transparent={false}
          />
        </mesh>
      ))}
    </group>
  );
}

// ─── High-Resolution HTML HUD Card Component ────────────────────────────────
function HTMLHUDCard({ children, accentColor, positionClass, baseRotateY = 0, delay = 0 }) {
  const cardRef = useRef(null);
  
  // Track cursor target angles
  const mouseTargetX = useRef(0);
  const mouseTargetY = useRef(0);
  
  // Motion values to bypass React state re-renders
  const rotateXVal = useMotionValue(0);
  const rotateYVal = useMotionValue(baseRotateY);
  const yOffsetVal = useMotionValue(0);
  
  // High-performance spring dampeners
  const rotateX = useSpring(rotateXVal, { damping: 22, stiffness: 220 });
  const rotateY = useSpring(rotateYVal, { damping: 22, stiffness: 220 });
  const yOffset = useSpring(yOffsetVal, { damping: 25, stiffness: 150 });
  
  const shinyX = useMotionValue(50);
  const shinyY = useMotionValue(50);
  const specularBg = useTransform([shinyX, shinyY], ([x, y]) => `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 65%)`);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // Convert cursor relative offset to target tilt angles (up to ±12deg)
    const mX = e.clientX - rect.left - width / 2;
    const mY = e.clientY - rect.top - height / 2;
    mouseTargetX.current = -(mY / height) * 12;
    mouseTargetY.current = (mX / width) * 12;
    
    shinyX.set(((e.clientX - rect.left) / width) * 100);
    shinyY.set(((e.clientY - rect.top) / height) * 100);
  };

  const handleMouseLeave = () => {
    mouseTargetX.current = 0;
    mouseTargetY.current = 0;
    shinyX.set(50);
    shinyY.set(50);
  };

  // Dynamically sway and float the card in synchronization with the WebGL clock
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    // Slow, subtle organic rotation sway (simulating 3D environment breeze)
    const swayY = Math.sin(time * 0.42 + delay * 1.8) * 2.2;
    const swayX = Math.cos(time * 0.32 + delay * 1.8) * 1.2;
    
    // Slow organic vertical bobbing (up to 12px)
    const floatY = Math.sin(time * 0.52 + delay * 2.4) * 12;
    
    // Accumulate base angle, user hover, and organic clock sway
    rotateXVal.set(mouseTargetX.current + swayX);
    rotateYVal.set(baseRotateY + mouseTargetY.current + swayY);
    yOffsetVal.set(floatY);
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 30 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      style={{ perspective: 1000 }} // Apply perspective to the parent wrapper for realistic 3D depth distortion
      className={`hidden xl:block absolute pointer-events-none ${positionClass}`}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          y: yOffset,
          transformStyle: "preserve-3d",
          background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.04) 100%), var(--theme-card-bg, rgba(255,255,255,0.85))",
          borderColor: "rgba(255, 255, 255, 0.22)",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.4)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)"
        }}
        className="w-72 h-44 rounded-2xl border p-4 select-none overflow-hidden transition-all duration-300 pointer-events-auto opacity-70 hover:opacity-100"
      >
        <motion.div 
          className="absolute inset-0 rounded-2xl pointer-events-none opacity-45 mix-blend-overlay transition-opacity duration-300"
          style={{ background: specularBg }}
        />
        <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl" style={{ backgroundColor: accentColor }} />
        <div className="relative z-10 h-full flex flex-col justify-between font-sans text-left">
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Scene3D() {
  const heroRef = useRef(null);
  const [appReady, setAppReady] = useState(false);
  const [visible, setVisible] = useState({
    neural: true,
    mountains: false,
    earth: false,
    cards: false,
  });

  const handlePreloaderComplete = useCallback(() => {
    setAppReady(true);
  }, []);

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

  return (
    <>
      {/* Premium Preloader — shown until site is ready */}
      <Preloader onComplete={handlePreloaderComplete} />

      {/* Main site — fades in after preloader */}
      <motion.div
        className="w-screen h-screen fixed inset-0 z-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: appReady ? 1 : 0 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
      >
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

          {/* Slightly snappier scroll damping (0.22) to remove lag feel */}
          <ScrollControls pages={6} damping={0.22} distance={1}>
            <ThemeController />
            <CameraMover />
            <RenderController setVisibleStates={setVisible} />

            {/* Section 1 — AI Neural Network hero */}
            {visible.neural && (
              <>
                <NeuralNetwork />
                <FloatingCrystals />
              </>
            )}

            {/* Section 2 — Horror Mountain Range */}
            {visible.mountains && <HorrorMountains />}

            {/* Section 3 — Earth Globe & Orbiting Satellites */}
            {visible.earth && <SupercarScene />}

            {/* Section 4 — Social Media Feed */}
            {visible.cards && <SocialCards />}

            {/* Floating Chrome/Platinum Bubbles around the contact section */}
            <PlatinumBubbles />

            {/* HTML Overlay (contains text) */}
            <Scroll html style={{ width: "100%", height: "100%" }}>
              <div className="relative font-sans" style={{ color: "var(--theme-text, #000)" }}>
                <Toaster position="top-center" />

              <main>
                {/* ── Hero ── */}
                <section className="relative h-screen flex flex-col items-center justify-center text-center px-4 pointer-events-none">
                  {/* GPU-Accelerated static glass backdrop mask layer - sits behind text but above 3D Canvas */}
                  <div 
                    style={{
                      position: "absolute",
                      inset: 0,
                      zIndex: 0,
                      backgroundColor: "rgba(255, 255, 255, 0.45)", // soft clean white fade
                      backdropFilter: "blur(6px)",
                      WebkitBackdropFilter: "blur(6px)",
                      pointerEvents: "none"
                    }}
                  />

                  {/* Top-Left HUD Card: Client Trust */}
                  <HTMLHUDCard accentColor="#6366f1" positionClass="top-24 left-24" baseRotateY={28} delay={0}>
                    <div className="flex justify-between items-center w-full">
                      <span className="text-[10px] font-bold tracking-wider text-indigo-500">CLIENT TRUST</span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[9px] font-semibold text-slate-400">LIVE</span>
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-4xl font-extrabold tracking-tight" style={{ color: "var(--theme-text)" }}>100+</span>
                      <span className="text-[11px] font-semibold text-slate-500">Brands Trust GrowthMint</span>
                    </div>
                    <div className="w-full mt-2">
                      <div className="w-full h-1.5 bg-indigo-500/10 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full w-[88%]" />
                      </div>
                      <div className="flex justify-between items-center mt-1 text-[9px] font-medium text-slate-450">
                        <span>89% Satisfaction Rate</span>
                        <span>★★★★★</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-500/10 w-full">
                      <div className="flex -space-x-1.5">
                        {["#6366f1","#10b981","#f59e0b","#3b82f6","#ec4899"].map((col, i) => (
                          <div 
                            key={i} 
                            className="w-5 h-5 rounded-full border border-white dark:border-slate-800 flex items-center justify-center text-[8px] font-bold text-white shadow-sm"
                            style={{ backgroundColor: col }}
                          >
                            {["A","B","C","D","E"][i]}
                          </div>
                        ))}
                      </div>
                      <span className="text-[10px] font-medium text-slate-400">+95 more brands</span>
                    </div>
                  </HTMLHUDCard>

                  {/* Top-Right HUD Card: Growth Analytics */}
                  <HTMLHUDCard accentColor="#10b981" positionClass="top-24 right-24" baseRotateY={-28} delay={0.5}>
                    <div className="flex justify-between items-center w-full">
                      <span className="text-[10px] font-bold tracking-wider text-emerald-500">GROWTH ANALYTICS</span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[9px] font-semibold text-slate-400">TRACKED</span>
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-4xl font-extrabold tracking-tight text-emerald-500">+340%</span>
                      <span className="text-[11px] font-semibold text-slate-500">Avg Client Growth</span>
                    </div>
                    <div className="flex items-end justify-between gap-3 h-14 mt-2 w-full">
                      {[0.35, 0.50, 0.65, 0.82, 1.0].map((h, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center h-full justify-end">
                          <div className="w-full bg-slate-500/5 rounded-t-sm relative h-full flex flex-col justify-end overflow-hidden">
                            <div 
                              className="w-full rounded-t-sm" 
                              style={{ 
                                height: `${h * 100}%`,
                                background: "linear-gradient(to top, rgba(16,185,129,0.3), rgba(16,185,129,1))" 
                              }} 
                            />
                          </div>
                          <span className="text-[8px] font-semibold text-slate-400 mt-1">{["Feb","Mar","Apr","May","Jun"][i]}</span>
                        </div>
                      ))}
                    </div>
                  </HTMLHUDCard>

                  {/* Bottom-Left HUD Card: Client Reviews */}
                  <HTMLHUDCard accentColor="#f59e0b" positionClass="bottom-24 left-24" baseRotateY={22} delay={1.0}>
                    <div className="flex justify-between items-center w-full">
                      <span className="text-[10px] font-bold tracking-wider text-amber-500">CLIENT REVIEWS</span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[9px] font-semibold text-slate-400">VERIFIED</span>
                      </div>
                    </div>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-4xl font-extrabold tracking-tight" style={{ color: "var(--theme-text)" }}>4.9</span>
                      <span className="text-xl text-amber-500">★</span>
                      <span className="text-[11px] font-semibold text-slate-500">127 Reviews</span>
                    </div>
                    <div className="flex flex-col gap-1.5 mt-2 w-full">
                      {[
                        { name: "Rahul M.", review: "Best agency ever!" },
                        { name: "Sara K.", review: "Incredible ROI guaranteed" }
                      ].map((r, i) => (
                        <div 
                          key={i} 
                          className="flex items-center justify-between px-2 py-0.5 rounded-lg border border-amber-500/10 bg-amber-500/5 text-[9px] font-medium w-full"
                        >
                          <span className="font-bold text-amber-600">{r.name}</span>
                          <span className="text-slate-500 italic max-w-[120px] truncate">"{r.review}"</span>
                          <span className="text-amber-500">★★★★★</span>
                        </div>
                      ))}
                    </div>
                  </HTMLHUDCard>

                  {/* Bottom-Right HUD Card: Project Dashboard */}
                  <HTMLHUDCard accentColor="#3b82f6" positionClass="bottom-24 right-24" baseRotateY={-22} delay={1.5}>
                    <div className="flex justify-between items-center w-full">
                      <span className="text-[10px] font-bold tracking-wider text-blue-500">PROJECT DASHBOARD</span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[9px] font-semibold text-slate-400">ACTIVE</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-1 pt-1 w-full">
                      <div className="flex flex-col">
                        <span className="text-2xl font-extrabold tracking-tight" style={{ color: "var(--theme-text)" }}>47</span>
                        <span className="text-[9px] font-semibold text-blue-500 uppercase">Active Projects</span>
                      </div>
                      <div className="w-px h-8 bg-slate-500/15" />
                      <div className="flex flex-col text-right">
                        <span className="text-2xl font-extrabold tracking-tight" style={{ color: "var(--theme-text)" }}>12</span>
                        <span className="text-[9px] font-semibold text-slate-400 uppercase">Countries</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 w-full mt-2 border-t border-slate-500/10 pt-2">
                      {[
                        { label: "Web Development", pct: 92, col: "#6366f1" },
                        { label: "AI Automation", pct: 78, col: "#10b981" }
                      ].map((s, i) => (
                        <div key={i} className="w-full">
                          <div className="flex justify-between text-[8px] font-semibold text-slate-400 mb-0.5">
                            <span>{s.label}</span>
                            <span style={{ color: s.col }}>{s.pct}%</span>
                          </div>
                          <div className="w-full h-1 bg-slate-500/5 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${s.pct}%`, backgroundColor: s.col }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </HTMLHUDCard>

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
                  <ServiceList />
                </div>

                {/* ── Featured Work (Social Proof Section) ── */}
                <div className="relative z-10 py-[12vh] flex flex-col items-center justify-center text-center px-4" id="work">
                  <p className="text-xs uppercase tracking-[0.45em] font-semibold mb-4 transition-colors duration-700" style={{ color: "var(--theme-text-muted)" }}>
                    Our Showcase
                  </p>
                  <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6 transition-colors duration-700" style={{ color: "var(--theme-text)" }}>
                    Featured Work.
                  </h2>
                  <p className="max-w-xl mx-auto text-lg transition-colors duration-300" style={{ color: "var(--theme-text-muted)" }}>
                    Interact with our live 3D social campaign grids floating in the space below.
                  </p>
                </div>

                {/* ── Contact ── */}
                <div className="relative z-10 py-[8vh]" id="contact">
                  <LeadForm />
                </div>
              </main>

              <Footer />
            </div>
          </Scroll>
        </ScrollControls>
      </Canvas>
      </div>
      </motion.div>
    </>
  );
}
