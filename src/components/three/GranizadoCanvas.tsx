'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GranizadoCup, ScrollRigState } from './GranizadoCup';

gsap.registerPlugin(ScrollTrigger);

export function GranizadoCanvas() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  const rigRef = useRef<ScrollRigState>({
    x: 0,
    y: -0.52,
    z: 0,
    rotX: 0.07,
    rotY: 0,
    rotZ: 0.02,
    scale: 0.86,
    active: true,
  });

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isLargeDesktop: '(min-width: 1024px)',
        isTablet: '(min-width: 768px) and (max-width: 1023px)',
        isMobile: '(max-width: 767px)',
      },
      (context) => {
        const { isLargeDesktop, isTablet, isMobile } = context.conditions as {
          isLargeDesktop: boolean;
          isTablet: boolean;
          isMobile: boolean;
        };

        gsap.set(wrapper, { autoAlpha: 1 });

        // 1. Hero Pose
        const heroPose = isLargeDesktop
          ? { x: 0, y: -0.52, z: 0, rotX: 0.07, rotY: 0, rotZ: 0.02, scale: 0.86 }
          : isTablet
            ? { x: 0, y: -0.56, z: 0, rotX: 0.07, rotY: 0, rotZ: 0.02, scale: 0.78 }
            : { x: 0, y: -0.82, z: 0, rotX: 0.06, rotY: 0, rotZ: 0.02, scale: 0.6 };

        // 2. Value Prop Pose ("Cero Reseñas Falsas")
        const valuePose = isLargeDesktop
          ? {
              x: 1.22,
              y: -0.44,
              z: 0,
              rotX: 0.15,
              rotY: Math.PI * 0.72,
              rotZ: -0.2,
              scale: 0.88,
            }
          : isTablet
            ? {
                x: 0.88,
                y: -0.48,
                z: 0,
                rotX: 0.14,
                rotY: Math.PI * 0.72,
                rotZ: -0.18,
                scale: 0.76,
              }
            : {
                x: 0.34,
                y: -0.94,
                z: 0,
                rotX: 0.12,
                rotY: Math.PI * 0.72,
                rotZ: -0.16,
                scale: 0.55,
              };

        // 3. "La Ruta" Pose
        const routePose = isLargeDesktop
          ? {
              x: -1.18,
              y: -0.46,
              z: 0.08,
              rotX: 0.1,
              rotY: Math.PI * 1.42,
              rotZ: 0.14,
              scale: 0.92,
            }
          : isTablet
            ? {
                x: -0.86,
                y: -0.5,
                z: 0.04,
                rotX: 0.1,
                rotY: Math.PI * 1.42,
                rotZ: 0.13,
                scale: 0.78,
              }
            : {
                x: -0.34,
                y: -0.94,
                z: 0,
                rotX: 0.1,
                rotY: Math.PI * 1.42,
                rotZ: 0.12,
                scale: 0.56,
              };

        Object.assign(rigRef.current, heroPose, { active: true });

        const tlToValue = gsap.timeline({
          scrollTrigger: {
            trigger: '#scrolly-value',
            start: 'top bottom',
            end: 'center center',
            scrub: 1,
          },
        });
        tlToValue.fromTo(
          rigRef.current,
          { ...heroPose },
          { ...valuePose, ease: 'power2.inOut', immediateRender: false }
        );

        // On mobile (< 768px), dim 3D Canvas opacity to 0.35 across Sections 2 & 3 so crimson/cyan never competes with text
        if (isMobile) {
          gsap.fromTo(
            wrapper,
            { autoAlpha: 1 },
            {
              autoAlpha: 0.35,
              ease: 'power2.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: '#scrolly-value',
                start: 'top 88%',
                end: 'top 36%',
                scrub: 0.5,
              },
            }
          );
        }

        const tlToRoute = gsap.timeline({
          scrollTrigger: {
            trigger: '#scrolly-route',
            start: 'top bottom',
            end: 'center center',
            scrub: 1,
          },
        });
        tlToRoute.fromTo(
          rigRef.current,
          { ...valuePose },
          { ...routePose, ease: 'power2.inOut', immediateRender: false }
        );

        const tlFadeOut = gsap.timeline({
          scrollTrigger: {
            trigger: '#directorio',
            start: 'top 92%',
            end: 'top 38%',
            scrub: 0.6,
            onUpdate: (self) => {
              const shouldRender = self.progress < 0.98;
              rigRef.current.active = shouldRender;
              setIsVisible((prev) =>
                prev !== shouldRender ? shouldRender : prev
              );
            },
          },
        });

        tlFadeOut.fromTo(
          wrapper,
          { autoAlpha: isMobile ? 0.35 : 1 },
          {
            autoAlpha: 0,
            ease: 'power2.out',
            immediateRender: false,
          }
        );
        tlFadeOut.to(
          rigRef.current,
          {
            y: routePose.y + 0.5,
            scale: routePose.scale * 0.92,
            ease: 'power2.out',
          },
          0
        );
      }
    );

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0"
    >
      <Canvas
        dpr={[1, 1.5]}
        frameloop={isVisible ? 'always' : 'never'}
        camera={{ position: [0, 0.05, 5.8], fov: 36 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <ambientLight intensity={0.4} color="#F5F5F7" />

        <directionalLight
          position={[3.5, 4.5, 4]}
          intensity={1.7}
          color="#F5F5F7"
        />

        <spotLight
          position={[-4.2, 2.4, -2.2]}
          angle={0.55}
          penumbra={0.9}
          intensity={4.2}
          color="#00D1FF"
        />
        <pointLight position={[3.2, -1.2, -2.5]} intensity={2.4} color="#00D1FF" />

        <pointLight position={[0, -2.2, 1.8]} intensity={1.35} color="#FF2E5B" />

        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#F5F5F7"
            scale={[6, 2, 1]}
            position={[0, 4, 1]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={3.4}
            color="#00D1FF"
            scale={[1.2, 6, 1]}
            position={[-4.5, 0.5, -1]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#F5F5F7"
            scale={[1.1, 5.5, 1]}
            position={[4.5, 0.8, 1.2]}
            rotation={[0, -Math.PI / 2.3, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.2}
            color="#FF2E5B"
            scale={3}
            position={[0, -3.5, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </Environment>

        <GranizadoCup rigRef={rigRef} />
      </Canvas>
    </div>
  );
}
