'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

export interface ScrollRigState {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  active: boolean;
}

interface GranizadoCupProps {
  rigRef: React.MutableRefObject<ScrollRigState>;
}

interface RoundedIceCubeData {
  position: [number, number, number];
  rotation: [number, number, number];
  size: [number, number, number];
  variant: 'clear' | 'syrup';
}

/**
 * Procedural 3D Granizado ("Grani grani") with translucent RoundedBox ice cubes,
 * angled matte-graphite straw with #00D1FF detail, and subtle cold frost particles.
 */
export function GranizadoCup({ rigRef }: GranizadoCupProps) {
  const outerGroupRef = useRef<THREE.Group>(null);
  const idleFloatRef = useRef<THREE.Group>(null);

  // Upper mound of RoundedBox translucent crushed-ice cubes inside the dome
  const crownIceCubes = useMemo<RoundedIceCubeData[]>(() => {
    const cubes: RoundedIceCubeData[] = [];
    const total = 28;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      const angle = i * 2.3999632; // Golden angle
      const radius = Math.sqrt(t) * 0.61;
      const domeHeight = Math.cos(t * Math.PI * 0.48) * 0.32;
      const jitterY = ((i * 17) % 7) * 0.011;
      const baseScale = 0.16 + ((i * 11) % 7) * 0.014;

      cubes.push({
        position: [
          Math.cos(angle) * radius,
          0.74 + domeHeight + jitterY,
          Math.sin(angle) * radius,
        ],
        rotation: [
          (i * 0.92) % Math.PI,
          (i * 1.65) % Math.PI,
          (i * 0.58) % Math.PI,
        ],
        size: [baseScale, baseScale * 0.86, baseScale * 0.94],
        variant: i % 3 === 0 ? 'clear' : 'syrup',
      });
    }
    return cubes;
  }, []);

  // Internal suspended translucent ice cubes visible near the cup walls
  const suspendedIceCubes = useMemo<RoundedIceCubeData[]>(() => {
    const cubes: RoundedIceCubeData[] = [];
    const total = 14;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      const angle = i * 2.05;
      const y = -0.68 + t * 1.28;
      const cupRadiusAtY = 0.49 + ((y + 0.9) / 1.8) * 0.2;
      const r = cupRadiusAtY * (0.68 + ((i * 5) % 4) * 0.05);
      const s = 0.13 + (i % 4) * 0.015;

      cubes.push({
        position: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        rotation: [(i * 1.1) % 3.1, (i * 0.7) % 3.1, (i * 1.4) % 3.1],
        size: [s, s * 0.9, s * 0.95],
        variant: i % 2 === 0 ? 'clear' : 'syrup',
      });
    }
    return cubes;
  }, []);

  useFrame((state, delta) => {
    const rig = rigRef.current;
    if (!rig.active || !outerGroupRef.current || !idleFloatRef.current) return;

    const damp = 1 - Math.exp(-7.5 * delta);

    outerGroupRef.current.position.x = THREE.MathUtils.lerp(
      outerGroupRef.current.position.x,
      rig.x,
      damp
    );
    outerGroupRef.current.position.y = THREE.MathUtils.lerp(
      outerGroupRef.current.position.y,
      rig.y,
      damp
    );
    outerGroupRef.current.position.z = THREE.MathUtils.lerp(
      outerGroupRef.current.position.z,
      rig.z,
      damp
    );

    outerGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      outerGroupRef.current.rotation.x,
      rig.rotX,
      damp
    );
    outerGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      outerGroupRef.current.rotation.y,
      rig.rotY,
      damp
    );
    outerGroupRef.current.rotation.z = THREE.MathUtils.lerp(
      outerGroupRef.current.rotation.z,
      rig.rotZ,
      damp
    );

    const nextScale = THREE.MathUtils.lerp(
      outerGroupRef.current.scale.x,
      rig.scale,
      damp
    );
    outerGroupRef.current.scale.setScalar(nextScale);

    const elapsed = state.clock.getElapsedTime();
    idleFloatRef.current.position.y = Math.sin(elapsed * 1.3) * 0.045;
    idleFloatRef.current.rotation.y = elapsed * 0.25;
  });

  return (
    <group ref={outerGroupRef}>
      {/* Subtle Cold Frost / Vapor Micro-Particles drifting around the cup */}
      <Sparkles
        count={36}
        scale={[2.25, 2.75, 2.25]}
        position={[0, 0.25, 0]}
        size={1.25}
        speed={0.22}
        opacity={0.34}
        color="#D8F8FF"
        noise={0.35}
      />
      <Sparkles
        count={16}
        scale={[2.0, 2.4, 2.0]}
        position={[0, 0.3, 0]}
        size={1.05}
        speed={0.18}
        opacity={0.28}
        color="#00D1FF"
        noise={0.45}
      />

      <group ref={idleFloatRef}>
        {/* 1. GRANIZADO CORE SLUSH (#FF2E5B Cereza Grani) */}
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.72, 0.505, 1.74, 48, 1, false]} />
          <meshPhysicalMaterial
            color="#FF2E5B"
            emissive="#4A0718"
            emissiveIntensity={0.26}
            roughness={0.52}
            metalness={0.04}
            transmission={0.14}
            thickness={0.6}
            clearcoat={0.3}
            clearcoatRoughness={0.35}
          />
        </mesh>

        {/* Deeper lower cherry concentrate base */}
        <mesh position={[0, -0.58, 0]}>
          <cylinderGeometry args={[0.6, 0.5, 0.84, 40]} />
          <meshStandardMaterial
            color="#C41238"
            roughness={0.62}
            metalness={0.05}
          />
        </mesh>

        {/* Suspended RoundedBox translucent ice cubes inside slush */}
        <group>
          {suspendedIceCubes.map((cube, idx) => (
            <RoundedBox
              key={`sub-${idx}`}
              args={cube.size}
              radius={0.032}
              smoothness={3}
              position={cube.position}
              rotation={cube.rotation}
            >
              <meshPhysicalMaterial
                color={cube.variant === 'clear' ? '#EAFBFF' : '#FF6B8B'}
                roughness={0.09}
                metalness={0.02}
                transmission={0.82}
                thickness={0.35}
                ior={1.31}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            </RoundedBox>
          ))}
        </group>

        {/* Crown of RoundedBox translucent ice cubes above liquid rim */}
        <group>
          {crownIceCubes.map((cube, index) => (
            <RoundedBox
              key={`crown-${index}`}
              args={cube.size}
              radius={0.038}
              smoothness={4}
              position={cube.position}
              rotation={cube.rotation}
            >
              <meshPhysicalMaterial
                color={cube.variant === 'clear' ? '#E4FAFF' : '#FF3D68'}
                emissive={cube.variant === 'clear' ? '#041920' : '#2C050F'}
                emissiveIntensity={0.18}
                roughness={cube.variant === 'clear' ? 0.06 : 0.14}
                metalness={0.02}
                transmission={cube.variant === 'clear' ? 0.9 : 0.68}
                thickness={0.45}
                ior={1.31}
                clearcoat={1}
                clearcoatRoughness={0.06}
              />
            </RoundedBox>
          ))}
        </group>

        {/* 2. TRANSLUCENT OUTER CUP (Frosted Studio Acrylic / PET) */}
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.79, 0.55, 1.92, 64, 1, true]} />
          <meshPhysicalMaterial
            color="#F5F5F7"
            transparent
            opacity={0.33}
            roughness={0.11}
            metalness={0.05}
            transmission={0.8}
            thickness={0.45}
            ior={1.48}
            clearcoat={1}
            clearcoatRoughness={0.07}
            reflectivity={0.92}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Solid clear cup base */}
        <mesh position={[0, -1.03, 0]}>
          <cylinderGeometry args={[0.55, 0.53, 0.08, 48]} />
          <meshPhysicalMaterial
            color="#D8F6FF"
            transparent
            opacity={0.55}
            roughness={0.14}
            transmission={0.68}
            ior={1.48}
            clearcoat={1}
          />
        </mesh>

        {/* Hairline #00D1FF calibration ring */}
        <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.675, 0.0055, 12, 64]} />
          <meshBasicMaterial color="#00D1FF" transparent opacity={0.42} />
        </mesh>

        {/* 3. SNAP-FIT RIM & CLEAR DOME LID */}
        <mesh position={[0, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.795, 0.032, 20, 64]} />
          <meshPhysicalMaterial
            color="#E8F9FF"
            transparent
            opacity={0.6}
            roughness={0.11}
            metalness={0.08}
            clearcoat={1}
          />
        </mesh>

        <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.8, 0.017, 16, 64]} />
          <meshPhysicalMaterial
            color="#00D1FF"
            transparent
            opacity={0.32}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>

        {/* Hemispherical Dome Lid with top aperture */}
        <mesh position={[0, 0.86, 0]}>
          <sphereGeometry
            args={[
              0.79,
              64,
              32,
              0,
              Math.PI * 2,
              0.25,
              Math.PI * 0.48 - 0.25,
            ]}
          />
          <meshPhysicalMaterial
            color="#F5F5F7"
            transparent
            opacity={0.27}
            roughness={0.07}
            metalness={0.04}
            transmission={0.85}
            thickness={0.24}
            ior={1.47}
            clearcoat={1}
            clearcoatRoughness={0.05}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Dome Top Straw Aperture Collar */}
        <mesh position={[0, 1.622, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.195, 0.016, 16, 48]} />
          <meshPhysicalMaterial
            color="#E6F8FF"
            transparent
            opacity={0.62}
            roughness={0.11}
            clearcoat={1}
          />
        </mesh>

        {/* 4. STYLIZED STRAW (Matte Graphite emerging at slight angle + #00D1FF detail) */}
        <group position={[0.02, 0.82, 0.01]} rotation={[0.06, 0.1, -0.18]}>
          {/* Outer Matte Graphite body (#2A2A32 catches studio rim light cleanly against #050507) */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.062, 0.062, 2.32, 36]} />
            <meshPhysicalMaterial
              color="#2B2B33"
              roughness={0.38}
              metalness={0.42}
              clearcoat={0.22}
              clearcoatRoughness={0.35}
            />
          </mesh>

          {/* Subtle precision #00D1FF anodized ring near upper mouthpiece */}
          <mesh position={[0, 1.31, 0]}>
            <cylinderGeometry args={[0.0645, 0.0645, 0.055, 36]} />
            <meshStandardMaterial
              color="#00D1FF"
              emissive="#00D1FF"
              emissiveIntensity={0.38}
              roughness={0.22}
              metalness={0.5}
            />
          </mesh>

          {/* Fine #00D1FF lip chamfer ring at top tip */}
          <mesh position={[0, 1.498, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.056, 0.006, 16, 36]} />
            <meshStandardMaterial
              color="#00D1FF"
              emissive="#00D1FF"
              emissiveIntensity={0.25}
              roughness={0.25}
            />
          </mesh>

          {/* Hollow interior bore */}
          <mesh position={[0, 1.501, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.05, 24]} />
            <meshBasicMaterial color="#050507" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
