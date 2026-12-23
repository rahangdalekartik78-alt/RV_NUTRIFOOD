import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import BottleVisual from './BottleVisual';
import ProductVisual from './ProductVisual';

function getCartProduct(productId) {
  const product = PRODUCTS.find((item) => item.id === productId);
  if (!product) {
    throw new Error(`No product found for cart item "${productId}".`);
  }
  return product;
}

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  unitPrice,
  onUpdateQty,
  onRemove,
  onClear,
  user,
  onOpenAuth,
}) {
  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const parsedPrice = parseFloat(String(unitPrice || '').replace(/[^0-9.]/g, ''));
  const hasNumericPrice = !Number.isNaN(parsedPrice) && parsedPrice > 0;
  const subtotal = hasNumericPrice ? (parsedPrice * totalCount).toFixed(2) : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] bg-[#0B2F1D]/45 backdrop-blur-[3px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Cart"
            className="fixed top-0 right-0 bottom-0 z-[75] w-full max-w-[440px] bg-[#F7F6F0] shadow-[-20px_0_60px_rgba(11,47,29,0.16)] flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#123D27]/12 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#78966B] font-medium">
                  Shopping Cart
                </p>
                <h2 className="font-display text-2xl text-[#123D27] leading-tight">
                  Your Cart ({totalCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="p-2 rounded-full hover:bg-[#123D27]/8 text-[#292D28] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-24 h-28 mb-5 opacity-80">
                    <BottleVisual size="sm" compact />
                  </div>
                  <p className="font-display text-2xl text-[#123D27] mb-2">
                    Your cart is empty
                  </p>
                  <p className="text-sm text-[#292D28]/65 max-w-[260px] mb-6 leading-relaxed">
                    Add a product from the collection to see it here.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2.5 rounded-full border border-[#123D27]/30 text-xs uppercase tracking-[0.12em] text-[#123D27] hover:bg-[#123D27] hover:text-[#F7F6F0] transition-all cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <ul className="space-y-5">
                  {items.map((item) => {
                    const product = getCartProduct(item.id);
                    return (
                      <li
                        key={item.id}
                        className="flex gap-4 pb-5 border-b border-[#123D27]/10"
                      >
                        <div className="w-20 h-24 rounded-xl bg-[#F3F0E7] border border-[#B99A54]/15 flex items-center justify-center shrink-0 p-2">
                          <ProductVisual product={product} size="xs" compact />
                        </div>
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-display text-xl text-[#123D27] leading-snug">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onRemove(item.id)}
                                aria-label={`Remove ${item.name}`}
                                className="p-1 text-[#292D28]/45 hover:text-[#123D27] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-xs text-[#292D28]/60 mt-0.5">
                              {item.subtitle || 'Collagen Powder Supplement'}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="inline-flex items-center gap-3 rounded-full border border-[#B99A54]/25 bg-[#F3F0E7] px-2.5 py-1">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="p-0.5 text-[#123D27] hover:opacity-70 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-medium w-4 text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="p-0.5 text-[#123D27] hover:opacity-70 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="text-xs font-mono-tech text-[#292D28]/75">
                              {hasNumericPrice
                                ? `₹${(parsedPrice * item.quantity).toFixed(2)}`
                                : unitPrice || 'Price to be announced'}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 bg-[#F3F0E7] border-t border-[#B99A54]/20 space-y-4">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-[#292D28]/70 uppercase tracking-[0.1em] text-[11px]">
                    Estimated Subtotal
                  </span>
                  <span className="font-mono-tech text-[#123D27] font-medium">
                    {subtotal ? `₹${subtotal}` : 'Price to be announced'}
                  </span>
                </div>
                <p className="text-[11px] text-[#292D28]/55 leading-relaxed">
                  Demo checkout only. Prices are placeholders and no payment is processed.
                </p>
                {!user && (
                  <p className="text-[11px] text-[#123D27]/80">
                    Have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAuth('login');
                      }}
                      className="underline underline-offset-2 font-medium hover:text-[#78966B] cursor-pointer"
                    >
                      Sign in
                    </button>{' '}
                    or{' '}
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAuth('signup');
                      }}
                      className="underline underline-offset-2 font-medium hover:text-[#78966B] cursor-pointer"
                    >
                      Create account
                    </button>
                  </p>
                )}
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClear();
                      onClose();
                    }}
                    className="w-full py-3.5 rounded-full bg-[#123D27] text-[#F7F6F0] text-xs uppercase tracking-[0.12em] font-medium hover:bg-[#0B2F1D] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Complete Demo Checkout
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
