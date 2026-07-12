"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useScroll, useTexture } from "@react-three/drei";
import * as THREE from "three";

function ss(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function makeMountain(w, d, ws, ds, freq, amp) {
  const geo = new THREE.PlaneGeometry(w, d, ws, ds);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const nx = x * freq, nz = z * freq;
    
    // Fractal Brownian Motion (fBm) noise harmonics for sharp rocky details
    // Base macro hills
    let h = Math.sin(nx * 0.45) * 4.2 + Math.cos(nz * 0.5) * 3.6;
    // Medium peaks
    h += Math.sin(nx * 1.25 + nz * 0.95) * 1.9;
    h += Math.cos(nx * 2.3 - nz * 1.6) * 1.2;
    // High-frequency rocky noise (for gravel and jagged ridges)
    h += Math.sin(nx * 5.2 + nz * 3.8) * 0.35;
    h += Math.cos(nx * 10.5 - nz * 7.2) * 0.16;
    h += Math.sin(nx * 21.0 + nz * 14.0) * 0.06;
    
    const fade = Math.max(0, 1 - (Math.abs(x) / (w * 0.44)) ** 2);
    pos.setY(i, Math.max(0, h * amp * fade));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function Particles({ count, pointsRef }) {
  const localRef = useRef();
  const ref = pointsRef || localRef;
  const data = useMemo(() => {
    const p = new Float32Array(count * 3);
    const v = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i*3]   = (Math.random() - 0.5) * 70;
      p[i*3+1] = (Math.random() - 0.5) * 20;
      p[i*3+2] = (Math.random() - 0.5) * 45;
      v[i*3]   = (Math.random() - 0.5) * 0.008;
      v[i*3+1] = 0.012 + Math.random() * 0.025;
      v[i*3+2] = (Math.random() - 0.5) * 0.008;
    }
    return { p, v };
  }, [count]);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(data.p, 3));
    return g;
  }, [data]);

  useFrame(() => {
    if (!ref.current) return;
    const attr = ref.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      data.p[i*3]   += data.v[i*3];
      data.p[i*3+1] += data.v[i*3+1];
      data.p[i*3+2] += data.v[i*3+2];
      if (data.p[i*3+1] > 16) data.p[i*3+1] = -12;
      attr.setXYZ(i, data.p[i*3], data.p[i*3+1], data.p[i*3+2]);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#777777" size={0.055} transparent opacity={0.45} sizeAttenuation />
    </points>
  );
}

const nearGeo  = typeof window !== "undefined" ? makeMountain(85, 45, 100, 45, 0.22, 1.5) : null;
const midGeo   = typeof window !== "undefined" ? makeMountain(85, 45, 80,  35, 0.17, 1.05) : null;
const farGeo   = typeof window !== "undefined" ? makeMountain(85, 45, 60,  25, 0.13, 0.65) : null;

