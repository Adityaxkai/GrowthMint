"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import * as THREE from "three";

function ss(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

const PLATFORMS = [
  { name: "Instagram", letter: "IG", grad: ["#833ab4", "#fd1d1d", "#fcb045"], service: "🌐 Web Development", likes: "4.2K" },
  { name: "LinkedIn",  letter: "in", grad: ["#0077b5", "#004182"],            service: "📱 App Development",  likes: "1.8K" },
  { name: "Twitter/X", letter: "X",  grad: ["#14171a", "#2d2d2d"],            service: "🤖 AI Automation",    likes: "3.1K" },
  { name: "Facebook",  letter: "f",  grad: ["#1877f2", "#0a53b5"],            service: "🎨 Logo Design",      likes: "2.6K" },
  { name: "Instagram", letter: "IG", grad: ["#f77737", "#e1306c"],            service: "📈 Social Growth",    likes: "5.9K" },
  { name: "YouTube",   letter: "▶",  grad: ["#ff0000", "#cc0000"],            service: "✨ UI/UX Design",     likes: "2.2K" },
];

function buildCard(p) {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 420; c.height = 520;
  const ctx = c.getContext("2d");

  const g = ctx.createLinearGradient(0, 0, 420, 520);
  p.grad.forEach((col, i) => g.addColorStop(i / (p.grad.length - 1), col));
  ctx.fillStyle = g; ctx.fillRect(0, 0, 420, 520);

  // Header bar
  ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(0, 0, 420, 70);

  // Profile circle
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath(); ctx.arc(34, 35, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.grad[0]; ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center"; ctx.fillText(p.letter, 34, 40);

  ctx.fillStyle = "#fff"; ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "left"; ctx.fillText("@growthmint.agency", 60, 28);
  ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.font = "11px sans-serif";
  ctx.fillText(p.name, 60, 46);

  // Image area
  ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.fillRect(14, 78, 392, 240);
  ctx.font = "bold 100px sans-serif"; ctx.fillStyle = "rgba(255,255,255,0.13)";
  ctx.textAlign = "center"; ctx.fillText("G", 210, 208);
  ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.font = "bold 14px sans-serif";
  ctx.fillText("GrowthMint", 210, 168);

  // Service
  ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.font = "bold 17px sans-serif";
  ctx.fillText(p.service, 18, 348);
  ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.font = "12px sans-serif";
  ctx.fillText("Transform your brand with AI 🚀", 18, 368);

  // Bottom bar
  ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(0, 460, 420, 60);
  ctx.fillStyle = "#ff4466"; ctx.font = "16px sans-serif"; ctx.fillText("❤", 18, 498);
  ctx.fillStyle = "#fff"; ctx.font = "bold 13px sans-serif"; ctx.fillText(p.likes, 40, 497);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillText("💬", 95, 498); ctx.fillText("↗", 145, 497);

  return new THREE.CanvasTexture(c);
}

// ─── Single card ──────────────────────────────────────────────────────────────
function PostCard({ finalX, finalY, finalZ, fromSide, platIndex, delay, tiltY }) {
  const meshRef = useRef();
  const scroll = useScroll();
  const [tex, setTex] = useState(null);

  useEffect(() => {
    const t = buildCard(PLATFORMS[platIndex]);
    if (t) setTex(t);
  }, [platIndex]);

  // Fixed rotation — no random so it's stable
  const rotY = tiltY * (Math.PI / 180);

  useFrame((state, delta) => {
    const o = scroll.offset;
    // Each card enters quickly, staggered by small delay
    const enter = ss(0.43 + delay * 0.018, 0.53 + delay * 0.018, o);
    const exit  = 1 - ss(0.76, 0.86, o);
    const v     = enter * exit;

    if (!meshRef.current) return;

    // Slide in from side edge (±13 units)
    const targetX = THREE.MathUtils.lerp(fromSide * 13, finalX, v);
    meshRef.current.position.x = THREE.MathUtils.damp(meshRef.current.position.x, targetX, 8, delta);

    // Float gently on Y
    const floatY = finalY + Math.sin(state.clock.elapsedTime * 0.6 + delay * 1.2) * 0.12;
    meshRef.current.position.y = THREE.MathUtils.damp(meshRef.current.position.y, floatY, 4, delta);
    meshRef.current.position.z = finalZ;

    // Fade opacity
    if (meshRef.current.material) {
      meshRef.current.material.opacity = THREE.MathUtils.damp(
        meshRef.current.material.opacity, v * 0.94, 6, delta
      );
    }

    // Scale in
    const s = 0.3 + v * 0.7;
    meshRef.current.scale.setScalar(THREE.MathUtils.damp(meshRef.current.scale.x, s, 6, delta));
  });

  return (
    <mesh ref={meshRef} position={[fromSide * 13, finalY, finalZ]} rotation={[0, rotY, 0]}>
      <boxGeometry args={[2.4, 3.0, 0.05]} />
      <meshBasicMaterial
        map={tex || undefined}
        transparent
        opacity={0}
        toneMapped={false}
      />
    </mesh>
  );
}

// Custom shader material for GPU-accelerated heart particles
const HeartShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color("#ff3355") },
  },
  vertexShader: `
    uniform float uTime;
    attribute float aSpeed;
    attribute float aOffsetY;
    varying float vOpacity;
    void main() {
      vec3 pos = position;
      
      // Calculate animated Y position
      // Initial Y offset + speed * uTime, wrapped between -5.0 and 5.0
      float range = 10.0;
      float halfRange = 5.0;
      float animatedY = aOffsetY + uTime * aSpeed;
      pos.y = mod(animatedY + halfRange, range) - halfRange;
      
      // Fade out near the top
      vOpacity = 1.0 - smoothstep(2.5, 5.0, pos.y);
      
      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      
      // Size attenuation
      gl_PointSize = 12.0 / -mvPosition.z;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    varying float vOpacity;
    void main() {
      // Draw a soft circle particle
      float dist = distance(gl_PointCoord, vec2(0.5));
      if (dist > 0.5) discard;
      float alpha = smoothstep(0.5, 0.1, dist) * vOpacity * 0.7;
      gl_FragColor = vec4(uColor, alpha);
    }
  `,
};

