"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function FooterGlobe() {
  const groupRef = useRef();
  const equatorRef = useRef();

  // Generate glowing grid points on the Earth's surface (same math as the original globe)
  const pointsGeometry = useMemo(() => {
    const pts = [];
    const count = 550; // optimized count for footer size
    const g = Math.PI * (3 - Math.sqrt(5));
    const radius = 1.45; // slightly scaled down for footer frame
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y) * radius;
      const theta = g * i;
      pts.push(new THREE.Vector3(Math.cos(theta) * r, y * radius, Math.sin(theta) * r));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    if (groupRef.current) {
      // Gentle constant rotation
      groupRef.current.rotation.y = elapsed * 0.16;
      groupRef.current.rotation.x = Math.sin(elapsed * 0.08) * 0.08;
    }
    if (equatorRef.current) {
      // Counter rotation for the equator ring
      equatorRef.current.rotation.z = -elapsed * 0.22;
    }
  });

  return (
    <group ref={groupRef}>
      {/* 1. Core textured/colored inner sphere */}
      <mesh>
        <sphereGeometry args={[1.42, 32, 32]} />
        <meshStandardMaterial
          color="#081e3f"
          roughness={0.28}
          metalness={0.8}
        />
      </mesh>

      {/* 2. Holographic glowing dot shell */}
      <points geometry={pointsGeometry}>
        <pointsMaterial
          color="#3186ff"
          size={0.035}
          sizeAttenuation={true}
          transparent
          opacity={0.7}
        />
      </points>

      {/* 3. Outer equator coordinates ring */}
      <mesh ref={equatorRef} rotation={[Math.PI / 2.2, 0, 0]}>
        <ringGeometry args={[1.56, 1.585, 48]} />
        <meshBasicMaterial
          color="#3186ff"
          opacity={0.3}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 4. Small satellite orbit node */}
      <mesh position={[1.8, 0.4, 0]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial color="#ff3366" />
      </mesh>
    </group>
  );
}