export default function HorrorMountains() {
  const scroll = useScroll();
  const masterRef = useRef();
  const moonLightRef = useRef();
  const moonMaterialRef = useRef();
  const fogRefs = useRef([]);
  const pointsRef = useRef();

  // Load moon and rock normal textures
  const [moonTexture, rockNormal] = useTexture([
    "/textures/moon.jpg",
    "/textures/rock_normals.jpg",
  ]);

  // Set repeating parameters on the normal map for fine rock bumps tiling
  useMemo(() => {
    if (rockNormal) {
      rockNormal.wrapS = THREE.RepeatWrapping;
      rockNormal.wrapT = THREE.RepeatWrapping;
      rockNormal.repeat.set(12, 8);
    }
  }, [rockNormal]);

  const near = useMemo(() => nearGeo || makeMountain(85, 45, 100, 45, 0.22, 1.5), []);
  const mid  = useMemo(() => midGeo  || makeMountain(85, 45, 80,  35, 0.17, 1.05), []);
  const far  = useMemo(() => farGeo  || makeMountain(85, 45, 60,  25, 0.13, 0.65), []);

  useFrame((state, delta) => {
    const o = scroll.offset;
    // Enter 0.15→0.27, exit 0.28→0.34
    const enter = ss(0.15, 0.27, o);
    const exit  = 1 - ss(0.28, 0.34, o);
    const v     = enter * exit;

    if (masterRef.current) {
      const tY = THREE.MathUtils.lerp(-24, -8, v);
      masterRef.current.position.y = THREE.MathUtils.damp(masterRef.current.position.y, tY, 5, delta);
      
      // Dynamic scroll parallax: rotate mountains on Y-axis as we scroll past (offset centered around 0.23)
      const targetRotY = (o - 0.23) * 0.38;
      masterRef.current.rotation.y = THREE.MathUtils.damp(masterRef.current.rotation.y, targetRotY, 4, delta);
      
      masterRef.current.visible = v > 0.005;
    }
    
    if (moonLightRef.current) {
      moonLightRef.current.intensity = v * (2.2 + Math.sin(state.clock.elapsedTime * 0.35) * 0.3);
    }

    // Breathing magma moon glow
    if (moonMaterialRef.current) {
      moonMaterialRef.current.emissiveIntensity = 1.3 + Math.sin(state.clock.elapsedTime * 0.7) * 0.35;
    }

    // Animated drifting fog mists
    fogRefs.current.forEach((fog, i) => {
      if (fog) {
        // Slow horizontal drifting
        fog.position.x = Math.sin(state.clock.elapsedTime * 0.12 + i * 1.5) * 2.5;
        // Slow vertical float bobbing
        fog.position.y = 3 + i * 0.4 + Math.cos(state.clock.elapsedTime * 0.22 + i * 2.0) * 0.2;
      }
    });

    // Fade ash particles
    if (pointsRef.current && pointsRef.current.material) {
      pointsRef.current.material.opacity = v * 0.45;
    }
  });

  return (
    <group ref={masterRef} position={[0, -24, -18]}>
      {/* Detailed Cratered Moon */}
      <mesh position={[8, 16, -8]} rotation={[0.1, 0.4, 0.2]}>
        <sphereGeometry args={[4, 40, 40]} />
        <meshStandardMaterial
          ref={moonMaterialRef}
          map={moonTexture}
          color="#ff6a1a"          // Warm volcanic glow tint
          emissive="#5c1c00"       // Internal magma glow
          emissiveMap={moonTexture} // Self-lit craters
          emissiveIntensity={1.4}
          roughness={0.7}
          metalness={0.0}
        />
      </mesh>

      {/* Moon Atmospheric Corona / Glow */}
      <mesh position={[8, 16, -8.3]}>
        <sphereGeometry args={[4.4, 24, 24]} />
        <meshBasicMaterial
          color="#ff4400"
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      <pointLight ref={moonLightRef} position={[8, 16, -8]} color="#ff6200" intensity={0} distance={80} />

      {/* Fog layers */}
      {[-2, -6, -10, -14, -18].map((z, i) => (
        <mesh key={i} ref={el => (fogRefs.current[i] = el)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 3 + i * 0.4, z]}>
          <planeGeometry args={[110, 35]} />
          <meshBasicMaterial color="#050505" transparent opacity={0.07 + i * 0.012} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}

      {/* Far mountains - Jagged fractal rock with normal bumps */}
      <mesh geometry={far} position={[0, 0, -20]}>
        <meshStandardMaterial
          color="#0a0c16"
          roughness={0.76}
          metalness={0.16}
          normalMap={rockNormal}
          normalScale={new THREE.Vector2(1.2, 1.2)}
        />
      </mesh>
      {/* Mid mountains - Jagged fractal rock with normal bumps */}
      <mesh geometry={mid} position={[0, 0, -12]}>
        <meshStandardMaterial
          color="#080a12"
          roughness={0.76}
          metalness={0.16}
          normalMap={rockNormal}
          normalScale={new THREE.Vector2(1.2, 1.2)}
        />
      </mesh>
      {/* Near mountains - Jagged fractal rock with normal bumps */}
      <mesh geometry={near} position={[0, 0, -4]}>
        <meshStandardMaterial
          color="#05060a"
          roughness={0.76}
          metalness={0.16}
          normalMap={rockNormal}
          normalScale={new THREE.Vector2(1.2, 1.2)}
        />
      </mesh>

      <ambientLight color="#1a0800" intensity={0.5} />
      <Particles count={300} pointsRef={pointsRef} />
    </group>
  );
}
