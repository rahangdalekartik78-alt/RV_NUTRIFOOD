import React, { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { INGREDIENTS, PRODUCTS } from '../data/products';

export default function SearchOverlay({ isOpen, onClose, onSelectProduct, onSelectIngredient }) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedProducts = PRODUCTS.filter(
      (p) =>
        !p.shopOnly &&
        (
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.ingredients.some((i) => i.toLowerCase().includes(q))
        )
    );
    const matchedIngredients = INGREDIENTS.filter(
      (ing) =>
        !q ||
        ing.name.toLowerCase().includes(q) ||
        ing.botanicalName.toLowerCase().includes(q) ||
        ing.headline.toLowerCase().includes(q)
    );
    return { matchedProducts, matchedIngredients };
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-[#0B2F1D]/50 backdrop-blur-md flex items-start justify-center pt-24 sm:pt-32 px-5"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#F7F6F0] rounded-3xl shadow-[0_30px_90px_rgba(11,47,29,0.28)] overflow-hidden border border-[#123D27]/12"
          >
            <div className="flex items-center gap-3 px-6 py-5 border-b border-[#123D27]/10">
              <Search className="w-5 h-5 text-[#123D27]/70" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Skin Radiance Collagen, marine peptides, Vitamin C, Biotin..."
                className="flex-1 bg-transparent text-[#292D28] placeholder:text-[#292D28]/40 text-base focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1.5 rounded-full hover:bg-[#123D27]/8 text-[#292D28]/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto px-6 py-5 space-y-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#78966B] font-medium mb-3">
                  Products
                </p>
                {results.matchedProducts.length === 0 ? (
                  <p className="text-sm text-[#292D28]/55">No matching products found.</p>
                ) : (
                  <div className="space-y-2">
                    {results.matchedProducts.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onSelectProduct(p);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-[#F3F0E7] transition-colors text-left cursor-pointer group"
                      >
                        <div>
                          <p className="font-display text-xl text-[#123D27]">{p.name}</p>
                          <p className="text-xs text-[#292D28]/60">{p.subtitle}</p>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#123D27]/40 group-hover:text-[#123D27] transition-colors" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#78966B] font-medium mb-3">
                  Featured Botanicals
                </p>
                {results.matchedIngredients.length === 0 ? (
                  <p className="text-sm text-[#292D28]/55">No matching botanicals found.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {results.matchedIngredients.map((ing) => (
                      <button
                        key={ing.id}
                        type="button"
                        onClick={() => {
                          onSelectIngredient(ing);
                          onClose();
                        }}
                        className="px-4 py-3 rounded-2xl bg-[#F3F0E7] hover:bg-[#EEE8DA] transition-colors text-left cursor-pointer"
                      >
                        <p className="font-display text-xl text-[#123D27]">{ing.name}</p>
                        <p className="text-[11px] italic text-[#292D28]/60">{ing.botanicalName}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
