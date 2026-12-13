'use client';

import React, { useEffect, useMemo, useRef } from 'react';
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
  variant: 'clear' | 'cherry' | 'cyan';
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Generates a high-DPI curved decal texture matching the official Cero Grados `0°` cup emblem.
 */
function createCeroGradosEmblemTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, 1024, 1024);

  const cx = 512;
  const cy = 470;

  // Soft cyan outer halo behind the 0° mark
  const radial = ctx.createRadialGradient(cx, cy, 40, cx, cy, 340);
  radial.addColorStop(0, 'rgba(0, 209, 255, 0.34)');
  radial.addColorStop(0.55, 'rgba(0, 209, 255, 0.10)');
  radial.addColorStop(1, 'rgba(0, 209, 255, 0)');
  ctx.fillStyle = radial;
  ctx.beginPath();
  ctx.arc(cx, cy, 340, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const fontSpec =
    '900 410px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif';
  ctx.font = fontSpec;

  const numX = cx - 34;
  const numY = cy + 16;

  // 1. Deep Obsidian Outer Shield Contour (matches the dark badge outline on the logo)
  ctx.save();
  ctx.shadowColor = 'rgba(0, 209, 255, 0.75)';
  ctx.shadowBlur = 36;
  ctx.strokeStyle = '#071420';
  ctx.lineWidth = 74;
  ctx.strokeText('0', numX, numY);
  ctx.restore();

  // 2. Electric Cyan (#00D1FF) Neon Rim Contour
  ctx.strokeStyle = '#00D1FF';
  ctx.lineWidth = 44;
  ctx.strokeText('0', numX, numY);

  // 3. Deep Navy Inner Separation Line
  ctx.strokeStyle = '#081826';
  ctx.lineWidth = 22;
  ctx.strokeText('0', numX, numY);

  // 4. Crisp Pure Ice-White Core Numeral '0'
  const coreGrad = ctx.createLinearGradient(0, cy - 170, 0, cy + 180);
  coreGrad.addColorStop(0, '#FFFFFF');
  coreGrad.addColorStop(0.65, '#EAFBFF');
  coreGrad.addColorStop(1, '#BCEFFF');
  ctx.fillStyle = coreGrad;
  ctx.fillText('0', numX, numY);

  // Degree Ring '°' (upper right of '0')
  const degX = cx + 148;
  const degY = cy - 118;
  const degR = 44;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 209, 255, 0.8)';
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(degX, degY, degR, 0, Math.PI * 2);
  ctx.strokeStyle = '#071420';
  ctx.lineWidth = 42;
  ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(degX, degY, degR, 0, Math.PI * 2);
  ctx.strokeStyle = '#00D1FF';
  ctx.lineWidth = 24;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(degX, degY, degR, 0, Math.PI * 2);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 13;
  ctx.stroke();

  // Four-point cyan sparkles flanking the emblem
  ctx.save();
  ctx.fillStyle = '#9CF0FF';
  ctx.shadowColor = '#00D1FF';
  ctx.shadowBlur = 18;
  drawFourPointStar(ctx, cx - 225, cy - 30, 28, 7);
  drawFourPointStar(ctx, cx + 235, cy + 25, 24, 6);
  ctx.restore();

  // Micro brand pill below '0°'
  const pillY = 742;
  ctx.save();
  ctx.fillStyle = 'rgba(7, 18, 28, 0.86)';
  ctx.strokeStyle = 'rgba(0, 209, 255, 0.72)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(cx - 210, pillY - 36, 420, 72, 36);
  ctx.fill();
  ctx.stroke();

  ctx.font =
    '800 36px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#F5F5F7';
  ctx.letterSpacing = '6px';
  ctx.fillText('CERO GRADOS', cx + 3, pillY + 2);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

