"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";

function ss(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function fibSphere(n, r) {
  const pts = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const t = g * i;
    pts.push(new THREE.Vector3(Math.cos(t) * rad * r, y * r, Math.sin(t) * rad * r));
  }
  return pts;
}

// ─── Chrome Neural Core ───────────────────────────────────────────────────────
function NeuralCore({ groupRef }) {
  const nodes = useMemo(() => fibSphere(32, 3.2), []);
  const edges = useMemo(() => {
    const e = [];
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++)
        if (nodes[i].distanceTo(nodes[j]) < 2.3) e.push([i, j]);
    return e;
  }, [nodes]);

  const pulses = useMemo(() =>
    edges.map(() => ({ t: Math.random(), speed: 0.18 + Math.random() * 0.4, active: Math.random() > 0.3 })),
    [edges]);
  const pulseRefs = useRef([]);

  const lineGeo = useMemo(() => {
    const pos = [];
    edges.forEach(([ai, bi]) => {
      pos.push(nodes[ai].x, nodes[ai].y, nodes[ai].z,
               nodes[bi].x, nodes[bi].y, nodes[bi].z);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [nodes, edges]);

  useFrame((_, delta) => {
    pulses.forEach((p, i) => {
      if (!p.active) return;
      p.t = (p.t + p.speed * delta) % 1;
      const ref = pulseRefs.current[i];
      if (ref) ref.position.lerpVectors(nodes[edges[i][0]], nodes[edges[i][1]], p.t);
    });
  });

  return (
    <group ref={groupRef}>
      {/* Connection web */}
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#556677" transparent opacity={0.28} />
      </lineSegments>
 
      {/* Platinum bubble nodes — wobbly graphite chrome beads */}
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.14, 24, 24]} />
          <MeshDistortMaterial
            color="#a0a0a0"        // Darker graphite/silver metal
            distort={0.4}
            speed={2.2}
            roughness={0.08}
            metalness={1.0}
            transmission={0.0}
            envMapIntensity={1.5}  // Muted reflection highlights
            transparent={false}
          />
        </mesh>
      ))}
 
      {/* Pulse travellers — matte gray steel beads */}
      {edges.map((_, i) =>
        pulses[i].active ? (
          <mesh key={`p${i}`} ref={el => (pulseRefs.current[i] = el)}>
            <sphereGeometry args={[0.08, 6, 6]} />
            <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.8} />
          </mesh>
        ) : null
      )}
    </group>
  );
}



// ─── Premium metallic orbiting jewel ─────────────────────────────────────────
const GEM_DEFS = [
  { distance: 5.2, speed: 0.22, startAngle: 0,                 yOff:  0.7, orbitTilt: 0.2,
    color: "#a8b2c1", emissive: "#000000", metalness: 1.0, roughness: 0.08, geo: "octahedron", geoArgs: [0.38, 0] },

  { distance: 5.7, speed: 0.17, startAngle: Math.PI / 3,       yOff: -0.9, orbitTilt: -0.3,
    color: "#808a9d", emissive: "#000000", metalness: 1.0, roughness: 0.06, geo: "icosahedron", geoArgs: [0.34, 1] },

  { distance: 4.9, speed: 0.28, startAngle: (2*Math.PI)/3,     yOff:  1.1, orbitTilt: 0.4,
    color: "#b0b9c6", emissive: "#000000", metalness: 1.0, roughness: 0.08, geo: "octahedron", geoArgs: [0.36, 0] },

  { distance: 5.5, speed: 0.20, startAngle: Math.PI,           yOff: -0.5, orbitTilt: -0.15,
    color: "#747f91", emissive: "#000000", metalness: 1.0, roughness: 0.06, geo: "icosahedron", geoArgs: [0.32, 0] },

  { distance: 4.7, speed: 0.25, startAngle: (4*Math.PI)/3,     yOff:  0.8, orbitTilt: 0.35,
    color: "#99a4b5", emissive: "#000000", metalness: 1.0, roughness: 0.09, geo: "octahedron", geoArgs: [0.40, 0] },

  { distance: 5.3, speed: 0.19, startAngle: (5*Math.PI)/3,     yOff: -1.1, orbitTilt: -0.25,
    color: "#8893a6", emissive: "#000000", metalness: 1.0, roughness: 0.07, geo: "icosahedron", geoArgs: [0.30, 1] },

  { distance: 5.0, speed: 0.23, startAngle: Math.PI / 6,       yOff:  0.3, orbitTilt: 0.1,
    color: "#a4adb9", emissive: "#000000", metalness: 1.0, roughness: 0.09, geo: "octahedron", geoArgs: [0.35, 0] },
];

