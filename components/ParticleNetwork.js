"use client";

import { useEffect, useRef } from "react";

export default function ParticleNetwork() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const mouseRef = useRef({ x: null, y: null, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let width = (canvas.width = container.clientWidth);
    let height = (canvas.height = container.clientHeight);

    // Dynamic color matching for dust particles based on current theme mode
    let dustColor = "rgba(100, 110, 120, 0.24)";
    function updateThemeColors() {
      if (typeof document === "undefined") return;
      const rawText = getComputedStyle(document.documentElement).getPropertyValue("--theme-text").trim();
      // If theme text is white/light, we are in dark mode (fainter dust)
      if (rawText === "#ffffff" || rawText.includes("255, 255, 255")) {
        dustColor = "rgba(180, 190, 200, 0.18)";
      } else {
        dustColor = "rgba(100, 110, 120, 0.24)";
      }
    }
    updateThemeColors();

    const handleResize = () => {
      if (!container || !canvas) return;
      width = canvas.width = container.clientWidth;
      height = canvas.height = container.clientHeight;
    };
    window.addEventListener("resize", handleResize);

    const googleColors = ["#4285F4", "#EA4335", "#FBBC05", "#34A853"];
    const particles = [];

    // 1. Seed Google-Colored particles scattered globally
    const googleCount = 120;
    for (let i = 0; i < googleCount; i++) {
      const baseX = Math.random() * width;
      const baseY = Math.random() * height;
      particles.push({
        x: baseX,
        y: baseY,
        baseX: baseX,
        baseY: baseY,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35, // slow multidirectional float
        radius: 1.0 + Math.random() * 1.6,
        color: googleColors[Math.floor(Math.random() * googleColors.length)],
        isGoogle: true
      });
    }

    // 2. Seed faint cosmic dust particles (scattered globally across the canvas)
    const dustCount = 180;
    for (let i = 0; i < dustCount; i++) {
      const baseX = Math.random() * width;
      const baseY = Math.random() * height;
      particles.push({
        x: baseX,
        y: baseY,
        baseX: baseX,
        baseY: baseY,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18, // slow multidirectional float
        radius: 0.7 + Math.random() * 1.1,
        color: "", // set dynamically inside the render loop based on theme
        isGoogle: false
      });
    }

    let frameCount = 0;
    const render = () => {
      frameCount++;
      if (frameCount % 20 === 0) {
        updateThemeColors();
      }

      ctx.clearRect(0, 0, width, height);
      const mouse = mouseRef.current;

      particles.forEach((p) => {
        // Increment drift path (base positions)
        p.baseX += p.vx;
        p.baseY += p.vy;

        // Bounce all particles off global boundaries
        if (p.baseX < 0 || p.baseX > width) p.vx *= -1;
        if (p.baseY < 0 || p.baseY > height) p.vy *= -1;

        // Clip positions inside viewport limits
        p.baseX = Math.max(0, Math.min(width, p.baseX));
        p.baseY = Math.max(0, Math.min(height, p.baseY));

        let targetX = p.baseX;
        let targetY = p.baseY;

        // Physics Evasion Field (within 150px)
        if (mouse.active && mouse.x !== null && mouse.y !== null) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 150) {
            const force = (150 - dist) / 150; // 0 to 1 scaling factor
            const repelDistance = force * 60; // push outward by up to 60px
            const angle = Math.atan2(dy, dx);
            
            targetX += Math.cos(angle) * repelDistance;
            targetY += Math.sin(angle) * repelDistance;
          }
        }

        // Smoothly interpolate current coordinates towards targeted offset values
        p.x += (targetX - p.x) * 0.08;
        p.y += (targetY - p.y) * 0.08;

        // Draw particle node
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.isGoogle ? p.color : dustColor;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };
    render();

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;
      mouseRef.current.active = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
      mouseRef.current.x = null;
      mouseRef.current.y = null;
    };

    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      if (container) {
        container.removeEventListener("mousemove", handleMouseMove);
        container.removeEventListener("mouseleave", handleMouseLeave);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full z-0 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-auto block" />
    </div>
  );
}