const AURA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const AURA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - 0.5;
    // Slight vertical elongation matching the cup silhouette
    vec2 warped = vec2(centered.x * 1.18, centered.y * 0.92);
    float r = length(warped);
    float angle = atan(warped.y, warped.x);

    // Subtle organic breathing shimmer
    float wave = 0.018 * sin(angle * 4.0 + uTime * 1.15) + 0.012 * cos(angle * 3.0 - uTime * 0.85);
    float dist = max(0.0, r + wave);

    // Guaranteed zero-alpha falloff well before quad border
    float outerMask = smoothstep(0.47, 0.06, dist);
    float coreGlow = exp(-dist * 5.2);
    float haloRing = smoothstep(0.36, 0.25, dist) * smoothstep(0.14, 0.25, dist) * 0.42;

    vec3 cyanColor = vec3(0.0, 0.82, 1.0);     // #00D1FF Cian Cero
    vec3 cherryColor = vec3(1.0, 0.18, 0.357); // #FF2E5B Cereza Grani
    vec3 iceWhite = vec3(0.86, 0.97, 1.0);

    // Upper hint of cherry warmth blending into electric cyan cold aura
    float verticalMix = smoothstep(-0.22, 0.30, centered.y);
    vec3 baseAura = mix(cyanColor, mix(cyanColor, cherryColor, 0.34), verticalMix);
    vec3 finalColor = mix(baseAura, iceWhite, coreGlow * 0.35);

    float pulse = 0.92 + 0.08 * sin(uTime * 1.6);
    float alpha = (coreGlow * 0.48 + haloRing + outerMask * 0.16) * outerMask * pulse;

    gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 0.62));
  }
