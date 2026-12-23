import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import BottleVisual from './BottleVisual';
import heroLeaves from '../assets/hero-leaves.jpg';

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection({ onDiscover, onExploreIngredients }) {
  const sectionRef = useRef(null);
  const leavesRef = useRef(null);
  const copyRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });

      entrance.from(leavesRef.current, {
        opacity: 0,
        scale: 1.12,
        duration: 1.6,
      });
      entrance.from(
        '.hero-stagger',
        {
          y: 0,
          opacity: 0,
          duration: 1.05,
          stagger: 0.12,
          clearProps: 'transform',
        },
        0.18
      );

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.15,
        },
      });

      tl.to(
        leavesRef.current,
        {
          scale: 1.08,
          y: 48,
          ease: 'none',
        },
        0
      )
        .to(
          copyRef.current,
          {
            y: -55,
            opacity: 0.25,
            ease: 'none',
          },
          0
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-center overflow-hidden bg-[#F7F6F0] pt-28 sm:pt-32 lg:pt-36 pb-16 lg:pb-20"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 68% 46%, rgba(185, 154, 84, 0.12) 0%, rgba(243, 240, 231, 0.55) 38%, rgba(247, 246, 240, 1) 74%)',
        }}
      />

      <div ref={leavesRef} className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          src={heroLeaves}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover mix-blend-multiply opacity-75 scale-105"
        />
      </div>

      <div
        className="hidden lg:block absolute right-[10%] top-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-[#123D27]/10 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="hidden lg:block absolute right-[14%] top-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full border border-[#B99A54]/20 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1280px] w-full mx-auto px-5 sm:px-8 md:px-10 lg:px-14 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
        <div
          ref={copyRef}
          className="lg:col-span-6 xl:col-span-7 text-center lg:text-left order-2 lg:order-1"
        >
          <div className="hero-stagger inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#F3F0E7]/90 border border-[#B99A54]/25 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#78966B]" />
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#123D27] font-medium">
              Skin Radiance Collagen · 250 g
            </span>
          </div>

          <h1 className="hero-stagger font-sans text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[1.02] tracking-[-0.045em] text-[#123D27] font-semibold">
            Nature&apos;s Goodness.
            <br />
            <span className="text-[#78966B]">
              Perfectly Encapsulated.
            </span>
          </h1>

          <p className="hero-stagger mt-6 sm:mt-7 text-base sm:text-lg text-[#292D28]/78 max-w-[490px] mx-auto lg:mx-0 leading-relaxed font-light">
            Orange-flavoured marine collagen peptides with Vitamin C, Hyaluronic Acid, and Biotin.
          </p>

          <div className="hero-stagger mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <button
              type="button"
              onClick={onDiscover}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-[#123D27] text-[#F7F6F0] text-[12px] uppercase tracking-[0.12em] font-medium hover:bg-[#0B2F1D] transition-all duration-300 shadow-[0_14px_34px_rgba(18,61,39,0.22)] hover:shadow-[0_18px_42px_rgba(18,61,39,0.3)] cursor-pointer"
            >
              Discover RV Nutrifood
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onExploreIngredients}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full border border-[#123D27]/28 text-[#123D27] text-[12px] uppercase tracking-[0.12em] font-medium hover:bg-[#123D27]/6 transition-all duration-300 cursor-pointer"
            >
              Explore Our Ingredients
            </button>
          </div>

          <div className="hero-stagger mt-11 pt-7 border-t border-[#123D27]/12 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.16em] text-[#292D28]/65">
            {['Marine Collagen', 'Vitamin C', 'Hyaluronic Acid', 'Biotin'].map((ingredient, i) => (
              <span key={ingredient} className="inline-flex items-center gap-2">
                <span className="font-mono-tech text-[#78966B] text-[10px]">
                  0{i + 1}
                </span>
                <span>{ingredient}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 xl:col-span-5 flex flex-col items-center justify-center order-1 lg:order-2 relative py-4 lg:py-0">
          <div className="relative flex flex-col items-center">
            <motion.div
              initial={reduceMotion ? false : { scale: 0.05, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: reduceMotion ? 0 : 5,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <motion.div
                initial={false}
                animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
                transition={{
                  duration: 5,
                  delay: 5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <BottleVisual size="lg" className="!w-[195px] sm:!w-[235px] lg:!w-[275px]" />
              </motion.div>
            </motion.div>

            <div className="bottle-ground-shadow w-[68%] h-7 -mt-3 rounded-full" />
            <p className="hero-stagger mt-3 max-w-[275px] text-center text-[9px] uppercase tracking-[0.14em] text-[#B99A54]">
              Nature&apos;s Goodness. Perfectly Encapsulated.
            </p>
          </div>
        </div>
      </div>

      <a
        href="#ingredients"
        className="hidden sm:flex items-center gap-2.5 absolute bottom-7 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.2em] text-[#123D27]/65 hover:text-[#123D27] transition-colors"
      >
        <span>Scroll to begin the film</span>
        <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
      </a>
    </section>
  );
}
