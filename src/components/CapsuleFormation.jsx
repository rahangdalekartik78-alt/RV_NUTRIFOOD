import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CapsuleGraphic from './CapsuleGraphic';

gsap.registerPlugin(ScrollTrigger);

const DUST_DOTS = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  const r = 110 + (i % 4) * 58;
  return {
    id: i,
    x: Math.cos(angle) * r,
    y: Math.sin(angle) * r * 0.72,
    size: 3 + (i % 3) * 2.5,
    color: i % 2 === 0 ? '#78966B' : '#B99A54',
  };
});

export default function CapsuleFormation() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: '+=100%',
            scrub: 0.15,
            pin: true,
            anticipatePin: 1,
          },
        });

        gsap.set('.cap-dust', { opacity: 0.85, scale: 1 });
        gsap.set('.cap-hero', { scale: 0.35, opacity: 0, rotate: -48 });
        gsap.set('.cap-side-l', { x: 0, y: 0, scale: 0.2, opacity: 0, rotate: -18 });
        gsap.set('.cap-side-r', { x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 22 });
        gsap.set('.cap-far-l', { x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 40 });
        gsap.set('.cap-far-r', { x: 0, y: 0, scale: 0.2, opacity: 0, rotate: -34 });
        gsap.set('.cap-stage', { scale: 0.92 });
        gsap.set('.cap-caption', { opacity: 0, y: 20 });

        // 1. Capsule particles gather into the center
        tl.to('.cap-dust', { x: 0, y: 0, opacity: 0, scale: 0.2, duration: 0.9, stagger: 0.015 }, 0)
          // 2. A hero capsule materializes
          .to('.cap-hero', { scale: 1, opacity: 1, rotate: -12, duration: 0.85, ease: 'power2.out' }, 0.45)
          // 3. Supporting capsules enter the composition
          .to('.cap-side-l', { x: -155, y: 24, scale: 0.95, opacity: 0.96, rotate: -32, duration: 0.85 }, 0.85)
          .to('.cap-side-r', { x: 155, y: -18, scale: 0.92, opacity: 0.96, rotate: 28, duration: 0.85 }, 0.92)
          .to('.cap-far-l', { x: -275, y: -56, scale: 0.72, opacity: 0.78, rotate: 48, duration: 0.85 }, 1.0)
          .to('.cap-far-r', { x: 270, y: 68, scale: 0.68, opacity: 0.78, rotate: -42, duration: 0.85 }, 1.05)
          // 4. Subtle camera push and capsule rotation
          .to('.cap-stage', { scale: 1.12, duration: 1.0, ease: 'power1.inOut' }, 1.35)
          .to('.cap-hero', { rotate: 6, duration: 1.0 }, 1.35)
          .to('.cap-caption', { opacity: 1, y: 0, duration: 0.6 }, 1.25)
          .to({}, { duration: 0.45 });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-center overflow-hidden bg-[#F7F6F0] py-20"
    >
      {/* Clean studio macro light pool */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(255,255,255,0.96) 0%, rgba(247,246,240,0.98) 50%, rgba(185,154,84,0.09) 100%)',
        }}
      />

      {/* Eyebrow & Heading */}
      <div className="relative z-20 text-center px-6 mb-12 md:mb-16">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#78966B] mb-3 font-medium">
          Illustrative Capsule Study
        </p>
        <h2 className="font-display text-[clamp(2.5rem,5vw,4.3rem)] leading-none text-[#123D27]">
          A Closer Look at <span className="italic">Capsule Design.</span>
        </h2>
      </div>

      {/* Macro capsule stage */}
      <div className="cap-stage relative z-10 w-full max-w-[820px] h-[280px] sm:h-[320px] flex items-center justify-center will-change-transform">
        {/* Gathering Herbal Dust */}
        {DUST_DOTS.map((d) => (
          <span
            key={d.id}
            className="cap-dust hidden md:block absolute rounded-full pointer-events-none"
            style={{
              width: d.size,
              height: d.size,
              backgroundColor: d.color,
              transform: `translate(${d.x}px, ${d.y}px)`,
            }}
          />
        ))}

        <div className="cap-far-l absolute -translate-x-56 -translate-y-12 md:translate-x-0 md:translate-y-0 hidden sm:block blur-[0.6px] opacity-80">
          <CapsuleGraphic size="md" fillColor="golden" rotation={42} />
        </div>
        <div className="cap-side-l absolute -translate-x-28 translate-y-4 md:translate-x-0 md:translate-y-0">
          <CapsuleGraphic size="md" fillColor="deep" rotation={-30} />
        </div>
        <div className="cap-hero relative z-20">
          <CapsuleGraphic size="lg" fillColor="olive" rotation={-12} />
        </div>
        <div className="cap-side-r absolute translate-x-28 -translate-y-4 md:translate-x-0 md:translate-y-0">
          <CapsuleGraphic size="md" fillColor="golden" rotation={28} />
        </div>
        <div className="cap-far-r absolute translate-x-56 translate-y-12 md:translate-x-0 md:translate-y-0 hidden sm:block blur-[0.6px] opacity-80">
          <CapsuleGraphic size="md" fillColor="deep" rotation={-42} />
        </div>
      </div>

      {/* Caption */}
      <div className="cap-caption relative z-20 text-center max-w-[520px] px-6 mt-10">
        <p className="text-sm sm:text-base text-[#292D28]/74 leading-relaxed font-light">
          This capsule animation is illustrative. Skin Radiance Collagen is an orange-flavoured powder, not a capsule product.
        </p>
      </div>
    </section>
  );
}
