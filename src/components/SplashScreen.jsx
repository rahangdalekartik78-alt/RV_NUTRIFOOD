import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import logo from '../assets/rv-logo.png';

const INTRO_DURATION = 2200;

export default function SplashScreen({ onDone }) {
  const reduce = useReducedMotion();

  useEffect(() => {
    const timer = setTimeout(onDone, reduce ? 250 : INTRO_DURATION);
    return () => clearTimeout(timer);
  }, [onDone, reduce]);

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label="Skip opening animation"
      onClick={onDone}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onDone();
        }
      }}
      className="fixed inset-0 z-[200] flex cursor-pointer flex-col items-center justify-center bg-[#F7F6F0] focus:outline-none"
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.45 }}
    >
      <motion.img
        src={logo}
        alt="RV Nutrifoods"
        className="h-auto w-[min(64vw,320px)] object-contain"
        initial={reduce ? false : { opacity: 0, scale: 0.82, filter: 'blur(6px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{
          duration: reduce ? 0 : 1.5,
          ease: [0.22, 1, 0.36, 1],
        }}
      />
      <motion.span
        aria-hidden="true"
        className="mt-5 h-px w-32 origin-center bg-[#B99A54]"
        initial={reduce ? false : { scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{
          duration: reduce ? 0 : 0.6,
          delay: reduce ? 0 : 0.9,
          ease: 'easeInOut',
        }}
      />
    </motion.div>
  );
}
