import React, { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import IngredientsStory from './components/IngredientsStory';
import BotanicalFusion from './components/BotanicalFusion';
import CapsuleFormation from './components/CapsuleFormation';
import BottleFilling from './components/BottleFilling';
import CollectionSection from './components/CollectionSection';
import ProductDetailSection from './components/ProductDetailSection';
import BrandStorySection from './components/BrandStorySection';
import FinalHeroSection from './components/FinalHeroSection';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import SearchOverlay from './components/SearchOverlay';
import AuthModal from './components/AuthModal';

const SESSION_KEY = 'rv_nutrifood_demo_session';

function loadInitialSession() {
  try {
    const raw =
      window.localStorage.getItem(SESSION_KEY) ||
      window.sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [user, setUser] = useState(loadInitialSession);
  const [unitPrice, setUnitPrice] = useState('₹ —');
  const [toast, setToast] = useState(null);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2400);
  }, []);

  const handleAddToCart = useCallback(
    (product, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing) {
          return prev.map((i) =>
            i.id === product.id ? { ...i, quantity: i.quantity + qty } : i
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            name: product.name,
            subtitle: product.subtitle,
            quantity: qty,
          },
        ];
      });
      showToast(`Added ${qty} × ${product.name} to your bag`);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((id, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== id));
    } else {
      setCart((prev) =>
        prev.map((i) => (i.id === id ? { ...i, quantity: nextQty } : i))
      );
    }
  }, []);

  const handleRemove = useCallback((id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const handleClear = useCallback(() => {
    setCart([]);
    showToast('Preview checkout complete. Thank you for exploring RV Nutrifood.');
  }, [showToast]);

  const openAuth = useCallback((mode = 'login') => {
    setAuthMode(mode);
    setAuthOpen(true);
  }, []);

  const handleAuthSuccess = useCallback(
    (sessionUser, action, remember) => {
      setUser(sessionUser);
      try {
        window.localStorage.removeItem(SESSION_KEY);
        window.sessionStorage.removeItem(SESSION_KEY);
        const target = remember ? window.localStorage : window.sessionStorage;
        target.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      } catch {
        // Ignore storage errors
      }
      const firstName = sessionUser.name.split(' ')[0];
      showToast(
        action === 'signup'
          ? `Account created — welcome, ${firstName}!`
          : `Welcome back, ${firstName}!`
      );
    },
    [showToast]
  );

  const handleLogout = useCallback(() => {
    setUser(null);
    try {
      window.localStorage.removeItem(SESSION_KEY);
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    showToast('Signed out safely');
  }, [showToast]);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="grain-overlay min-h-screen bg-[#F7F6F0] text-[#292D28]">
      {/* Section 1: Minimal Sticky Navigation */}
      <Navbar
        cartCount={totalItems}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onShopNow={() => scrollTo('product-detail')}
        user={user}
        onOpenAuth={openAuth}
        onLogout={handleLogout}
      />

      <main>
        {/* Section 2: Cinematic Hero */}
        <HeroSection
          onDiscover={() => scrollTo('product-detail')}
          onExploreIngredients={() => scrollTo('ingredients')}
        />

        {/* Section 3: Pinned Four-Ingredient Story (Neem -> Tulsi -> Ginger -> Ashwagandha) */}
        <IngredientsStory />

        {/* Section 4: Four Herbs Coming Together (Botanical Fusion) */}
        <BotanicalFusion />

        {/* Section 5: Featured Ingredient Reveal */}
        <CapsuleFormation />

        {/* Section 6: Bottle filling sequence */}
        <BottleFilling />

        {/* Section 7: Product Collection (Form Nutrition reference) */}
        <CollectionSection
          unitPrice={unitPrice}
          onAddToCart={handleAddToCart}
          onViewDetail={() => scrollTo('product-detail')}
        />

        {/* Section 8: Flagship Product Detail (RV Nutrifood 01) */}
        <ProductDetailSection
          unitPrice={unitPrice}
          onChangeUnitPrice={setUnitPrice}
          onAddToCart={handleAddToCart}
        />

        {/* Section 9: Editorial Brand Story */}
        <BrandStorySection />

        {/* Section 10: Final Product Hero */}
        <FinalHeroSection onDiscover={() => scrollTo('product-detail')} />
      </main>

      <Footer />

      {/* Interactive Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        unitPrice={unitPrice}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClear={handleClear}
        user={user}
        onOpenAuth={openAuth}
      />

      {/* Sign Up & Sign In Modal */}
      <AuthModal
        isOpen={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Interactive Search Overlay */}
      <SearchOverlay
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) =>
          scrollTo(p.isDemo ? 'collection' : 'product-detail')
        }
        onSelectIngredient={() => scrollTo('ingredients')}
      />

      {/* Subtle Toast Confirmation */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[95] inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#0B2F1D] text-[#F7F6F0] text-xs tracking-wide shadow-[0_18px_45px_rgba(11,47,29,0.3)]"
          >
            <Check className="w-3.5 h-3.5 text-[#DFBC6E]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
