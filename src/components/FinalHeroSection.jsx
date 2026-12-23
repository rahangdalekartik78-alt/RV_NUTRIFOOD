import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import BottleVisual from './BottleVisual';

export default function FinalHeroSection({ onDiscover }) {
  return (
    <section
      className="relative py-20 sm:py-28 lg:py-32 px-5 sm:px-8 md:px-10 lg:px-14 overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 50%, #FBFAF6 0%, #F7F6F0 68%, #F3F0E7 100%)',
      }}
    >
      <div className="relative z-10 max-w-[1280px] mx-auto flex flex-col items-center text-center">
        {/* Heading — Always cleanly separated above the bottle stage */}
        <motion.div
          initial={{ opacity: 0.2, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.6 }}
          className="relative z-20 max-w-[780px]"
        >
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#78966B] font-medium mb-4">
            Skin Radiance Collagen · 250 g
          </p>
          <h2 className="font-display text-[clamp(2.35rem,5vw,4.5rem)] leading-[1.02] text-[#123D27] font-light">
            A Thoughtful Addition to Your <span className="italic">Daily Routine.</span>
          </h2>
        </motion.div>

        {/* Natural-Height Orbiting Stage (NEVER overlaps heading or button!) */}
        <div className="relative w-full max-w-[820px] flex items-center justify-center my-10 sm:my-14 py-6 sm:py-8">
          {/* Concentric rings framed neatly inside stage */}
          <div
            className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] md:w-[500px] md:h-[500px] lg:w-[560px] lg:h-[560px] rounded-full border border-[#123D27]/10 pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[310px] h-[310px] md:w-[370px] md:h-[370px] lg:w-[410px] lg:h-[410px] rounded-full border border-[#B99A54]/24 pointer-events-none"
            aria-hidden="true"
          />

          {/* Top-left: Marine Collagen */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex flex-col items-center absolute left-4 md:left-10 lg:left-14 top-8 md:top-10"
          >
            <div className="w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-full bg-[#F7F6F0] border border-[#123D27]/12 shadow-[0_16px_38px_rgba(18,61,39,0.12)] ring-4 ring-[#F7F6F0] flex items-center justify-center px-2">
              <span className="text-[9px] md:text-[10px] uppercase tracking-[0.1em] leading-snug text-[#123D27]">Marine Collagen</span>
            </div>
          </motion.div>

          {/* Top-right: Vitamin C */}
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            className="hidden sm:flex flex-col items-center absolute right-4 md:right-10 lg:right-14 top-8 md:top-10"
          >
            <div className="w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-full bg-[#F7F6F0] border border-[#123D27]/12 shadow-[0_16px_38px_rgba(18,61,39,0.12)] ring-4 ring-[#F7F6F0] flex items-center justify-center px-2">
              <span className="text-[9px] md:text-[10px] uppercase tracking-[0.1em] leading-snug text-[#123D27]">Vitamin C</span>
            </div>
          </motion.div>

          {/* Bottom-left: Hyaluronic Acid */}
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 7.4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
            className="hidden sm:flex flex-col items-center absolute left-8 md:left-16 lg:left-24 bottom-6 md:bottom-8"
          >
            <div className="w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-full bg-[#F7F6F0] border border-[#123D27]/12 shadow-[0_16px_38px_rgba(18,61,39,0.12)] ring-4 ring-[#F7F6F0] flex items-center justify-center px-2">
              <span className="text-[9px] md:text-[10px] uppercase tracking-[0.1em] leading-snug text-[#123D27]">Hyaluronic Acid</span>
            </div>
          </motion.div>

          {/* Bottom-right: Biotin */}
          <motion.div
            animate={{ y: [0, -9, 0] }}
            transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
            className="hidden sm:flex flex-col items-center absolute right-8 md:right-16 lg:right-24 bottom-6 md:bottom-8"
          >
            <div className="w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-full bg-[#F7F6F0] border border-[#123D27]/12 shadow-[0_16px_38px_rgba(18,61,39,0.12)] ring-4 ring-[#F7F6F0] flex items-center justify-center px-2">
              <span className="text-[9px] md:text-[10px] uppercase tracking-[0.1em] leading-snug text-[#123D27]">Biotin</span>
            </div>
          </motion.div>

          {/* Centered Hero Bottle — Natural Flow Height */}
          <motion.div
            initial={{ opacity: 0.25, scale: 0.95, y: 18 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center"
          >
            <div className="animate-soft-float">
              <BottleVisual
                size="lg"
                className="!w-[185px] sm:!w-[215px] md:!w-[235px] lg:!w-[260px]"
              />
            </div>
            <div className="bottle-ground-shadow w-[68%] h-6 -mt-2 rounded-full" />
          </motion.div>
        </div>

        {/* Mobile Key Ingredient Pills */}
        <div className="sm:hidden flex flex-wrap justify-center gap-2 mb-8">
          {['Marine Collagen', 'Vitamin C', 'Hyaluronic Acid', 'Biotin'].map((ingredient) => (
            <span
              key={ingredient}
              className="px-3.5 py-1.5 rounded-full bg-[#F7F6F0]/90 border border-[#123D27]/12 text-[10px] uppercase tracking-[0.14em] text-[#123D27]"
            >
              {ingredient}
            </span>
          ))}
        </div>

        {/* CTA Button — Always clearly visible below bottle */}
        <button
          type="button"
          onClick={onDiscover}
          className="relative z-20 group inline-flex items-center gap-3 px-8 sm:px-9 py-4 rounded-full bg-[#123D27] text-[#F7F6F0] text-[12px] uppercase tracking-[0.14em] font-medium hover:bg-[#0B2F1D] transition-all duration-300 shadow-[0_16px_38px_rgba(18,61,39,0.24)] cursor-pointer"
        >
          Explore Skin Radiance Collagen
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>
    </section>
  );
}