function PremiumGem({ distance, speed, startAngle, yOff, orbitTilt, color, emissive, geo, geoArgs, scrollRef }) {
  const ref = useRef();
  const angle = useRef(startAngle);

  useFrame((state, delta) => {
    if (!ref.current) return;
    const heroProgress = scrollRef?.current ?? 0;
    // Orbit speed increases as user scrolls
    angle.current += speed * delta * (1 + heroProgress * 2.5);

    const x = Math.cos(angle.current) * distance;
    const baseZ = Math.sin(angle.current) * distance;
    const y = yOff + baseZ * Math.sin(orbitTilt) + Math.sin(state.clock.elapsedTime * 0.4 + startAngle) * 0.3;
    const z = baseZ * Math.cos(orbitTilt);
    ref.current.position.set(x, y, z);

    // Tumble speed also increases on scroll
    const spin = 1 + heroProgress * 2;
    ref.current.rotation.x += delta * 1.2 * spin;
    ref.current.rotation.y += delta * 1.8 * spin;
    ref.current.rotation.z += delta * 0.8 * spin;
  });

  const GeomComp = geo === "octahedron"
    ? <octahedronGeometry args={geoArgs} />
    : <icosahedronGeometry args={geoArgs} />;

  return (
    <mesh ref={ref}>
      {GeomComp}
      <meshPhysicalMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={0.0}
        metalness={0.96}
        roughness={0.06}
        clearcoat={1.0}
        clearcoatRoughness={0.02}
        envMapIntensity={1.5}
      />
    </mesh>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function NeuralNetwork() {
  const scroll = useScroll();
  const masterRef = useRef();
  const groupRef = useRef();
  const lightRef = useRef();
  const light2Ref = useRef();
  const scrollRef = useRef(0); // shared with gems

  useFrame((state, delta) => {
    const o = scroll.offset;
    // 0→1 within the hero zone (0 to 0.20)
    const heroProgress = Math.min(1, o / 0.18);
    scrollRef.current = heroProgress; // share with gems
    const vis = 1 - ss(0.15, 0.24, o);

    if (masterRef.current) {
      const targetScale = Math.max(0.001, vis);
      masterRef.current.scale.setScalar(
        THREE.MathUtils.damp(masterRef.current.scale.x, targetScale, 4, delta)
      );
      // Tilt the whole network forward as user scrolls — parallax feel
      masterRef.current.rotation.x = THREE.MathUtils.damp(
        masterRef.current.rotation.x,
        heroProgress * 0.55,
        3, delta
      );
      // Slight zoom: push toward camera as they scroll
      masterRef.current.position.z = THREE.MathUtils.damp(
        masterRef.current.position.z,
        heroProgress * 3.5,
        3, delta
      );
    }

    if (groupRef.current) {
      // Rotation speed accelerates the more you scroll
      groupRef.current.rotation.y += delta * (0.18 + heroProgress * 0.55);
    }

    // Pulsing key light — pulses faster on scroll
    if (lightRef.current) {
      lightRef.current.intensity =
        3.5 + Math.sin(state.clock.elapsedTime * (1.8 + heroProgress * 3)) * (0.8 + heroProgress * 1.2);
    }
    // Warm fill orbits faster on scroll
    if (light2Ref.current) {
      const a = state.clock.elapsedTime * (0.25 + heroProgress * 0.6);
      light2Ref.current.position.set(Math.cos(a) * 8, 3, Math.sin(a) * 8);
    }
  });

  return (
    <group ref={masterRef}>
      {/* ── Lighting for metallic reflections ── */}
      {/* Centre cyan key */}
      <pointLight ref={lightRef} position={[0, 0, 0]} color="#00ddff" intensity={3.5} distance={20} />
      {/* Orbiting warm fill */}
      <pointLight ref={light2Ref} position={[8, 3, 0]} color="#ffaa44" intensity={4.0} distance={22} />
      {/* Cool blue rim from behind */}
      <pointLight position={[0, -2, -10]} color="#2244ff" intensity={3.5} distance={24} />
      {/* White top fill */}
      <pointLight position={[0, 10, 4]} color="#ffffff" intensity={2.5} distance={26} />
      {/* Rose accent */}
      <pointLight position={[-8, 0, 4]} color="#ff4488" intensity={2.0} distance={18} />

      {/* ── Neural core (chrome) ── */}
      <NeuralCore groupRef={groupRef} />

      {/* ── Premium metallic gems ── */}
      {GEM_DEFS.map((g, i) => <PremiumGem key={i} {...g} scrollRef={scrollRef} />)}

    </group>
  );
}