// ─── Heart particles ──────────────────────────────────────────────────────────
function HeartParticles() {
  const ref = useRef();
  const materialRef = useRef();
  const count = 140;

  // Generate static geometry attributes once
  const [geometry, uniforms] = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const offsets = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // X coordinate
      positions[i * 3] = (Math.random() - 0.5) * 18;
      // Y coordinate (initial position)
      positions[i * 3 + 1] = 0;
      // Z coordinate
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5;

      // Custom attributes
      speeds[i] = 0.9 + Math.random() * 1.8; // speed
      offsets[i] = (Math.random() - 0.5) * 10; // initial offset Y
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute("aOffsetY", new THREE.BufferAttribute(offsets, 1));

    const uniformsObj = THREE.UniformsUtils.clone(HeartShaderMaterial.uniforms);

    return [geo, uniformsObj];
  }, []);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={ref} geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        args={[{
          uniforms,
          vertexShader: HeartShaderMaterial.vertexShader,
          fragmentShader: HeartShaderMaterial.fragmentShader,
          transparent: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
        }]}
      />
    </points>
  );
}

// ─── Platform orb ─────────────────────────────────────────────────────────────
function PlatformOrb({ color, radius, speed, startAngle }) {
  const ref = useRef();
  const scroll = useScroll();
  const angle = useRef(startAngle);
  useFrame((state, delta) => {
    const o = scroll.offset;
    const v = ss(0.43, 0.58, o) * (1 - ss(0.76, 0.86, o));
    angle.current += speed * delta;
    if (ref.current) {
      ref.current.position.set(
        Math.cos(angle.current) * radius,
        Math.sin(state.clock.elapsedTime * 0.3 + startAngle) * 0.5,
        Math.sin(angle.current) * radius - 4
      );
      ref.current.scale.setScalar(THREE.MathUtils.damp(ref.current.scale.x, v, 4, delta));
    }
  });
  return (
    <mesh ref={ref} scale={0}>
      <sphereGeometry args={[0.3, 10, 10]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.8} />
    </mesh>
  );
}

// ─── Card layout: 3 left, 3 right, clear of form centre ───────────────────────
const CARDS = [
  // LEFT column
  { finalX: -9.0, finalY:  1.8, finalZ:  0.5, fromSide: -1, platIndex: 0, delay: 0, tiltY:  22 },
  { finalX: -9.5, finalY: -0.2, finalZ: -1.0, fromSide: -1, platIndex: 4, delay: 1, tiltY:  18 },
  { finalX: -8.8, finalY: -2.2, finalZ:  0.2, fromSide: -1, platIndex: 1, delay: 2, tiltY:  25 },
  // RIGHT column
  { finalX:  9.0, finalY:  1.8, finalZ:  0.5, fromSide:  1, platIndex: 2, delay: 0, tiltY: -22 },
  { finalX:  9.5, finalY: -0.2, finalZ: -1.0, fromSide:  1, platIndex: 3, delay: 1, tiltY: -18 },
  { finalX:  8.8, finalY: -2.2, finalZ:  0.2, fromSide:  1, platIndex: 5, delay: 2, tiltY: -25 },
];

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function SocialCards() {
  const scroll = useScroll();
  const masterRef = useRef();

  useFrame((_, delta) => {
    const o = scroll.offset;
    const v = ss(0.42, 0.52, o) * (1 - ss(0.80, 0.90, o));
    if (masterRef.current) masterRef.current.visible = v > 0.002;
  });

  return (
    <group ref={masterRef}>
      {CARDS.map((d, i) => <PostCard key={i} {...d} />)}

      <PlatformOrb color="#e1306c" radius={9.5} speed={0.17} startAngle={0} />
      <PlatformOrb color="#1877f2" radius={9.5} speed={0.13} startAngle={Math.PI / 2} />
      <PlatformOrb color="#0a66c2" radius={9.5} speed={0.15} startAngle={Math.PI} />
      <PlatformOrb color="#ffffff" radius={9.5} speed={0.19} startAngle={Math.PI * 1.5} />

      <HeartParticles />
      <pointLight position={[0, 3, 0]} color="#a0e0ff" intensity={2.0} distance={25} />
    </group>
  );
}