`;

export function GranizadoCup({ rigRef }: GranizadoCupProps) {
  const outerGroupRef = useRef<THREE.Group>(null);
  const idleFloatRef = useRef<THREE.Group>(null);
  const auraMeshRef = useRef<THREE.Mesh>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);

  const emblemTexture = useMemo(() => createCeroGradosEmblemTexture(), []);

  useEffect(() => {
    return () => {
      emblemTexture?.dispose();
    };
  }, [emblemTexture]);

  const auraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  // Upper mound of RoundedBox translucent crushed-ice cubes inside the dome
  const crownIceCubes = useMemo<RoundedIceCubeData[]>(() => {
    const cubes: RoundedIceCubeData[] = [];
    const total = 26;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      const angle = i * 2.3999632;
      const radius = Math.sqrt(t) * 0.6;
      const domeHeight = Math.cos(t * Math.PI * 0.48) * 0.33;
      const jitterY = ((i * 17) % 7) * 0.012;
      const baseScale = 0.165 + ((i * 11) % 7) * 0.015;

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
        size: [baseScale, baseScale * 0.88, baseScale * 0.95],
        variant: i % 2 === 0 ? 'clear' : 'cherry',
      });
    }
    return cubes;
  }, []);

  // Internal suspended translucent ice cubes (crimson upper + glacier cyan lower)
  const suspendedIceCubes = useMemo<RoundedIceCubeData[]>(() => {
    const cubes: RoundedIceCubeData[] = [];
    const total = 14;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      const angle = i * 2.05;
      const y = -0.78 + t * 1.35;
      const cupRadiusAtY = 0.49 + ((y + 0.95) / 1.85) * 0.21;
      const r = cupRadiusAtY * (0.68 + ((i * 5) % 4) * 0.05);
      const s = 0.135 + (i % 4) * 0.015;

      cubes.push({
        position: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        rotation: [(i * 1.1) % 3.1, (i * 0.7) % 3.1, (i * 1.4) % 3.1],
        size: [s, s * 0.9, s * 0.95],
        variant: y < -0.25 ? 'cyan' : i % 2 === 0 ? 'clear' : 'cherry',
      });
    }
    return cubes;
  }, []);

  // Condensation micro-droplets clinging to outer chilled cup glass
  const condensationDrops = useMemo(() => {
    const drops: Array<{ pos: [number, number, number]; scale: number }> = [];
    for (let i = 0; i < 24; i++) {
      const t = i / 24;
      const y = -0.82 + t * 1.54;
      const angle = i * 2.55 + 0.4;
      // Cup tapers linearly from radius 0.55 at y=-1.06 to 0.79 at y=+0.86
      const normY = (y - -1.06) / 1.92;
      const outerR = 0.55 + normY * (0.79 - 0.55) + 0.008;
      drops.push({
        pos: [Math.cos(angle) * outerR, y, Math.sin(angle) * outerR],
        scale: 0.014 + (i % 4) * 0.0045,
      });
    }
    return drops;
  }, []);

  // Floating zero-gravity ice crystal shards orbiting inside the cold aura
  const auraShards = useMemo(() => {
    const shards: Array<{
      pos: [number, number, number];
      rot: [number, number, number];
      scale: number;
    }> = [];
    const coords: Array<[number, number, number]> = [
      [-1.08, 0.48, -0.15],
      [1.1, 0.62, 0.12],
      [-0.98, -0.46, 0.22],
      [1.04, -0.35, -0.18],
      [-0.76, 1.24, -0.1],
      [0.82, 1.32, 0.1],
    ];
    coords.forEach((pos, i) => {
      shards.push({
        pos,
        rot: [i * 0.6, i * 1.1, 0.35],
        scale: 0.055 + (i % 3) * 0.014,
      });
    });
    return shards;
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
    auraUniforms.uTime.value = elapsed;

    // Gentle showcase float & slow turntable rotation
    idleFloatRef.current.position.y = Math.sin(elapsed * 1.3) * 0.045;
    idleFloatRef.current.rotation.y = elapsed * 0.26;

    // Keep volumetric aura plane facing the camera smoothly behind the cup
    if (auraMeshRef.current && outerGroupRef.current) {
      auraMeshRef.current.quaternion.copy(
        outerGroupRef.current.quaternion
      ).invert().multiply(state.camera.quaternion);
    }

    // Slow counter-orbiting halo arcs & floating ice shards
    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.y = -elapsed * 0.18;
      orbitGroupRef.current.position.y = Math.sin(elapsed * 1.1) * 0.03;
    }
  });

  return (
    <group ref={outerGroupRef}>
      {/* VOLUMETRIC COLD AURA (Camera-aligned GLSL atmospheric halo behind the cup) */}
      <mesh ref={auraMeshRef} position={[0, 0.22, -0.55]} renderOrder={-1}>
        <planeGeometry args={[4.6, 5.0]} />
        <shaderMaterial
          vertexShader={AURA_VERTEX_SHADER}
          fragmentShader={AURA_FRAGMENT_SHADER}
          uniforms={auraUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* ORBITAL LOGO HALO ARCS & FLOATING ZERO-G ICE CRYSTALS */}
      <group ref={orbitGroupRef} position={[0, 0.12, 0]}>
        {/* Outer broken cyan halo arc 1 (inspired by the circular cyan emblem ring in the logo) */}
        <mesh rotation={[0.32, 0.2, 0.35]}>
          <torusGeometry args={[1.24, 0.0075, 16, 84, Math.PI * 0.72]} />
          <meshBasicMaterial color="#00D1FF" transparent opacity={0.48} />
        </mesh>

        {/* Outer broken cyan halo arc 2 (opposite quadrant) */}
        <mesh rotation={[0.32, 0.2, 0.35 + Math.PI]}>
          <torusGeometry args={[1.24, 0.0075, 16, 84, Math.PI * 0.72]} />
          <meshBasicMaterial color="#00D1FF" transparent opacity={0.42} />
        </mesh>

        {/* Secondary fine inner orbital ring */}
        <mesh rotation={[-0.26, -0.3, -0.22]}>
          <torusGeometry args={[1.08, 0.005, 12, 72, Math.PI * 0.55]} />
          <meshBasicMaterial color="#9CEFFF" transparent opacity={0.32} />
        </mesh>

        {/* Floating crystalline shards hovering in the aura */}
        {auraShards.map((shard, idx) => (
          <mesh
            key={`aura-shard-${idx}`}
            position={shard.pos}
            rotation={shard.rot}
            scale={[shard.scale * 0.75, shard.scale * 1.45, shard.scale * 0.75]}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshPhysicalMaterial
              color="#CCF7FF"
              emissive="#00D1FF"
              emissiveIntensity={0.35}
              roughness={0.08}
              transmission={0.85}
              ior={1.31}
              clearcoat={1}
              flatShading
            />
          </mesh>
        ))}
      </group>

      {/* COLD FROST & GLACIER MIST MICRO-PARTICLES */}
      <Sparkles
        count={48}
        scale={[2.55, 3.0, 2.55]}
        position={[0, 0.25, 0]}
        size={1.45}
        speed={0.26}
        opacity={0.48}
        color="#E2FAFF"
        noise={0.4}
      />
      <Sparkles
        count={26}
        scale={[2.3, 2.7, 2.3]}
        position={[0, 0.28, 0]}
        size={1.25}
        speed={0.2}
        opacity={0.44}
        color="#00D1FF"
        noise={0.5}
      />

      <group ref={idleFloatRef}>
        {/* 1. BI-TONE LAYERED GRANIZADO SLUSH (Cherry #FF2E5B Top + Glacier Cyan #00D1FF Base, matching logo!) */}
        {/* Upper Cherry Crimson Slush */}
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.725, 0.605, 1.04, 48, 1, false]} />
          <meshPhysicalMaterial
            color="#FF2E5B"
            emissive="#58081C"
            emissiveIntensity={0.32}
            roughness={0.46}
            metalness={0.04}
            transmission={0.14}
            thickness={0.55}
            clearcoat={0.35}
            clearcoatRoughness={0.3}
          />
        </mesh>

        {/* Mid Frosted Gradient Fusion Band */}
        <mesh position={[0, -0.33, 0]}>
          <cylinderGeometry args={[0.606, 0.562, 0.24, 48]} />
          <meshPhysicalMaterial
            color="#7E42A8"
            emissive="#12243B"
            emissiveIntensity={0.28}
            roughness={0.48}
            transmission={0.18}
          />
        </mesh>

        {/* Lower Glacier Cyan (#00D1FF) Slush Layer */}
        <mesh position={[0, -0.71, 0]}>
          <cylinderGeometry args={[0.562, 0.502, 0.58, 48]} />
          <meshPhysicalMaterial
            color="#00C4F5"
            emissive="#004C66"
            emissiveIntensity={0.42}
            roughness={0.42}
            metalness={0.05}
            transmission={0.22}
            thickness={0.5}
            clearcoat={0.4}
          />
        </mesh>

        {/* Sculpted Slush Mound Cap above rim */}
        <mesh position={[0, 0.75, 0]} scale={[1, 0.36, 1]}>
          <sphereGeometry args={[0.715, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshPhysicalMaterial
            color="#FF3864"
            emissive="#4A0718"
            emissiveIntensity={0.26}
            roughness={0.5}
            clearcoat={0.28}
          />
        </mesh>

        {/* Suspended RoundedBox translucent ice cubes inside slush */}
        <group>
          {suspendedIceCubes.map((cube, idx) => (
            <RoundedBox
              key={`sub-${idx}`}
              args={cube.size}
              radius={0.034}
              smoothness={3}
              position={cube.position}
              rotation={cube.rotation}
            >
              <meshPhysicalMaterial
                color={
                  cube.variant === 'cyan'
                    ? '#7BEBFF'
                    : cube.variant === 'clear'
                      ? '#EAFBFF'
                      : '#FF7090'
                }
                roughness={0.08}
                metalness={0.02}
                transmission={0.85}
                thickness={0.35}
                ior={1.31}
                clearcoat={1}
                clearcoatRoughness={0.06}
              />
            </RoundedBox>
          ))}
        </group>

        {/* Crown of RoundedBox crystal ice cubes nestled into top slush mound */}
        <group>
          {crownIceCubes.map((cube, index) => (
            <RoundedBox
              key={`crown-${index}`}
              args={cube.size}
              radius={0.04}
              smoothness={4}
              position={cube.position}
              rotation={cube.rotation}
            >
              <meshPhysicalMaterial
                color={cube.variant === 'clear' ? '#E6FBFF' : '#FF4770'}
                emissive={cube.variant === 'clear' ? '#072633' : '#300611'}
                emissiveIntensity={0.2}
                roughness={cube.variant === 'clear' ? 0.05 : 0.12}
                metalness={0.02}
                transmission={cube.variant === 'clear' ? 0.92 : 0.68}
                thickness={0.48}
                ior={1.31}
                clearcoat={1}
                clearcoatRoughness={0.05}
              />
            </RoundedBox>
          ))}
        </group>

        {/* 2. TRANSLUCENT OUTER CUP + CHILLED CONDENSATION + CURVED `0°` LOGO EMBLEM */}
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.79, 0.55, 1.92, 64, 1, true]} />
          <meshPhysicalMaterial
            color="#F5F5F7"
            transparent
            opacity={0.3}
            roughness={0.09}
            metalness={0.05}
            transmission={0.82}
            thickness={0.45}
            ior={1.48}
            clearcoat={1}
            clearcoatRoughness={0.05}
            reflectivity={0.95}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Solid glowing glacier acrylic cup base */}
        <mesh position={[0, -1.03, 0]}>
          <cylinderGeometry args={[0.55, 0.53, 0.085, 48]} />
          <meshPhysicalMaterial
            color="#BCEFFF"
            emissive="#006888"
            emissiveIntensity={0.35}
            transparent
            opacity={0.65}
            roughness={0.12}
            transmission={0.72}
            ior={1.48}
            clearcoat={1}
          />
        </mesh>

        {/* Exterior Chilled Condensation Micro-Droplets */}
        <group>
          {condensationDrops.map((drop, i) => (
            <mesh key={`drop-${i}`} position={drop.pos} scale={[1, 1.25, 1]}>
              <sphereGeometry args={[drop.scale, 12, 12]} />
              <meshPhysicalMaterial
                color="#EAFBFF"
                roughness={0.04}
                transmission={0.94}
                ior={1.33}
                clearcoat={1}
              />
            </mesh>
          ))}
        </group>

        {/* CURVED `0°` CERO GRADOS OFFICIAL EMBLEM ON FRONT & BACK OF CUP */}
        {emblemTexture && (
          <>
            {/* Front curved decal sleeve */}
            <mesh position={[0, -0.08, 0]} renderOrder={3}>
              <cylinderGeometry
                args={[0.735, 0.618, 0.94, 48, 1, true, -0.56, 1.12]}
              />
              <meshPhysicalMaterial
                map={emblemTexture}
                emissiveMap={emblemTexture}
                emissive="#A6F3FF"
                emissiveIntensity={0.52}
                transparent
                alphaTest={0.03}
                roughness={0.12}
                clearcoat={1}
                clearcoatRoughness={0.06}
                depthWrite={false}
              />
            </mesh>

            {/* Back curved decal sleeve (visible during 360° scroll rotation) */}
            <mesh position={[0, -0.08, 0]} renderOrder={3}>
              <cylinderGeometry
                args={[
                  0.735,
                  0.618,
                  0.94,
                  48,
                  1,
                  true,
                  Math.PI - 0.56,
                  1.12,
                ]}
              />
              <meshPhysicalMaterial
                map={emblemTexture}
                emissiveMap={emblemTexture}
                emissive="#A6F3FF"
                emissiveIntensity={0.52}
                transparent
                alphaTest={0.03}
                roughness={0.12}
                clearcoat={1}
                clearcoatRoughness={0.06}
                depthWrite={false}
              />
            </mesh>
          </>
        )}

        {/* 3. SNAP-FIT RIM & CRYSTAL DOME LID */}
        <mesh position={[0, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.795, 0.034, 20, 64]} />
          <meshPhysicalMaterial
            color="#E8F9FF"
            transparent
            opacity={0.66}
            roughness={0.1}
            metalness={0.08}
            clearcoat={1}
          />
        </mesh>

        {/* Luminous Cyan Snap Seal */}
        <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.802, 0.018, 16, 64]} />
          <meshPhysicalMaterial
            color="#00D1FF"
            emissive="#00D1FF"
            emissiveIntensity={0.28}
            transparent
            opacity={0.48}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>

        {/* Hemispherical Crystal Dome Lid */}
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
            opacity={0.26}
            roughness={0.06}
            metalness={0.04}
            transmission={0.86}
            thickness={0.24}
            ior={1.47}
            clearcoat={1}
            clearcoatRoughness={0.04}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Dome Top Straw Aperture Collar */}
        <mesh position={[0, 1.622, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.195, 0.017, 16, 48]} />
          <meshPhysicalMaterial
            color="#DDF8FF"
            transparent
            opacity={0.68}
            roughness={0.1}
            clearcoat={1}
          />
        </mesh>

        {/* 4. STYLIZED TRANSLUCENT CYAN-CORE STRAW (Matching Logo's angled cyan straw + hardware polish) */}
        <group position={[0.04, 0.82, 0.01]} rotation={[0.06, 0.1, -0.2]}>
          {/* Inner Matte Graphite Core */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.046, 0.046, 2.3, 32]} />
            <meshStandardMaterial
              color="#141C24"
              roughness={0.35}
              metalness={0.45}
            />
          </mesh>

          {/* Outer Translucent Electric Cyan Acrylic Sleeve (#00D1FF) */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.066, 0.066, 2.32, 36]} />
            <meshPhysicalMaterial
              color="#00D1FF"
              emissive="#007799"
              emissiveIntensity={0.34}
              transparent
              opacity={0.78}
              roughness={0.12}
              metalness={0.1}
              transmission={0.55}
              ior={1.49}
              clearcoat={1}
              clearcoatRoughness={0.06}
            />
          </mesh>

          {/* Signature Ice-White / Cyan Lip Chamfer Ring */}
          <mesh position={[0, 1.498, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.058, 0.008, 16, 36]} />
            <meshStandardMaterial
              color="#BDF4FF"
              emissive="#00D1FF"
              emissiveIntensity={0.45}
              roughness={0.18}
            />
          </mesh>

          {/* Hollow interior bore */}
          <mesh position={[0, 1.502, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.048, 24]} />
            <meshBasicMaterial color="#050507" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
