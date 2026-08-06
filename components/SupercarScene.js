"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll } from "@react-three/drei";
import * as THREE from "three";

function ss(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

// ─── Stylized High-Fidelity Jet Airplane Mesh ─────────────────────────────────
function Airplane() {
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* Fuselage - polished chrome needle-nose jet shape */}
      <mesh>
        <coneGeometry args={[0.06, 0.45, 8]} />
        <meshStandardMaterial
          color="#ffffff"
          metalness={0.9}
          roughness={0.15}
        />
      </mesh>
      
      {/* Main Swept wings (Polished chrome) */}
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[0.48, 0.01, 0.06]} />
        <meshStandardMaterial
          color="#ffffff"
          metalness={0.9}
          roughness={0.15}
        />
      </mesh>

      {/* Tail fin & stabilizers (Polished chrome) */}
      <mesh position={[0, -0.16, 0.03]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.07, 0.008, 0.08]} />
        <meshStandardMaterial
          color="#ffffff"
          metalness={0.9}
          roughness={0.15}
        />
      </mesh>
    </group>
  );
}

// ─── Stylized High-Fidelity Satellite Mesh ───────────────────────────────────
function Satellite() {
  return (
    <group>
      {/* Premium Silver Foil Main Body (Spacecraft Core) */}
      <mesh>
        <boxGeometry args={[0.13, 0.13, 0.13]} />
        <meshStandardMaterial
          color="#dddddd"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Left Solar Panel wing */}
      <mesh position={[-0.24, 0, 0]}>
        <boxGeometry args={[0.26, 0.08, 0.01]} />
        <meshStandardMaterial
          color="#0a122c"
          roughness={0.15}
          metalness={0.9}
        />
      </mesh>

      {/* Right Solar Panel wing */}
      <mesh position={[0.24, 0, 0]}>
        <boxGeometry args={[0.26, 0.08, 0.01]} />
        <meshStandardMaterial
          color="#0a122c"
          roughness={0.15}
          metalness={0.9}
        />
      </mesh>

      {/* Communications Parabolic Dish */}
      <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.07, 0.05, 8]} />
        <meshStandardMaterial
          color="#eeeeee"
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

// ─── Single Orbit Path & Traveling Object ────────────────────────────────────
function OrbitItem({ rX, rZ, speed, tiltX, tiltY, tiltZ, color, isPlane, index }) {
  const angle = useMemo(() => Math.random() * Math.PI * 2, []);

  // Generate circle path geometry for the orbital trail
  const pathGeometry = useMemo(() => {
    const points = [];
    const segments = 64;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(theta) * rX, 0, Math.sin(theta) * rZ));
    }
    const g = new THREE.BufferGeometry().setFromPoints(points);
    return g;
  }, [rX, rZ]);

  // Static position
  const localPos = useMemo(() => new THREE.Vector3(
    Math.cos(angle) * rX,
    0,
    Math.sin(angle) * rZ
  ), [angle, rX, rZ]);

  // Static orientation
  const localQuat = useMemo(() => {
    const tangent = new THREE.Vector3(
      -Math.sin(angle) * rX,
      0,
      Math.cos(angle) * rZ
    ).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const matrix = new THREE.Matrix4().lookAt(new THREE.Vector3(), tangent, up);
    return new THREE.Quaternion().setFromRotationMatrix(matrix);
  }, [angle, rX, rZ]);

  const rotEuler = [tiltX, tiltY, tiltZ];

  return (
    <group rotation={rotEuler}>
      {/* Dashed/thin glowing orbital ring */}
      <line geometry={pathGeometry}>
        <lineBasicMaterial color={color} transparent opacity={0.06} />
      </line>

      {/* Traveling object */}
      <group position={localPos} quaternion={localQuat}>
        {isPlane ? <Airplane /> : <Satellite />}
      </group>
    </group>
  );
}



