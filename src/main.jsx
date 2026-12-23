import { StrictMode, useCallback, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import App from './App.jsx';
import SplashScreen from './components/SplashScreen.jsx';
import './index.css';

function Root() {
  const [intro, setIntro] = useState(true);
  const reduce = useReducedMotion();
  const finish = useCallback(() => setIntro(false), []);

  return (
    <>
      <AnimatePresence>{intro && <SplashScreen onDone={finish} />}</AnimatePresence>
      {!intro && (
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <App />
        </motion.div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
