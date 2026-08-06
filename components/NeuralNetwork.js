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

  return (
    <group ref={groupRef}>
      {/* Connection web */}
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#556677" transparent opacity={0.28} />
      </lineSegments>
 
      {/* Platinum bubble nodes — graphite chrome beads */}
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial
            color="#a0a0a0"
            roughness={0.15}
            metalness={0.9}
          />
        </mesh>
      ))}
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

function PremiumGem({ distance, speed, startAngle, yOff, orbitTilt, color, emissive, geo, geoArgs }) {
  const GeomComp = geo === "octahedron"
    ? <octahedronGeometry args={geoArgs} />
    : <icosahedronGeometry args={geoArgs} />;

  const x = Math.cos(startAngle) * distance;
  const baseZ = Math.sin(startAngle) * distance;
  const y = yOff + baseZ * Math.sin(orbitTilt);
  const z = baseZ * Math.cos(orbitTilt);

  // Unique static tilt
  const rotX = startAngle;
  const rotY = startAngle * 1.5;

  return (
    <mesh position={[x, y, z]} rotation={[rotX, rotY, 0]}>
      {GeomComp}
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={0.0}
        metalness={0.9}
        roughness={0.15}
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


  });

  return (
    <group ref={masterRef}>
      {/* ── Lighting for metallic reflections ── */}
      {/* Centre cyan key */}
      <pointLight ref={lightRef} position={[0, 0, 0]} color="#00ddff" intensity={3.5} distance={20} />
      {/* Orbiting warm fill */}
      <pointLight ref={light2Ref} position={[8, 3, 0]} color="#ffaa44" intensity={4.0} distance={22} />

      {/* ── Neural core (chrome) ── */}
      <NeuralCore groupRef={groupRef} />

      {/* ── Premium metallic gems ── */}
      {GEM_DEFS.map((g, i) => <PremiumGem key={i} {...g} scrollRef={scrollRef} />)}

    </group>
  );
}
