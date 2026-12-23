import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import tulsiImg from '../assets/tulsi.jpg';
import gingerImg from '../assets/ginger.jpg';
import neemImg from '../assets/neem.jpg';
import AshwagandhaArt from './AshwagandhaArt';

gsap.registerPlugin(ScrollTrigger);

const HERB_PARTICLES = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = 165 + (i % 3) * 44;
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    size: 4 + (i % 4) * 2.5,
    color: i % 3 === 0 ? '#78966B' : i % 3 === 1 ? '#B99A54' : '#123D27',
  };
});

export default function BotanicalFusion() {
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
            end: '+=120%',
            scrub: 0.15,
            pin: true,
            anticipatePin: 1,
          },
        });

        // Initial scattered outer corners
        gsap.set('.fusion-tulsi', { x: -340, y: -220, rotate: -22, scale: 0.88, opacity: 0.25 });
        gsap.set('.fusion-ginger', { x: 340, y: -210, rotate: 24, scale: 0.88, opacity: 0.25 });
        gsap.set('.fusion-neem', { x: -330, y: 220, rotate: 18, scale: 0.88, opacity: 0.25 });
        gsap.set('.fusion-ashwagandha', { x: 330, y: 210, rotate: -18, scale: 0.88, opacity: 0.25 });
        gsap.set('.fusion-ring', { scale: 0.65, opacity: 0, rotate: -40 });
        gsap.set('.fusion-core', { scale: 0.2, opacity: 0 });
        gsap.set('.fusion-particle', { opacity: 0, scale: 0 });
        gsap.set('.fusion-title', { opacity: 0, y: 26 });

        // Stage 1: Tulsi & Ginger enter sequentially
        tl.to('.fusion-tulsi', { x: -165, y: -115, rotate: -8, scale: 1, opacity: 1, duration: 0.8 }, 0)
          .to('.fusion-ginger', { x: 165, y: -115, rotate: 8, scale: 1, opacity: 1, duration: 0.8 }, 0.3)
          // Stage 2: Neem & Ashwagandha join
          .to('.fusion-neem', { x: -165, y: 115, rotate: 6, scale: 1, opacity: 1, duration: 0.8 }, 0.6)
          .to('.fusion-ashwagandha', { x: 165, y: 115, rotate: -6, scale: 1, opacity: 1, duration: 0.8 }, 0.9)
          // Stage 3: Ring forms & all four glide into circular composition (counter-rotate labels so they stay upright!)
          .to('.fusion-ring', { scale: 1, opacity: 1, rotate: 0, duration: 1.0 }, 1.2)
          .to('.fusion-orbit', { rotate: 180, duration: 1.8, ease: 'power1.inOut' }, 1.4)
          .to('.fusion-tulsi', { x: -92, y: -92, scale: 0.72, rotate: -180, duration: 1.8, ease: 'power1.inOut' }, 1.4)
          .to('.fusion-ginger', { x: 92, y: -92, scale: 0.72, rotate: -180, duration: 1.8, ease: 'power1.inOut' }, 1.4)
          .to('.fusion-neem', { x: -92, y: 92, scale: 0.72, rotate: -180, duration: 1.8, ease: 'power1.inOut' }, 1.4)
          .to('.fusion-ashwagandha', { x: 92, y: 92, scale: 0.72, rotate: -180, duration: 1.8, ease: 'power1.inOut' }, 1.4)
          // Stage 4: Particles converge & herbal mixture core blooms!
          .to('.fusion-particle', { opacity: 0.85, scale: 1, duration: 0.5 }, 1.9)
          .to('.fusion-particle', { x: 0, y: 0, opacity: 0, scale: 0.3, duration: 0.8 }, 2.35)
          .to('.fusion-core', { scale: 1, opacity: 1, duration: 0.9, ease: 'power2.out' }, 2.15)
          .to('.fusion-title', { opacity: 1, y: 0, duration: 0.7 }, 2.25)
          // Hold frame
          .to({}, { duration: 0.55 });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-center overflow-hidden bg-[#F7F6F0] py-20"
    >
      {/* Subtle layered cream radial light */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, rgba(216,203,182,0.34) 0%, rgba(239,244,242,0.4) 42%, rgba(247,245,239,1) 76%)',
        }}
      />

      {/* Heading */}
      <div className="fusion-title relative z-20 text-center px-6 mb-10 md:mb-0 md:absolute md:top-20">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#78966B] mb-3 font-medium">
          Botanical Profiles
        </p>
        <h2 className="font-display text-[clamp(2.6rem,5vw,4.4rem)] leading-none text-[#123D27]">
          Four Plants, <span className="italic">In Focus.</span>
        </h2>
      </div>

      {/* Center Circular Composition Stage */}
      <div className="relative w-[320px] h-[320px] sm:w-[440px] sm:h-[440px] md:w-[540px] md:h-[540px] flex items-center justify-center md:mt-16">
        {/* Sacred Botanical Concentric Rings */}
        <div className="fusion-ring absolute inset-6 rounded-full border border-[#123D27]/15 pointer-events-none" />
        <div className="fusion-ring absolute inset-16 rounded-full border border-dashed border-[#B99A54]/38 pointer-events-none" />

        {/* Rotating Botanical Orbit Layer */}
        <div className="fusion-orbit absolute inset-0 flex items-center justify-center">
          {/* 1. Tulsi */}
          <div className="fusion-tulsi absolute w-[112px] h-[112px] sm:w-[144px] sm:h-[144px] md:w-[158px] md:h-[158px] rounded-full overflow-hidden shadow-[0_22px_50px_rgba(18,61,39,0.2)] ring-4 ring-[#F7F6F0] -translate-x-20 -translate-y-20 md:translate-x-0 md:translate-y-0">
            <img src={tulsiImg} alt="Tulsi" className="w-full h-full object-cover" />
            <span className="absolute bottom-2 inset-x-0 text-center text-[9px] uppercase tracking-[0.16em] text-[#123D27] font-semibold bg-[#F7F6F0]/80 py-0.5">
              Tulsi
            </span>
          </div>

          {/* 2. Ginger */}
          <div className="fusion-ginger absolute w-[112px] h-[112px] sm:w-[144px] sm:h-[144px] md:w-[158px] md:h-[158px] rounded-full overflow-hidden shadow-[0_22px_50px_rgba(18,61,39,0.2)] ring-4 ring-[#F7F6F0] translate-x-20 -translate-y-20 md:translate-x-0 md:translate-y-0">
            <img src={gingerImg} alt="Ginger" className="w-full h-full object-cover" />
            <span className="absolute bottom-2 inset-x-0 text-center text-[9px] uppercase tracking-[0.16em] text-[#6B4E23] font-semibold bg-[#F7F6F0]/80 py-0.5">
              Ginger
            </span>
          </div>

          {/* 3. Neem */}
          <div className="fusion-neem absolute w-[112px] h-[112px] sm:w-[144px] sm:h-[144px] md:w-[158px] md:h-[158px] rounded-full overflow-hidden shadow-[0_22px_50px_rgba(18,61,39,0.2)] ring-4 ring-[#F7F6F0] -translate-x-20 translate-y-20 md:translate-x-0 md:translate-y-0">
            <img src={neemImg} alt="Neem" className="w-full h-full object-cover" />
            <span className="absolute bottom-2 inset-x-0 text-center text-[9px] uppercase tracking-[0.16em] text-[#123D27] font-semibold bg-[#F7F6F0]/80 py-0.5">
              Neem
            </span>
          </div>

          {/* 4. Ashwagandha */}
          <div className="fusion-ashwagandha absolute w-[112px] h-[112px] sm:w-[144px] sm:h-[144px] md:w-[158px] md:h-[158px] rounded-full overflow-hidden shadow-[0_22px_50px_rgba(18,61,39,0.2)] ring-4 ring-[#F7F6F0] translate-x-20 translate-y-20 md:translate-x-0 md:translate-y-0">
            <AshwagandhaArt />
            <span className="absolute bottom-2 inset-x-0 text-center text-[9px] uppercase tracking-[0.14em] text-[#4A3B2B] font-semibold bg-[#F7F6F0]/80 py-0.5">
              Ashwagandha
            </span>
          </div>
        </div>

        {/* Converging Herbal Particles */}
        {HERB_PARTICLES.map((p) => (
          <span
            key={p.id}
            className="fusion-particle hidden md:block absolute rounded-full pointer-events-none"
            style={{
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              transform: `translate(${p.x}px, ${p.y}px)`,
            }}
          />
        ))}

        {/* Finely Milled Herbal Mixture Core */}
        <div
          className="fusion-core relative z-10 w-[132px] h-[132px] sm:w-[168px] sm:h-[168px] md:w-[192px] md:h-[192px] rounded-full flex flex-col items-center justify-center text-center shadow-[0_26px_70px_rgba(18,61,39,0.34)] ring-4 ring-[#F7F6F0]/90 overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 35% 32%, #8EA362 0%, #56733A 46%, #2A4322 86%, #182916 100%)',
          }}
        >
          {/* Finely ground herbal powder grain texture */}
          <div
            className="absolute inset-0 opacity-45 mix-blend-overlay"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255,244,200,0.9) 0.8px, transparent 0.8px), radial-gradient(rgba(18,30,12,0.85) 0.8px, transparent 0.8px)',
              backgroundSize: '6px 6px',
              backgroundPosition: '0 0, 3px 3px',
            }}
          />
          <p className="relative z-10 font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#DFBC6E]">
            Botanical Study
          </p>
          <p className="relative z-10 font-display text-2xl sm:text-3xl text-[#F7F6F0] leading-none mt-1">
            Four Plants
          </p>
          <p className="relative z-10 text-[9px] uppercase tracking-[0.14em] text-[#DCE6D6]/85 mt-1.5 px-3">
            For Context
          </p>
        </div>
      </div>

      <p className="relative z-10 mt-8 md:mt-2 text-center text-xs uppercase tracking-[0.18em] text-[#292D28]/55 px-6">
        These botanical profiles are for context and are separate from the Skin Radiance Collagen formula.
      </p>
    </section>
  );
}
