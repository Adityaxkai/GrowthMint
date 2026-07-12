"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, useTexture } from "@react-three/drei";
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
        <meshPhysicalMaterial
          color="#ffffff"
          metalness={1.0}
          roughness={0.06}
          clearcoat={1.0}
          clearcoatRoughness={0.01}
          envMapIntensity={2.5}
        />
      </mesh>
      {/* Cabin cockpit (Polished obsidian glass) */}
      <mesh position={[0, 0.08, 0.03]} rotation={[-Math.PI / 8, 0, 0]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshPhysicalMaterial 
          color="#0a0a0a" 
          metalness={1.0} 
          roughness={0.02} 
          clearcoat={1.0} 
          envMapIntensity={2.5} 
        />
      </mesh>
      
      {/* Main Swept wings (Polished chrome) */}
      <group position={[0, -0.06, 0]}>
        <mesh>
          <boxGeometry args={[0.48, 0.01, 0.06]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={1.0}
            roughness={0.06}
            clearcoat={1.0}
            clearcoatRoughness={0.01}
            envMapIntensity={2.5}
          />
        </mesh>
        {/* Left Engine (Chrome Casing) */}
        <mesh position={[-0.14, 0, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.09, 8]} />
          <meshPhysicalMaterial color="#ffffff" metalness={1.0} roughness={0.08} envMapIntensity={2.0} />
        </mesh>
        {/* Left Engine Glowing Afterburner/Exhaust */}
        <mesh position={[-0.14, 0, -0.085]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.016, 0.03, 6, 1, true]} />
          <meshStandardMaterial color="#ff5500" emissive="#ff5500" emissiveIntensity={8.0} />
        </mesh>
        
        {/* Right Engine (Chrome Casing) */}
        <mesh position={[0.14, 0, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.09, 8]} />
          <meshPhysicalMaterial color="#ffffff" metalness={1.0} roughness={0.08} envMapIntensity={2.0} />
        </mesh>
        {/* Right Engine Glowing Afterburner/Exhaust */}
        <mesh position={[0.14, 0, -0.085]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.016, 0.03, 6, 1, true]} />
          <meshStandardMaterial color="#ff5500" emissive="#ff5500" emissiveIntensity={8.0} />
        </mesh>
      </group>

      {/* Tail fin & stabilizers (Polished chrome) */}
      <group position={[0, -0.16, 0]}>
        {/* Horizontal stabilizer (elevators) */}
        <mesh>
          <boxGeometry args={[0.18, 0.008, 0.04]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={1.0}
            roughness={0.06}
            clearcoat={1.0}
            clearcoatRoughness={0.01}
            envMapIntensity={2.5}
          />
        </mesh>
        {/* Vertical tail fin */}
        <mesh position={[0, 0, 0.05]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.07, 0.008, 0.08]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={1.0}
            roughness={0.06}
            clearcoat={1.0}
            clearcoatRoughness={0.01}
            envMapIntensity={2.5}
          />
        </mesh>
      </group>
      
      {/* Wingtip glowing navigation LED lights */}
      <mesh position={[-0.24, -0.06, 0]}>
        <sphereGeometry args={[0.015, 6, 6]} />
        <meshStandardMaterial color="#ff3333" emissive="#ff3333" emissiveIntensity={8.0} /> {/* Red left light */}
      </mesh>
      <mesh position={[0.24, -0.06, 0]}>
        <sphereGeometry args={[0.015, 6, 6]} />
        <meshStandardMaterial color="#33ff33" emissive="#33ff33" emissiveIntensity={8.0} /> {/* Green right light */}
      </mesh>
    </group>
  );
}

