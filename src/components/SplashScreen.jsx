import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import logo from '../assets/rv-logo.png';

const LOGO_ASPECT_RATIO = 498 / 384;
const INTRO_DURATION = 3900;

export default function SplashScreen({ onDone }) {
  const reduce = useReducedMotion();
  const [logoVisible, setLogoVisible] = useState(false);
  const [logoTraveling, setLogoTraveling] = useState(false);

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const layoutWidth = document.documentElement.clientWidth;
  const containerWidth = Math.min(viewportWidth * 0.78, 360);
  const containerHeight = Math.min(viewportHeight * 0.58, 280);
  const startWidth = Math.min(containerWidth, containerHeight * LOGO_ASPECT_RATIO);
  const startHeight = startWidth / LOGO_ASPECT_RATIO;
  const startX = (layoutWidth - startWidth) / 2;
  const startY =
    (viewportHeight - containerHeight - 17) / 2 +
    (containerHeight - startHeight) / 2;
  const horizontalPadding =
    viewportWidth >= 1280
      ? (layoutWidth - 1280) / 2 + 40
      : viewportWidth >= 1024
        ? 40
        : viewportWidth >= 768
          ? 40
          : viewportWidth >= 640
            ? 32
            : 20;
  const targetHeight = viewportWidth >= 768 ? 56 : viewportWidth >= 640 ? 48 : 40;
  const targetWidth = targetHeight * LOGO_ASPECT_RATIO;
  const targetY = viewportWidth >= 768 ? 20 : 16;

  useEffect(() => {
    if (reduce) {
      setLogoVisible(true);
      const timer = setTimeout(onDone, 700);
      return () => clearTimeout(timer);
    }

    const revealTimer = setTimeout(() => setLogoVisible(true), 1650);
    const travelTimer = setTimeout(() => setLogoTraveling(true), 2550);
    const doneTimer = setTimeout(onDone, INTRO_DURATION);

    return () => {
      clearTimeout(revealTimer);
      clearTimeout(travelTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone, reduce]);

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label="Skip the opening animation"
      onClick={onDone}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onDone();
        }
      }}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#F7F6F0] cursor-pointer focus:outline-none"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="relative flex h-[min(58svh,280px)] w-[min(78vw,360px)] items-center justify-center">
        {!reduce && (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <motion.span
              className="absolute left-1/2 -ml-10 font-display text-[132px] font-semibold leading-none text-[#123D27]"
              initial={{ opacity: 0, x: -76, rotate: -12, scale: 0.82 }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: [-76, -76, -22, -22],
                rotate: [-12, 0, 0, 0],
                scale: [0.82, 1, 1, 0.94],
              }}
              transition={{
                duration: 2.2,
                times: [0, 0.2, 0.72, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              R
            </motion.span>
            <motion.span
              className="absolute left-1/2 -ml-10 font-display text-[132px] font-semibold italic leading-none text-[#B99A54]"
              initial={{ opacity: 0, x: 76, rotate: 12, scale: 0.82 }}
              animate={{
                opacity: [0, 1, 1, 0],
                x: [76, 76, 22, 22],
                rotate: [12, 0, 0, 0],
                scale: [0.82, 1, 1, 0.94],
              }}
              transition={{
                duration: 2.2,
                times: [0, 0.2, 0.72, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              V
            </motion.span>
          </div>
        )}

        <motion.img
          src={logo}
          alt="RV Nutrifoods"
          className="fixed left-0 top-0 z-[201] h-auto max-w-none object-contain"
          style={{ width: startWidth }}
          initial={{
            x: startX,
            y: startY,
            opacity: reduce ? 1 : 0,
            scale: reduce ? 1 : 0.88,
            filter: reduce ? 'blur(0px)' : 'blur(8px)',
          }}
          animate={{
            x: logoTraveling ? horizontalPadding : startX,
            y: logoTraveling ? targetY : startY,
            width: logoTraveling ? targetWidth : startWidth,
            opacity: logoVisible ? 1 : 0,
            scale: logoVisible ? 1 : 0.88,
            filter: logoVisible ? 'blur(0px)' : 'blur(8px)',
          }}
          transition={
            logoTraveling
              ? {
                  x: { duration: 1.2, ease: [0.65, 0, 0.35, 1] },
                  y: { duration: 1.2, ease: [0.65, 0, 0.35, 1] },
                  width: { duration: 1.2, ease: [0.65, 0, 0.35, 1] },
                  opacity: { duration: 0.3 },
                  scale: { duration: 0.3 },
                  filter: { duration: 0.3 },
                }
              : {
                  duration: reduce ? 0 : 0.8,
                  ease: [0.22, 1, 0.36, 1],
                }
          }
        />
      </div>

      <motion.span
        aria-hidden="true"
        className="mt-4 h-px w-40 origin-center bg-[#B99A54]"
        initial={reduce ? { scaleX: 1 } : { scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{
          duration: reduce ? 0 : 0.7,
          delay: reduce ? 0 : 2.05,
          ease: 'easeInOut',
        }}
      />
    </motion.div>
  );
}
