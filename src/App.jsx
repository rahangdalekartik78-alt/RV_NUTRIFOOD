import React, { useEffect, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { PRODUCTS } from './data/products';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import IngredientsStory from './components/IngredientsStory';
import CapsuleFormation from './components/CapsuleFormation';
import BottleFilling from './components/BottleFilling';
import CollectionSection from './components/CollectionSection';
import ProductDetailPage from './components/ProductDetailPage';
import BrandStorySection from './components/BrandStorySection';
import FinalHeroSection from './components/FinalHeroSection';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import SearchOverlay from './components/SearchOverlay';
import AuthModal from './components/AuthModal';

const SESSION_KEY = 'rv_nutrifood_demo_session';
const PRODUCT_PATH = /^\/products\/([^/]+)\/?$/;
const SHOP_PATH = /^\/shop\/?$/;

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
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [user, setUser] = useState(loadInitialSession);
  const [toast, setToast] = useState(null);

  const productMatch = pathname.match(PRODUCT_PATH);
  const productId = productMatch ? decodeURIComponent(productMatch[1]) : null;
  const activeProduct = PRODUCTS.find((product) => product.id === productId);
  const isProductRoute = Boolean(productMatch);
  const isShopRoute = SHOP_PATH.test(pathname);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
      if (window.location.hash) {
        requestAnimationFrame(() => {
          document
            .querySelector(window.location.hash)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.title = activeProduct
      ? `${activeProduct.name} | RV Nutrifoods`
      : isProductRoute
        ? 'Product Not Found | RV Nutrifoods'
        : isShopRoute
          ? 'Shop Supplements | RV Nutrifoods'
        : 'RV Nutrifoods — Skin Radiance Collagen';
  }, [activeProduct, isProductRoute, isShopRoute]);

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
      showToast(`${qty} × ${product.name} added to your cart`);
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
    showToast('Demo checkout complete. Thank you for exploring RV Nutrifoods.');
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
          ? `Account created. Welcome, ${firstName}.`
          : `Welcome back, ${firstName}.`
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
    showToast('You have signed out.');
  }, [showToast]);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const navigateToProduct = useCallback((productOrId) => {
    const productId =
      typeof productOrId === 'string' ? productOrId : productOrId.id;
    const nextPath = `/products/${encodeURIComponent(productId)}`;
    window.history.pushState({}, '', nextPath);
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToShop = useCallback(() => {
    if (window.location.pathname !== '/shop') {
      window.history.pushState({}, '', '/shop');
    }
    setPathname('/shop');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateHome = useCallback((hash = '') => {
    window.history.pushState({}, '', hash ? `/${hash}` : '/');
    setPathname('/');
    requestAnimationFrame(() => {
      if (hash) {
        document
          .querySelector(hash)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    });
  }, []);

  return (
    <div className="grain-overlay min-h-screen bg-[#F7F6F0] text-[#292D28]">
      <Navbar
        isProductPage={isProductRoute || isShopRoute}
        isShopPage={isShopRoute}
        onNavigateHome={navigateHome}
        onNavigateShop={navigateToShop}
        cartCount={totalItems}
        onOpenCart={() => setCartOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onShopNow={navigateToShop}
        user={user}
        onOpenAuth={openAuth}
        onLogout={handleLogout}
      />

      {activeProduct ? (
        <ProductDetailPage
          product={activeProduct}
          onAddToCart={handleAddToCart}
          onBackToCollection={navigateToShop}
          onSelectProduct={navigateToProduct}
        />
      ) : isProductRoute ? (
        <main className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#78966B]">
            Product Not Found
          </p>
          <h1 className="mt-3 font-display text-4xl text-[#123D27]">
            This product page is unavailable.
          </h1>
          <button
            type="button"
            onClick={navigateToShop}
            className="mt-6 rounded-full bg-[#123D27] px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#F7F6F0]"
          >
            Back to Collection
          </button>
        </main>
      ) : isShopRoute ? (
        <main>
          <CollectionSection
            onAddToCart={handleAddToCart}
            onViewDetail={navigateToProduct}
            headingLevel="h1"
          />
        </main>
      ) : (
        <main>
          <HeroSection
            onDiscover={() => navigateToProduct(PRODUCTS[0])}
            onExploreIngredients={() => scrollTo('ingredients')}
          />

          <IngredientsStory />

          <CollectionSection
            onAddToCart={handleAddToCart}
            onViewDetail={navigateToProduct}
          />

          <CapsuleFormation />
          <BottleFilling />
          <BrandStorySection />
          <FinalHeroSection onDiscover={() => navigateToProduct(PRODUCTS[0])} />
        </main>
      )}

      <Footer
        isProductPage={isProductRoute || isShopRoute}
        onNavigateHome={navigateHome}
        onNavigateShop={navigateToShop}
        onSelectProduct={navigateToProduct}
      />

      {/* Interactive Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        unitPrice=""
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
        onSelectProduct={navigateToProduct}
        onSelectIngredient={() => navigateHome('#ingredients')}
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
