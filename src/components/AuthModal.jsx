import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import rvLogoLight from '../assets/rv-logo-light.png';
import tulsiImg from '../assets/tulsi.jpg';

const USERS_KEY = 'rv_nutrifood_demo_users';

async function hashDemoPassword(input) {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(`rv-demo:${input}`);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `demo_${input.length}_${input.split('').reverse().join('').slice(0, 8)}`;
}

function readStoredUsers() {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredUsers(users) {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export default function AuthModal({
  isOpen,
  initialMode = 'login',
  onClose,
  onAuthSuccess,
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setInfo('');
      setShowPassword(false);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setInfo('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const users = readStoredUsers();
      const passwordHash = await hashDemoPassword(password);

      if (mode === 'signup') {
        if (trimmedName.length < 2) {
          setError('Please enter your full name.');
          setSubmitting(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setSubmitting(false);
          return;
        }
        if (users.some((u) => u.email === trimmedEmail)) {
          setError('An account with this email already exists. Try signing in instead.');
          setSubmitting(false);
          return;
        }

        const newUser = {
          id: `rv_${Date.now()}`,
          name: trimmedName,
          email: trimmedEmail,
          passwordHash,
          createdAt: new Date().toISOString(),
        };
        saveStoredUsers([...users, newUser]);

        const sessionUser = { id: newUser.id, name: newUser.name, email: newUser.email };
        onAuthSuccess(sessionUser, 'signup', remember);
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        onClose();
      } else {
        const matched = users.find((u) => u.email === trimmedEmail);
        if (!matched) {
          setError('No account found for this email yet. Switch to Sign Up to create one.');
          setSubmitting(false);
          return;
        }
        if (matched.passwordHash !== passwordHash) {
          setError('Incorrect password. Please try again.');
          setSubmitting(false);
          return;
        }

        const sessionUser = { id: matched.id, name: matched.name, email: matched.email };
        onAuthSuccess(sessionUser, 'login', remember);
        setPassword('');
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] bg-[#0B2F1D]/55 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={mode === 'signup' ? 'Create RV Nutrifood Account' : 'Sign In to RV Nutrifood'}
            className="relative w-full max-w-[900px] rounded-[2rem] bg-[#F7F6F0] shadow-[0_36px_100px_rgba(11,47,29,0.34)] border border-[#123D27]/12 overflow-hidden grid grid-cols-1 md:grid-cols-12 my-auto"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close authentication modal"
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-[#F7F6F0]/80 hover:bg-[#123D27]/10 text-[#292D28] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Editorial Botanical Brand Panel */}
            <div className="hidden md:flex md:col-span-5 relative flex-col justify-between p-9 bg-[#0B2F1D] text-[#F7F6F0] overflow-hidden">
              {/* Soft blended Tulsi backdrop */}
              <img
                src={tulsiImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-22 mix-blend-luminosity scale-105"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(11,47,29,0.88) 0%, rgba(11,47,29,0.62) 48%, rgba(11,47,29,0.95) 100%)',
                }}
              />

              <div className="relative z-10">
                <img
                  src={rvLogoLight}
                  alt="RV Nutrifoods"
                  className="h-12 w-auto object-contain"
                />
              </div>

              <div className="relative z-10 space-y-4">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#DFBC6E] font-medium">
                  Member Access
                </p>
                <h3 className="font-display text-3xl leading-[1.08] font-light text-[#F7F6F0]">
                  A calmer daily ritual, <span className="italic text-[#DCE6D6]">tailored to you.</span>
                </h3>
                <p className="text-xs text-[#DCE6D6]/75 leading-relaxed font-light">
                  Save your RV Nutrifood 01 bag, manage your preferences, and explore our botanical formula seamlessly.
                </p>
              </div>
            </div>

            {/* Right Form Panel */}
            <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
              {/* Mode Switch Tabs */}
              <div className="inline-flex p-1 rounded-full bg-[#F3F0E7] border border-[#B99A54]/20 self-start mb-7">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`px-5 py-2 rounded-full text-[11px] uppercase tracking-[0.14em] font-medium transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[#123D27] text-[#F7F6F0] shadow-[0_6px_16px_rgba(18,61,39,0.2)]'
                      : 'text-[#292D28]/65 hover:text-[#123D27]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className={`px-5 py-2 rounded-full text-[11px] uppercase tracking-[0.14em] font-medium transition-all cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-[#123D27] text-[#F7F6F0] shadow-[0_6px_16px_rgba(18,61,39,0.2)]'
                      : 'text-[#292D28]/65 hover:text-[#123D27]'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <div className="mb-6">
                <h2 className="font-display text-3xl sm:text-4xl text-[#123D27] font-light leading-tight">
                  {mode === 'signup' ? 'Create your account' : 'Welcome back'}
                </h2>
                <p className="text-sm text-[#292D28]/68 mt-1.5 font-light">
                  {mode === 'signup'
                    ? 'Join RV Nutrifood to preview member features.'
                    : 'Sign in with your email and password to continue.'}
                </p>
              </div>

              {/* Validation Error / Info Banners */}
              {error && (
                <div className="mb-4 flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-[#7A2E2E]/8 border border-[#7A2E2E]/20 text-xs text-[#6B2323]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
              {info && (
                <div className="mb-4 flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-[#78966B]/12 border border-[#78966B]/28 text-xs text-[#123D27]">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{info}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-[10px] uppercase tracking-[0.16em] text-[#292D28]/65 font-medium mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aarav Patel"
                      autoComplete="name"
                      className="w-full px-4 py-3 rounded-2xl bg-[#F7F6F0] border border-[#B99A54]/22 text-sm text-[#292D28] placeholder:text-[#292D28]/35 focus:outline-none focus:border-[#B99A54]/65 focus:bg-[#FBFAF6] transition-colors"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-[10px] uppercase tracking-[0.16em] text-[#292D28]/65 font-medium mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full px-4 py-3 rounded-2xl bg-[#F7F6F0] border border-[#B99A54]/22 text-sm text-[#292D28] placeholder:text-[#292D28]/35 focus:outline-none focus:border-[#B99A54]/65 focus:bg-[#FBFAF6] transition-colors"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="auth-password"
                      className="block text-[10px] uppercase tracking-[0.16em] text-[#292D28]/65 font-medium"
                    >
                      Password
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() =>
                          setInfo(
                            'Prototype mode: accounts are saved locally in your browser. Create a new account via Sign Up if you forgot your password.'
                          )
                        }
                        className="text-[11px] text-[#78966B] hover:text-[#123D27] transition-colors cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      className="w-full px-4 py-3 pr-11 rounded-2xl bg-[#F7F6F0] border border-[#B99A54]/22 text-sm text-[#292D28] placeholder:text-[#292D28]/35 focus:outline-none focus:border-[#B99A54]/65 focus:bg-[#FBFAF6] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#292D28]/45 hover:text-[#123D27] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-confirm"
                      className="block text-[10px] uppercase tracking-[0.16em] text-[#292D28]/65 font-medium mb-1.5"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="auth-confirm"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      className="w-full px-4 py-3 rounded-2xl bg-[#F7F6F0] border border-[#B99A54]/22 text-sm text-[#292D28] placeholder:text-[#292D28]/35 focus:outline-none focus:border-[#B99A54]/65 focus:bg-[#FBFAF6] transition-colors"
                    />
                  </div>
                )}

                <label className="flex items-center gap-2.5 text-xs text-[#292D28]/70 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#123D27] cursor-pointer"
                  />
                  <span>Keep me signed in on this browser</span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 py-3.5 px-6 rounded-full bg-[#123D27] text-[#F7F6F0] text-[12px] uppercase tracking-[0.14em] font-medium hover:bg-[#0B2F1D] disabled:opacity-60 transition-all duration-300 shadow-[0_12px_28px_rgba(18,61,39,0.2)] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting
                    ? 'Please wait...'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Sign In'}
                  {!submitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-[#292D28]/65">
                {mode === 'signup' ? (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-[#123D27] font-medium underline underline-offset-4 hover:text-[#78966B] cursor-pointer"
                    >
                      Sign In
                    </button>
                  </>
                ) : (
                  <>
                    New to RV Nutrifood?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="text-[#123D27] font-medium underline underline-offset-4 hover:text-[#78966B] cursor-pointer"
                    >
                      Create an account
                    </button>
                  </>
                )}
              </p>

              <p className="mt-4 pt-4 border-t border-[#123D27]/10 text-[10px] text-[#292D28]/48 text-center leading-relaxed">
                Frontend prototype only: demo accounts are stored locally in your browser with no live backend server.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