// ─── Stylized High-Fidelity Satellite Mesh ───────────────────────────────────
function Satellite() {
  return (
    <group>
      {/* Premium Silver Foil Main Body (Highly Polished Spacecraft Core) */}
      <mesh>
        <boxGeometry args={[0.13, 0.13, 0.13]} />
        <meshPhysicalMaterial
          color="#ffffff" // Silver Mylar Foil
          metalness={1.0}
          roughness={0.06}
          clearcoat={1.0}
          clearcoatRoughness={0.02}
          envMapIntensity={2.5}
        />
      </mesh>

      {/* Structural Central Boom Shaft (Chrome) */}
      <mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.16, 6]} />
        <meshStandardMaterial color="#8899aa" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Sensor probe pin 1 */}
      <mesh position={[0.05, 0.05, 0.05]}>
        <sphereGeometry args={[0.016, 8, 8]} />
        <meshStandardMaterial color="#ffffff" metalness={1.0} roughness={0.02} />
      </mesh>
      <mesh position={[0.05, 0.05, 0.085]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.003, 0.003, 0.05, 4]} />
        <meshStandardMaterial color="#cccccc" metalness={0.9} />
      </mesh>

      {/* Chrome instrument cylinder on top */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.05, 8]} />
        <meshStandardMaterial color="#ffffff" metalness={1.0} roughness={0.02} />
      </mesh>

      {/* Thruster nozzle at the back (-Z) */}
      <mesh position={[0, 0, -0.11]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.022, 0.04, 8, 1, true]} />
        <meshStandardMaterial color="#2d3748" metalness={0.85} roughness={0.3} />
      </mesh>

      {/* Left Solar Panel wing (with chrome struts and cell grid) */}
      <group position={[-0.24, 0, 0]}>
        {/* Support Bar */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.07, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.14, 6]} />
          <meshStandardMaterial color="#ffffff" metalness={1.0} roughness={0.02} />
        </mesh>
        {/* Panel frame (chrome) */}
        <mesh>
          <boxGeometry args={[0.26, 0.085, 0.01]} />
          <meshStandardMaterial color="#ffffff" metalness={1.0} roughness={0.02} />
        </mesh>
        {/* Solar Cells (Dark Blue/Black Silicon Grid) */}
        <mesh position={[0, 0, 0.006]}>
          <boxGeometry args={[0.24, 0.075, 0.002]} />
          <meshPhysicalMaterial 
            color="#0a122c" 
            roughness={0.04} 
            metalness={0.95} 
            clearcoat={1.0} 
            envMapIntensity={2.0} 
          />
        </mesh>
        {/* Grid wireframe overlay for cell lines (Muted Silver) */}
        <mesh position={[0, 0, 0.008]}>
          <boxGeometry args={[0.24, 0.075, 0.002]} />
          <meshBasicMaterial color="#a0aec0" wireframe transparent opacity={0.28} />
        </mesh>
      </group>

      {/* Right Solar Panel wing */}
      <group position={[0.24, 0, 0]}>
        {/* Support Bar */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.07, 0, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.14, 6]} />
          <meshStandardMaterial color="#ffffff" metalness={1.0} roughness={0.02} />
        </mesh>
        {/* Panel frame */}
        <mesh>
          <boxGeometry args={[0.26, 0.085, 0.01]} />
          <meshStandardMaterial color="#ffffff" metalness={1.0} roughness={0.02} />
        </mesh>
        {/* Solar Cells */}
        <mesh position={[0, 0, 0.006]}>
          <boxGeometry args={[0.24, 0.075, 0.002]} />
          <meshPhysicalMaterial 
            color="#0a122c" 
            roughness={0.04} 
            metalness={0.95} 
            clearcoat={1.0} 
            envMapIntensity={2.0} 
          />
        </mesh>
        {/* Grid wireframe overlay */}
        <mesh position={[0, 0, 0.008]}>
          <boxGeometry args={[0.24, 0.075, 0.002]} />
          <meshBasicMaterial color="#a0aec0" wireframe transparent opacity={0.28} />
        </mesh>
      </group>

      {/* Communications Parabolic Dish (facing forward +Z) */}
      <group position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
        {/* Dish cup (Silver/White High-Gain Antenna) */}
        <mesh>
          <sphereGeometry args={[0.09, 16, 16, 0, Math.PI * 2, 0, Math.PI / 3]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={1.0}
            roughness={0.05}
            clearcoat={1.0}
            side={THREE.DoubleSide}
            envMapIntensity={2.5}
          />
        </mesh>
        {/* Central feed horn */}
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.06, 6]} />
          <meshStandardMaterial color="#ffffff" metalness={1.0} roughness={0.02} />
        </mesh>
      </group>
    </group>
  );
}

// ─── Single Orbit Path & Traveling Object ────────────────────────────────────
function OrbitItem({ rX, rZ, speed, tiltX, tiltY, tiltZ, color, isPlane, index }) {
  const itemRef = useRef();
  const orbitRef = useRef();
  const angle = useRef(Math.random() * Math.PI * 2);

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

  useFrame((state, delta) => {
    angle.current += speed * delta;

    if (itemRef.current) {
      // Calculate position on the tilted orbit plane
      const localPos = new THREE.Vector3(
        Math.cos(angle.current) * rX,
        0,
        Math.sin(angle.current) * rZ
      );
      itemRef.current.position.copy(localPos);

      // Orient the object in the direction of travel (tangent vector)
      const tangent = new THREE.Vector3(
        -Math.sin(angle.current) * rX,
        0,
        Math.cos(angle.current) * rZ
      ).normalize();
      
      const up = new THREE.Vector3(0, 1, 0);
      const matrix = new THREE.Matrix4().lookAt(new THREE.Vector3(), tangent, up);
      itemRef.current.quaternion.setFromRotationMatrix(matrix);
    }
  });

  const rotEuler = [tiltX, tiltY, tiltZ];

  return (
    <group rotation={rotEuler}>
      {/* Dashed/thin glowing orbital ring */}
      <line geometry={pathGeometry}>
        <lineBasicMaterial color={color} transparent opacity={0.06} />
      </line>

      {/* Traveling object */}
      <group ref={itemRef}>
        {isPlane ? <Airplane /> : <Satellite />}
      </group>
    </group>
  );
}