// ─── Main Section Scene ───────────────────────────────────────────────────────
export default function SupercarScene() {
  const scroll = useScroll();
  const masterRef = useRef();
  const globeRef = useRef();
  const innerRef = useRef();
  const cloudsRef = useRef();



  // Definition for 3 optimized satellites and planes (reduced from 6 to save rendering bandwidth)
  const orbits = useMemo(() => [
    // Planes (lower, faster orbits)
    { rX: 2.3, rZ: 2.3, speed: 0.42, tiltX: 0.6,  tiltY: 0.2,  tiltZ: 0.4,  color: "#ff3366", isPlane: true },

    // Satellites (higher, wider orbits)
    { rX: 3.4, rZ: 3.4, speed: 0.22, tiltX: 0.4,  tiltY: 1.2,  tiltZ: 0.2,  color: "#00ffff", isPlane: false },
    { rX: 3.8, rZ: 3.8, speed: -0.18, tiltX: -0.3, tiltY: -0.7, tiltZ: 0.6,  color: "#ff00ff", isPlane: false },
  ], []);

  // Generate glowing grid points on the Earth's surface
  const globePointsGeometry = useMemo(() => {
    const pts = [];
    const count = 750;
    const g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y) * 1.77;
      const theta = g * i;
      pts.push(new THREE.Vector3(Math.cos(theta) * r, y * 1.77, Math.sin(theta) * r));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useFrame((state, delta) => {
    const o = scroll.offset;
    // Enter 0.30→0.43 | Dwell | Exit 0.52→0.70
    const enter = ss(0.30, 0.43, o);
    const exit  = 1 - ss(0.52, 0.70, o);
    const v     = enter * exit;

    if (masterRef.current) {
      masterRef.current.visible = v > 0.002;
      
      const isEntering = enter < 1;
      // Z: recedes from foreground (+15) backward to center (0) on entry, exits forward past camera (+22)
      const targetZ = isEntering
        ? THREE.MathUtils.lerp(15, 0, enter)
        : THREE.MathUtils.lerp(0, 22, 1 - exit);
      // Slower damp factor (2.5) for a slower, smoother recede animation
      masterRef.current.position.z = THREE.MathUtils.damp(masterRef.current.position.z, targetZ, 2.5, delta);
      
      // Scale-in & Scale-out fade
      const s = 0.2 + v * 0.8;
      masterRef.current.scale.setScalar(THREE.MathUtils.damp(masterRef.current.scale.x, s, 5, delta));
    }

  });

  return (
    <group ref={masterRef} position={[0, -0.6, 15]}>
      {/* ── CENTRAL textured earth globe ── */}
      <group ref={globeRef}>
        {/* Core glowing holographic sphere */}
        <mesh>
          <sphereGeometry args={[1.74, 32, 32]} />
          <meshStandardMaterial
            color="#081e3f"
            roughness={0.2}
            metalness={0.9}
            transparent
            opacity={0.45}
            emissive="#005577"
            emissiveIntensity={0.5}
          />
        </mesh>

        {/* Latitude/Longitude Wireframe overlay (Subtle Vector Grid) */}
        <mesh>
          <sphereGeometry args={[1.78, 24, 24]} />
          <meshBasicMaterial color="#00ddff" wireframe transparent opacity={0.12} />
        </mesh>

        {/* Glowing Continental Dot Grid */}
        <points geometry={globePointsGeometry}>
          <pointsMaterial color="#00e5ff" size={0.045} transparent opacity={0.45} sizeAttenuation />
        </points>
      </group>

      {/* Atmospheric blue halo glow ring around the planet (96 segments) */}
      <mesh>
        <sphereGeometry args={[1.86, 96, 96]} />
        <meshBasicMaterial
          color="#0066ff"
          transparent
          opacity={0.14}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Inner slow rotation glow ring */}
      <group ref={innerRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.79, 1.81, 96]} />
          <meshBasicMaterial color="#00ffff" transparent opacity={0.18} />
        </mesh>
      </group>



      {/* ── ORBITING PLANES AND SATELLITES ── */}
      {orbits.map((o, i) => (
        <OrbitItem key={i} index={i} {...o} />
      ))}

      {/* Glowing center lights */}
      <pointLight position={[0, 0, 0]} color="#00aaff" intensity={4.5} distance={15} />
      <pointLight position={[2, 3, 2]} color="#00ff88" intensity={2.0} distance={12} />
      <pointLight position={[-2, -3, -2]} color="#ff0088" intensity={2.0} distance={12} />
    </group>
  );
}
