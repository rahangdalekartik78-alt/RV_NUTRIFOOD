import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import ProductVisual from './ProductVisual';

export default function CollectionSection({
  onAddToCart,
  onViewDetail,
  headingLevel = 'h2',
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [justAddedId, setJustAddedId] = useState(null);
  const SectionHeading = headingLevel;
  const productsWithFeaturedRepeat = [...PRODUCTS, PRODUCTS[0]];

  const filtered = productsWithFeaturedRepeat.filter((product) =>
    product.categories.includes(activeCategory)
  );

  const handleAdd = (product) => {
    if (product.isDemo || product.shopOnly) return;
    onAddToCart(product, 1);
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 1500);
  };

  return (
    <section
      id="collection"
      className="relative bg-[#F7F6F0] px-5 py-20 sm:px-8 sm:py-28 md:px-10 lg:px-14 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col justify-between gap-6 border-b border-[#123D27]/12 pb-10 md:flex-row md:items-end">
          <div className="max-w-[680px]">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#78966B]">
              The RV Collection
            </p>
            <SectionHeading className="font-display text-[clamp(2.5rem,4.8vw,4.1rem)] leading-[0.98] text-[#123D27]">
              Thoughtfully Crafted Nutrition.
            </SectionHeading>
            <p className="mt-3 text-base font-light leading-relaxed text-[#292D28]/72">
              Explore our thoughtfully developed nutritional supplements, created to complement your everyday wellness routine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const active = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  aria-pressed={active}
                  className={`min-h-10 rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-all duration-300 ${
                    active
                      ? 'bg-[#123D27] text-[#F7F6F0] shadow-[0_8px_22px_rgba(18,61,39,0.2)]'
                      : 'bg-[#F3F0E7] text-[#292D28]/75 hover:bg-[#EEE8DA] hover:text-[#123D27]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          <AnimatePresence mode="popLayout">
            {filtered.map((product, index) => {
              const added = justAddedId === product.id;
              const canPurchase = !product.isDemo && !product.shopOnly;

              return (
                <motion.article
                  key={`${product.id}-${index}`}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="group flex w-full flex-col overflow-hidden rounded-[1.75rem] border border-[#E5DDCC] bg-[#FBFAF6] transition-all duration-500 hover:border-[#B99A54]/45 hover:shadow-[0_24px_60px_rgba(18,61,39,0.09)]"
                >
                  <div className="relative flex aspect-[4/4.2] items-center justify-center overflow-hidden bg-[#F3F0E7] p-8">
                    <button
                      type="button"
                      onClick={() => onViewDetail(product)}
                      aria-label={`View ${product.name} product details`}
                      className="absolute inset-0 z-0 flex cursor-pointer items-center justify-center p-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#123D27]"
                    >
                      <div className="flex h-full w-full items-center justify-center transition-transform duration-700 ease-out group-hover:-translate-y-1">
                        <ProductVisual
                          product={product}
                          size="md"
                          className={product.shopOnly ? 'h-[300px]' : ''}
                        />
                      </div>
                    </button>
                    {(product.isDemo || product.shopOnly) && (
                      <span className="absolute left-5 top-5 z-10 rounded-full bg-[#123D27] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F7F6F0]">
                        {product.isDemo ? 'Concept Preview' : 'Shop Only'}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#78966B]">
                        {product.categoryLabel}
                      </p>
                      <div className="mt-1 flex items-baseline justify-between gap-3">
                        <h3 className="font-display text-2xl leading-tight text-[#123D27] sm:text-[1.7rem]">
                          {product.name}
                        </h3>
                        {product.price !== null && (
                          <span className="shrink-0 text-sm font-medium text-[#123D27]">
                            ₹{product.price}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-[11px] uppercase tracking-[0.12em] text-[#292D28]/55">
                        {product.subtitle}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#292D28]/72">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-col gap-2 border-t border-[#123D27]/10 pt-5">
                      {canPurchase && (
                        <button
                          type="button"
                          onClick={() => handleAdd(product)}
                          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                            added
                              ? 'bg-[#78966B] text-[#F7F6F0]'
                              : 'bg-[#123D27] text-[#F7F6F0] hover:bg-[#0B2F1D]'
                          }`}
                        >
                          {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                          {added ? 'Added to Cart' : 'Add to Cart'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onViewDetail(product)}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#123D27]/25 px-5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#123D27] transition-colors hover:bg-[#123D27]/6"
                      >
                        View Product
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
