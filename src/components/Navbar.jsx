import React, { useState, useEffect, useRef } from 'react';
import { Search, ShoppingBag, Menu, X, User, LogOut, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import rvLogo from '../assets/rv-logo.png';

const NAV_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'Botanical Profiles', href: '#ingredients' },
  { label: 'Shop', href: '/shop' },
  { label: 'Our Story', href: '#story' },
];

export default function Navbar({
  isProductPage = false,
  isShopPage = false,
  onNavigateHome,
  onNavigateShop,
  cartCount,
  onOpenCart,
  onOpenSearch,
  onShopNow,
  user,
  onOpenAuth,
  onLogout,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : 'U';
  const userFirstName = user?.name ? user.name.trim().split(' ')[0] : 'Account';
  const solidHeader = isProductPage || scrolled;

  const handleHomeLink = (event, href) => {
    setMobileOpen(false);
    if (href === '/shop') {
      event.preventDefault();
      if (isShopPage) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        onNavigateShop();
      }
      return;
    }
    if (isProductPage && onNavigateHome) {
      event.preventDefault();
      onNavigateHome(href);
    }
  };

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-50 border-b transition-all duration-500 ${
          solidHeader
            ? 'bg-[#F7F6F0]/95 backdrop-blur-md border-[#123D27]/18 py-3 md:py-4 shadow-[0_6px_28px_rgba(18,61,39,0.06)]'
            : 'border-transparent bg-transparent py-4 shadow-none md:py-5'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 md:px-10 lg:px-10 flex items-center justify-between gap-4 lg:gap-6">
          {/* Left: Authentic RV NUTRIFOODS Logo */}
          <a
            href={isProductPage ? '/#hero' : '#hero'}
            onClick={(event) => handleHomeLink(event, '#hero')}
            className="flex items-center shrink-0 group focus:outline-none"
            aria-label="RV Nutrifoods Home"
          >
            <img
              src={rvLogo}
              alt="RV Nutrifoods"
              className={`w-auto object-contain transition-all duration-500 ${
                scrolled ? 'h-9 sm:h-10 md:h-12' : 'h-10 sm:h-12 md:h-14'
              } group-hover:scale-[1.03]`}
            />
          </a>

          {/* Center: Minimal Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 lg:gap-11" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href === '/shop' ? link.href : isProductPage ? `/${link.href}` : link.href}
                onClick={(event) => handleHomeLink(event, link.href)}
                className="relative text-[13px] tracking-[0.06em] uppercase text-[#292D28]/85 hover:text-[#123D27] transition-colors font-medium py-1 group"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#123D27] transition-all duration-300 ease-out group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search products and ingredients"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#123D27]/15 bg-white/55 px-3 text-[#292D28]/80 shadow-sm transition-all hover:border-[#123D27]/30 hover:bg-white/90 hover:text-[#123D27] hover:shadow-md cursor-pointer"
            >
              <Search className="w-[17px] h-[17px] shrink-0" strokeWidth={1.8} />
              <span className="hidden sm:inline text-[12px]">Search</span>
            </button>

            {/* Sign In / Account Dropdown */}
            {user ? (
              <div className="relative hidden sm:block" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#F3F0E7] border border-[#B99A54]/25 text-[#123D27] text-xs font-medium hover:bg-[#EEE8DA] transition-colors cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-full bg-[#123D27] text-[#F7F6F0] text-[11px] font-semibold flex items-center justify-center">
                    {userInitial}
                  </span>
                  <span className="max-w-[90px] truncate">{userFirstName}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </button>

                <AnimatePresence>
                  {accountMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 mt-2.5 w-60 rounded-2xl bg-[#F7F6F0] border border-[#123D27]/12 shadow-[0_20px_50px_rgba(11,47,29,0.16)] p-2 z-50"
                    >
                      <div className="px-3 py-2.5 border-b border-[#123D27]/10">
                        <p className="text-sm font-medium text-[#123D27] truncate">{user.name}</p>
                        <p className="text-[11px] text-[#292D28]/60 truncate">{user.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onOpenCart();
                        }}
                        className="w-full flex items-center justify-between px-3 py-2.5 mt-1 rounded-xl text-xs text-[#292D28]/85 hover:bg-[#F3F0E7] transition-colors cursor-pointer"
                      >
                        <span>Your Cart</span>
                        <span className="font-mono-tech text-[11px] text-[#78966B]">{cartCount}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs text-[#6B2323] hover:bg-[#7A2E2E]/8 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                aria-label="Sign in"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[12px] tracking-[0.06em] uppercase font-medium text-[#292D28]/85 hover:text-[#123D27] hover:bg-[#123D27]/6 transition-colors cursor-pointer"
              >
                <User className="w-[16px] h-[16px]" strokeWidth={1.6} />
                <span className="hidden lg:inline">Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open cart (${cartCount} items)`}
              className="relative p-2 rounded-full text-[#292D28]/85 hover:text-[#123D27] hover:bg-[#123D27]/6 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#123D27] text-[#F7F6F0] text-[10px] font-semibold flex items-center justify-center leading-none"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>

            <button
              type="button"
              onClick={onShopNow}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#123D27] text-[#F7F6F0] text-[12px] tracking-[0.08em] uppercase font-medium hover:bg-[#0B2F1D] transition-all duration-300 shadow-[0_6px_20px_rgba(18,61,39,0.18)] hover:shadow-[0_8px_26px_rgba(18,61,39,0.28)] cursor-pointer"
            >
              Shop Products
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden p-2 rounded-full text-[#292D28] hover:bg-[#123D27]/6 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-[69px] z-40 md:hidden bg-[#F7F6F0]/98 backdrop-blur-xl border-b border-[#123D27]/14 px-5 sm:px-8 py-7 shadow-xl"
          >
            <nav className="flex flex-col gap-5">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href === '/shop' ? link.href : isProductPage ? `/${link.href}` : link.href}
                  onClick={(event) => handleHomeLink(event, link.href)}
                  className="font-display text-3xl text-[#123D27] font-normal tracking-tight border-b border-[#123D27]/8 pb-3"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onShopNow();
                }}
                className="mt-2 w-full py-3.5 rounded-full bg-[#123D27] text-[#F7F6F0] text-xs uppercase tracking-[0.12em] font-medium cursor-pointer"
              >
                Shop Collection
              </button>

              {user ? (
                <div className="pt-3 border-t border-[#123D27]/10 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#123D27]">{user.name}</p>
                    <p className="text-[11px] text-[#292D28]/60">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#7A2E2E]/25 text-xs text-[#6B2323] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAuth('login');
                    }}
                    className="py-3 rounded-full border border-[#123D27]/28 text-[#123D27] text-xs uppercase tracking-[0.12em] font-medium cursor-pointer"
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAuth('signup');
                    }}
                    className="py-3 rounded-full bg-[#F3F0E7] border border-[#B99A54]/25 text-[#123D27] text-xs uppercase tracking-[0.12em] font-medium cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
