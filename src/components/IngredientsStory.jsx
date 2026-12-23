import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INGREDIENTS } from '../data/products';
import AshwagandhaArt from './AshwagandhaArt';
import tulsiImg from '../assets/tulsi.jpg';
import gingerImg from '../assets/ginger.jpg';
import neemImg from '../assets/neem.jpg';

gsap.registerPlugin(ScrollTrigger);

const IMAGE_MAP = {
  tulsi: tulsiImg,
  ginger: gingerImg,
  neem: neemImg,
};
const STORY_INGREDIENTS = [
  ...INGREDIENTS.filter((ingredient) => ingredient.id === 'neem'),
  ...INGREDIENTS.filter((ingredient) => ingredient.id !== 'neem'),
];
const storyIndex = (index) => String(index + 1).padStart(2, '0');

export default function IngredientsStory() {
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop / Tablet: True pinned scroll-driven botanical film
      mm.add('(min-width: 768px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: '+=160%',
            scrub: 0.15,
            pin: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              const idx = Math.min(3, Math.floor(self.progress * 3.99));
              if (idx === activeIndexRef.current) return;

              activeIndexRef.current = idx;
              containerRef.current
                ?.querySelectorAll('[data-ingredient-step-number]')
                .forEach((step, stepIndex) => {
                  step.setAttribute('data-active', String(stepIndex === idx));
                });
              containerRef.current
                ?.querySelectorAll('[data-ingredient-step-indicator]')
                .forEach((indicator, stepIndex) => {
                  indicator.setAttribute('data-active', String(stepIndex === idx));
                });
              containerRef.current
                ?.querySelectorAll('[data-ingredient-step]')
                .forEach((button, stepIndex) => {
                  if (stepIndex === idx) button.setAttribute('aria-current', 'step');
                  else button.removeAttribute('aria-current');
                });
            },
          },
        });

        triggerRef.current = tl.scrollTrigger;

        // Initial visibility: Ingredient 0 shown, 1..3 hidden below
        gsap.set('.ing-slide-0', {
          opacity: 1,
          y: 0,
          scale: 1,
          clipPath: 'inset(0 0% 0 0 round 2rem)',
        });
        gsap.set('.ing-slide-1, .ing-slide-2, .ing-slide-3', {
          opacity: 0,
          y: 40,
          scale: 1.06,
        });
        gsap.set('.ing-copy-0', { opacity: 1, y: 0 });
        gsap.set('.ing-copy-1, .ing-copy-2, .ing-copy-3', { opacity: 0, y: 28 });

        // Transition 0 -> 1 (Neem -> Tulsi)
        tl.to(containerRef.current, { backgroundColor: STORY_INGREDIENTS[1].bgColor, duration: 1 }, 1.45)
          .to('.ing-slide-0', { opacity: 0, scale: 0.94, y: -32, duration: 0.7 }, 1.45)
          .to('.ing-copy-0', { opacity: 0, y: -24, duration: 0.5 }, 1.45)
          .to('.ing-slide-1', { opacity: 1, scale: 1, y: 0, duration: 0.75 }, 1.7)
          .to('.ing-copy-1', { opacity: 1, y: 0, duration: 0.6 }, 1.75);

        // Transition 1 -> 2 (Tulsi -> Ginger)
        tl.to(containerRef.current, { backgroundColor: STORY_INGREDIENTS[2].bgColor, duration: 1 }, 2.75)
          .to('.ing-slide-1', { opacity: 0, scale: 0.94, y: -32, duration: 0.7 }, 2.75)
          .to('.ing-copy-1', { opacity: 0, y: -24, duration: 0.5 }, 2.75)
          .to('.ing-slide-2', { opacity: 1, scale: 1, y: 0, duration: 0.75 }, 3)
          .to('.ing-copy-2', { opacity: 1, y: 0, duration: 0.6 }, 3.05);

        // Transition 2 -> 3 (Ginger -> Ashwagandha)
        tl.to(containerRef.current, { backgroundColor: STORY_INGREDIENTS[3].bgColor, duration: 1 }, 4.05)
          .to('.ing-slide-2', { opacity: 0, scale: 0.94, y: -32, duration: 0.7 }, 4.05)
          .to('.ing-copy-2', { opacity: 0, y: -24, duration: 0.5 }, 4.05)
          .to('.ing-slide-3', { opacity: 1, scale: 1, y: 0, duration: 0.75 }, 4.3)
          .to('.ing-copy-3', { opacity: 1, y: 0, duration: 0.6 }, 4.35)
          // Brief hold at end before unpinning into Fusion
          .to({}, { duration: 0.65 });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const jumpToIngredient = (idx) => {
    const st = triggerRef.current;
    if (!st) return;
    const progressTargets = [0.02, 0.34, 0.64, 0.92];
    const targetY = st.start + (st.end - st.start) * progressTargets[idx];
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  return (
    <section id="ingredients" className="relative w-full">
      {/* Desktop Pinned Experience */}
      <div
        ref={containerRef}
        className="hidden md:flex relative min-h-[100svh] w-full flex-col justify-center overflow-hidden transition-colors duration-700"
        style={{ backgroundColor: STORY_INGREDIENTS[0].bgColor }}
      >
        {/* Top subtle chapter eyebrow */}
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-[#123D27]/70">
          <span className="w-8 h-[1px] bg-[#123D27]/30" />
          <span>Botanical Profiles · Separate from Skin Radiance Collagen</span>
          <span className="w-8 h-[1px] bg-[#123D27]/30" />
        </div>

        <div className="max-w-[1380px] w-full mx-auto px-5 sm:px-8 md:px-10 lg:px-14 grid grid-cols-12 items-center gap-8 lg:gap-12">
          {/* Left Visual Frame Stack */}
          <div className="col-span-6 lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-[590px] aspect-[4/4.35] rounded-[2rem] overflow-hidden shadow-[0_32px_75px_rgba(18,61,39,0.14)] ring-1 ring-[#123D27]/8">
              {STORY_INGREDIENTS.map((ing, i) => (
                <div
                  key={ing.id}
                  className={`ing-slide-${i} absolute inset-0 w-full h-full will-change-transform`}
                >
                  {ing.id === 'ashwagandha' ? (
                    <AshwagandhaArt />
                  ) : (
                    <img
                      src={IMAGE_MAP[ing.id]}
                      alt={`${ing.name} (${ing.botanicalName}) macro photograph`}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Storytelling Copy Stack */}
          <div className="col-span-6 lg:col-span-5 relative min-h-[340px] flex items-center">
            {STORY_INGREDIENTS.map((ing, i) => (
              <div
                key={ing.id}
                className={`ing-copy-${i} absolute inset-x-0 will-change-transform pointer-events-none`}
              >
                <div className="mb-4 text-[11px] font-medium uppercase tracking-[0.18em] text-[#78966B]">
                  {ing.originTag}
                </div>

                <h2 className="font-display text-[clamp(3.6rem,6.2vw,5.4rem)] leading-[0.95] text-[#123D27] tracking-[-0.02em]">
                  {ing.name}
                </h2>

                <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#292D28]/55">
                  {ing.botanicalName}
                </p>

                <p className="font-display italic text-2xl lg:text-3xl text-[#292D28]/78 mt-3">
                  &ldquo;{ing.headline}&rdquo;
                </p>

                <p className="mt-6 text-base text-[#292D28]/75 leading-relaxed max-w-[430px]">
                  {ing.shortDesc}
                </p>

                <div className="mt-8 pt-6 border-t border-[#123D27]/12 flex items-center gap-3 text-xs text-[#292D28]/60">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ing.accentColor }} />
                  <span>{ing.note}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Rightmost Vertical Interactive Step Rail */}
          <div className="hidden lg:flex col-span-1 flex-col items-center gap-4">
            {STORY_INGREDIENTS.map((ing, i) => (
              <button
                key={ing.id}
                type="button"
                onClick={() => jumpToIngredient(i)}
                data-ingredient-step
                aria-current={i === 0 ? 'step' : undefined}
                aria-label={`Jump to ${ing.name}`}
                className="group flex flex-col items-center gap-1.5 cursor-pointer py-1"
              >
                <span
                  data-ingredient-step-number
                  data-active={i === 0 ? 'true' : 'false'}
                  className="ingredient-step-number font-mono-tech text-[10px] transition-colors"
                >
                  {storyIndex(i)}
                </span>
                <span
                  data-ingredient-step-indicator
                  data-active={i === 0 ? 'true' : 'false'}
                  className="ingredient-step-indicator w-[2px] rounded-full transition-all duration-500"
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Clean Editorial Cards */}
      <div className="md:hidden py-20 px-5 space-y-12 bg-[#F7F6F0]">
        <div className="text-center mb-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#78966B] mb-2">
            Botanical Profiles
          </p>
          <h2 className="font-display text-4xl text-[#123D27]">
            Four Plants, In Focus
          </h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#292D28]/65">
            These educational profiles are separate from the Skin Radiance Collagen formula.
          </p>
        </div>

        {STORY_INGREDIENTS.map((ing, i) => (
          <motion.article
            key={ing.id}
            initial={{ opacity: 0, y: 26, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl overflow-hidden shadow-[0_18px_45px_rgba(18,61,39,0.08)] border border-[#123D27]/8"
            style={{ backgroundColor: ing.bgColor }}
          >
            <div className="aspect-[4/3.6] w-full overflow-hidden">
              {ing.id === 'ashwagandha' ? (
                <AshwagandhaArt />
              ) : (
                <img
                  src={IMAGE_MAP[ing.id]}
                  alt={ing.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="p-6">
              <div className="mb-2 text-[10px] uppercase tracking-[0.16em] text-[#78966B]">
                {ing.botanicalName}
              </div>
              <h3 className="font-display text-4xl text-[#123D27]">{ing.name}</h3>
              <p className="font-display italic text-xl text-[#292D28]/75 mt-1">
                &ldquo;{ing.headline}&rdquo;
              </p>
              <p className="text-sm text-[#292D28]/72 leading-relaxed mt-3">{ing.shortDesc}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
