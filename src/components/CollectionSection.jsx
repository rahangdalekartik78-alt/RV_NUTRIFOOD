import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, ArrowUpRight } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import BottleVisual from './BottleVisual';
import creatineProduct from '../assets/creatine-monohydrate-tight.png';

export default function CollectionSection({ unitPrice, onAddToCart, onViewDetail }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [justAddedId, setJustAddedId] = useState(null);

  const filtered = PRODUCTS.filter((p) => p.categories.includes(activeCategory));

  const handleAdd = (product) => {
    if (product.isDemo || product.shopOnly) return;
    onAddToCart(product, 1);
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 1500);
  };

  return (
    <section id="collection" className="relative py-20 sm:py-28 lg:py-32 px-5 sm:px-8 md:px-10 lg:px-14 bg-[#F7F6F0]">
      <div className="max-w-[1280px] mx-auto">
        {/* Header Row — Form Nutrition inspired clean alignment */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#123D27]/12">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#78966B] font-medium mb-3">
              Shop RV Nutrifoods
            </p>
            <h2 className="font-display text-[clamp(2.5rem,4.8vw,4.1rem)] leading-[0.98] text-[#123D27] font-light">
              Explore the Collection
            </h2>
            <p className="mt-3 text-base text-[#292D28]/72 font-light">
              Explore Skin Radiance Collagen and our latest shop addition.
            </p>
          </div>

          {/* Interactive Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.12em] font-medium transition-all duration-300 cursor-pointer ${
                    active
                      ? 'bg-[#123D27] text-[#F7F6F0] shadow-[0_8px_22px_rgba(18,61,39,0.2)]'
                      : 'bg-[#F3F0E7] text-[#292D28]/75 hover:bg-[#EEE8DA] hover:text-[#123D27]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8">
          <AnimatePresence>
            {filtered.map((product) => {
              const added = justAddedId === product.id;
              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="group flex flex-col w-full rounded-[2rem] bg-[#FBFAF6] overflow-hidden border border-[#E5DDCC] hover:border-[#B99A54]/45 transition-all duration-500 hover:shadow-[0_24px_60px_rgba(18,61,39,0.09)]"
                >
                  {/* Visual Card Stage */}
                  <div className="relative aspect-[4/4.2] flex items-center justify-center p-8 overflow-hidden bg-gradient-to-b from-[#FBFAF6] to-[#F3F0E7]">
                    {/* Status badge */}
                    <span
                      className={`absolute top-5 left-5 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.14em] font-medium ${
                        product.isDemo
                          ? 'bg-[#E2D6B6]/80 text-[#4A3B2B]'
                          : 'bg-[#123D27] text-[#F7F6F0]'
                      }`}
                    >
                      {product.badge}
                    </span>

                    {product.shopOnly ? (
                      <img
                        src={creatineProduct}
                        alt="RV Nutrifoods Creatine Monohydrate, unflavoured, 250 g pouch"
                        className="h-[300px] max-h-full w-auto max-w-full object-contain drop-shadow-[0_16px_24px_rgba(12,45,28,0.18)] transition-transform duration-700 ease-out group-hover:-translate-y-2"
                        draggable="false"
                      />
                    ) : product.isDemo ? (
                      <div className="flex flex-col items-center justify-center text-center">
                        <div className="flex flex-col items-center opacity-50 transition-opacity group-hover:opacity-65">
                          <div className="w-28 h-36 rounded-2xl border border-dashed border-[#123D27]/45 bg-[#F7F6F0]/50 flex flex-col items-center justify-center p-4">
                            <span className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#123D27]">
                              Preview
                            </span>
                            <span className="font-display text-lg text-[#123D27] mt-1 leading-tight">
                              Set Preview
                            </span>
                          </div>
                          <p className="mt-4 text-[10px] uppercase tracking-[0.14em] text-[#292D28]/60">
                            Future collection preview
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:scale-[1.04] flex flex-col items-center">
                        <BottleVisual size="md" />
                        <div className="bottle-ground-shadow w-[72%] h-5 -mt-2 rounded-full" />
                      </div>
                    )}

                    {/* Quick Detail button on flagship */}
                    {!product.isDemo && !product.shopOnly && (
                      <button
                        type="button"
                        onClick={() => onViewDetail(product)}
                        className="absolute bottom-5 right-5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F7F6F0]/90 backdrop-blur-md text-[10px] uppercase tracking-[0.12em] text-[#123D27] font-medium opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 cursor-pointer hover:bg-[#123D27] hover:text-[#F7F6F0]"
                      >
                        Details
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Card Copy & Actions */}
                  <div className="flex-1 flex flex-col justify-between p-6 sm:p-7">
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-display text-2xl sm:text-[1.7rem] text-[#123D27] leading-tight">
                          {product.name}
                        </h3>
                        <span className="text-[11px] font-mono-tech text-[#78966B] shrink-0">
                          {product.isDemo || product.shopOnly
                            ? 'Price to be announced'
                            : unitPrice || 'Price to be announced'}
                        </span>
                      </div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#292D28]/55 mt-1">
                        {product.subtitle}
                      </p>
                      <p className="mt-3 text-sm text-[#292D28]/72 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-5 border-t border-[#123D27]/10 flex items-center gap-3">
                      {product.shopOnly ? (
                        <button
                          type="button"
                          disabled
                          className="w-full py-3 rounded-full border border-[#123D27]/18 text-[11px] uppercase tracking-[0.12em] text-[#292D28]/45 cursor-not-allowed"
                        >
                          More Details Coming Soon
                        </button>
                      ) : product.isDemo ? (
                        <button
                          type="button"
                          disabled
                          className="w-full py-3 rounded-full border border-[#123D27]/18 text-[11px] uppercase tracking-[0.12em] text-[#292D28]/45 cursor-not-allowed"
                        >
                          Concept Preview Only
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleAdd(product)}
                            className={`flex-1 py-3 px-5 rounded-full text-[11px] uppercase tracking-[0.12em] font-medium inline-flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
                              added
                                ? 'bg-[#78966B] text-[#F7F6F0]'
                                : 'bg-[#123D27] text-[#F7F6F0] hover:bg-[#0B2F1D]'
                            }`}
                          >
                            {added ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Added to Bag
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                Add to Cart
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onViewDetail(product)}
                            className="py-3 px-4 rounded-full border border-[#123D27]/25 text-[11px] uppercase tracking-[0.12em] text-[#123D27] hover:bg-[#123D27]/6 transition-colors cursor-pointer"
                          >
                            View
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Honest Transparency Note */}
        <p className="mt-10 text-center text-[11px] text-[#292D28]/55 tracking-wide">
          The Botanical Collection Set is a concept preview; its product details and availability are not yet confirmed.
        </p>
      </div>
    </section>
  );
}