// ─── Expanding Signal Radar Wave ─────────────────────────────────────────────
function SignalWave({ delay }) {
  const ref = useRef();
  useFrame((state) => {
    const t = (state.clock.elapsedTime * 0.45 + delay) % 1.0;
    if (ref.current) {
      ref.current.scale.setScalar(1.0 + t * 2.8);
      ref.current.material.opacity = (1.0 - t) * 0.35;
    }
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[1.76, 1.80, 32]} />
      <meshBasicMaterial color="#00aaff" transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

// ─── Main Section Scene ───────────────────────────────────────────────────────
export default function SupercarScene() {
  const scroll = useScroll();
  const masterRef = useRef();
  const globeRef = useRef();
  const innerRef = useRef();
  const cloudsRef = useRef();

  // Load the standard Earth texture maps (atmos, specular oceans, transparent clouds)
  const [atmosMap, specularMap, cloudsMap] = useTexture([
    "/textures/earth_atmos.jpg",
    "/textures/earth_specular.jpg",
    "/textures/earth_clouds.png",
  ]);

  // Definition for 12 satellites and planes
  const orbits = useMemo(() => [
    // Planes (lower, faster orbits)
    { rX: 2.3, rZ: 2.3, speed: 0.42, tiltX: 0.6,  tiltY: 0.2,  tiltZ: 0.4,  color: "#ff3366", isPlane: true },
    { rX: 2.4, rZ: 2.4, speed: -0.38, tiltX: -0.5, tiltY: 0.8,  tiltZ: -0.2, color: "#00ff88", isPlane: true },
    { rX: 2.2, rZ: 2.2, speed: 0.46, tiltX: 0.2,  tiltY: -0.9, tiltZ: 0.7,  color: "#00aaff", isPlane: true },
    { rX: 2.5, rZ: 2.5, speed: -0.40, tiltX: 0.9,  tiltY: 0.4,  tiltZ: -0.8, color: "#ffff33", isPlane: true },
    { rX: 2.35,rZ: 2.35,speed: 0.45, tiltX: -0.8, tiltY: -0.5, tiltZ: 0.3,  color: "#ffaa00", isPlane: true },

    // Satellites (higher, wider orbits)
    { rX: 3.4, rZ: 3.4, speed: 0.22, tiltX: 0.4,  tiltY: 1.2,  tiltZ: 0.2,  color: "#00ffff", isPlane: false },
    { rX: 3.8, rZ: 3.8, speed: -0.18, tiltX: -0.3, tiltY: -0.7, tiltZ: 0.6,  color: "#ff00ff", isPlane: false },
    { rX: 3.6, rZ: 3.6, speed: 0.25, tiltX: 0.8,  tiltY: -0.3, tiltZ: -0.5, color: "#00ff66", isPlane: false },
    { rX: 4.1, rZ: 4.1, speed: -0.15, tiltX: -0.6, tiltY: 0.9,  tiltZ: 0.1,  color: "#3b82f6", isPlane: false },
    { rX: 3.9, rZ: 3.9, speed: 0.20, tiltX: 1.1,  tiltY: -1.0, tiltZ: -0.9, color: "#f59e0b", isPlane: false },
    { rX: 3.5, rZ: 3.5, speed: -0.24, tiltX: 0.5,  tiltY: 0.5,  tiltZ: 0.5,  color: "#ec4899", isPlane: false },
    { rX: 4.3, rZ: 4.3, speed: 0.16, tiltX: -0.9, tiltY: 0.2,  tiltZ: -0.4, color: "#a855f7", isPlane: false },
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

    // Spin the globe slowly
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.07;
    }
    // Spin the clouds at a slightly offset rate
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.095;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.08;
    }
  });

  return (
    <group ref={masterRef} position={[0, -0.6, 15]}>
      {/* ── CENTRAL textured earth globe ── */}
      <group ref={globeRef}>
        {/* Core textured planet body (High-Segment Sphere) */}
        <mesh>
          <sphereGeometry args={[1.74, 96, 96]} />
          <meshPhysicalMaterial
            map={atmosMap}
            roughnessMap={specularMap}
            roughness={0.4}
            metalness={0.05}
            clearcoat={0.35}
            clearcoatRoughness={0.08}
            envMapIntensity={1.5}
          />
        </mesh>

        {/* Dynamic atmospheric cloud shell */}
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[1.765, 96, 96]} />
          <meshStandardMaterial
            alphaMap={cloudsMap}
            transparent
            color="#ffffff"
            opacity={0.28}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Latitude/Longitude Wireframe overlay (Subtle Vector Grid) */}
        <mesh>
          <sphereGeometry args={[1.78, 24, 24]} />
          <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.03} />
        </mesh>

        {/* Glowing Continental Dot Grid */}
        <points geometry={globePointsGeometry}>
          <pointsMaterial color="#00e5ff" size={0.038} transparent opacity={0.28} sizeAttenuation />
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

      {/* Expanding radar waves */}
      <SignalWave delay={0.0} />
      <SignalWave delay={0.33} />
      <SignalWave delay={0.66} />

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
