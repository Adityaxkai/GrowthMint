"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere, MeshDistortMaterial, Float, Ring, Stars, Environment, Text } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function AbstractShape() {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.getElapsedTime() * 0.2;
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.3;
    }
  });

  return (
    <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[2, 0]} />
        <meshPhysicalMaterial 
          color="#ffffff" 
          metalness={0.9} 
          roughness={0.1} 
          transmission={0.9} 
          thickness={0.5} 
          wireframe={true}
        />
      </mesh>
    </Float>
  );
}

function FloatingSpheres() {
  return (
    <>
      <Float speed={3} rotationIntensity={2} floatIntensity={3} position={[-4, 2, -2]}>
        <Sphere args={[0.5, 32, 32]}>
          <MeshDistortMaterial color="#f0f0f0" attach="material" distort={0.4} speed={2} roughness={0.2} metalness={0.8} />
        </Sphere>
      </Float>
      
      <Float speed={2} rotationIntensity={1} floatIntensity={2} position={[4, -2, -1]}>
        <Sphere args={[0.7, 32, 32]}>
          <MeshDistortMaterial color="#ffffff" attach="material" distort={0.6} speed={3} roughness={0.1} metalness={0.9} transmission={1} />
        </Sphere>
      </Float>
    </>
  );
}

function FuturisticRings() {
  const ringRef = useRef();
  
  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.5 + Math.PI / 2;
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.5;
    }
  });

  return (
    <group ref={ringRef}>
      <Ring args={[3.2, 3.3, 64]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#aaaaaa" emissive="#ffffff" emissiveIntensity={0.5} transparent opacity={0.5} side={THREE.DoubleSide} />
      </Ring>
      <Ring args={[3.6, 3.65, 64]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#888888" emissive="#dddddd" emissiveIntensity={0.2} transparent opacity={0.3} side={THREE.DoubleSide} />
      </Ring>
    </group>
  );
}

export default function Hero3D() {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[10, 10, 5]} intensity={2} />
        <pointLight position={[-10, -10, -10]} intensity={1} color="#ffffff" />
        
        {/* Environment for realistic reflections */}
        <Environment preset="city" />

        <AbstractShape />
        <FloatingSpheres />
        <FuturisticRings />

        {/* We keep background white by setting a fog matching the background, 
            but for a white futuristic theme, a white background is best handled by CSS. 
            So we let Canvas be transparent and CSS handle the white bg. */}
        <fog attach="fog" args={["#ffffff", 10, 20]} />
        
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} maxPolarAngle={Math.PI / 2 + 0.2} minPolarAngle={Math.PI / 2 - 0.2} />
      </Canvas>
    </div>
  );
}
