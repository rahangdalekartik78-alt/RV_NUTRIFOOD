import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Check, Pencil } from 'lucide-react';
import BottleVisual from './BottleVisual';
import { PRODUCTS } from '../data/products';

const flagship = PRODUCTS[0];

export default function ProductDetailSection({ unitPrice, onChangeUnitPrice, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);
  const [editingPrice, setEditingPrice] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
    setTilt({ x, y });
  };

  const handleAdd = () => {
    onAddToCart(flagship, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <section
      id="product-detail"
      className="relative py-20 sm:py-28 lg:py-32 px-5 sm:px-8 md:px-10 lg:px-14 bg-[#F7F6F0] overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-14">
        {/* Left: Large Interactive Product Showcase */}
        <div className="lg:col-span-6">
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            className="relative aspect-[4/4.6] rounded-[2.25rem] flex items-center justify-center p-10 overflow-hidden shadow-[0_32px_80px_rgba(18,61,39,0.1)] border border-[#123D27]/8"
            style={{
              background:
                'radial-gradient(circle at 48% 42%, #FBFAF6 0%, #F7F6F0 56%, #F3F0E7 100%)',
              perspective: 1100,
            }}
          >
            {/* Subtle corner index */}
            <span className="absolute top-6 left-7 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#123D27]/55">
              RV-01 · Studio View
            </span>

            <span className="absolute bottom-6 left-7 text-[10px] uppercase tracking-[0.14em] text-[#292D28]/45">
              Move cursor to tilt
            </span>
            <span className="absolute bottom-6 right-7 max-w-[55%] text-right text-[9px] uppercase tracking-[0.12em] text-[#B99A54]">
              Nature&apos;s Goodness. Perfectly Encapsulated.
            </span>

            <div
              className="flex flex-col items-center will-change-transform"
              style={{
                transform: `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
                transition: 'transform 0.25s ease-out',
              }}
            >
              <BottleVisual size="lg" className="!w-[185px] sm:!w-[225px] lg:!w-[260px]" />
              <div className="bottle-ground-shadow w-[68%] h-7 -mt-3 rounded-full" />
            </div>
          </div>
        </div>

        {/* Right: Clean Two-Column Product Information */}
        <motion.div
          initial={{ opacity: 0.15, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#78966B] font-medium">
            Collagen Powder Supplement
          </p>

          <h2 className="font-display text-[clamp(2.8rem,5vw,4.4rem)] leading-[0.98] text-[#123D27] font-light mt-2">
            Skin Radiance <span className="italic text-[#0B2F1D]">Collagen</span>
          </h2>

          <p className="mt-5 text-base text-[#292D28]/78 leading-relaxed max-w-[520px]">
            {flagship.description}
          </p>

          {/* Four Ingredients Pill Row */}
          <div className="mt-7">
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#292D28]/55 mb-3">
              Key Ingredients
            </p>
            <div className="flex flex-wrap gap-2">
              {flagship.ingredients.map((herb, i) => (
                <span
                  key={herb}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F7F6F0] border border-[#123D27]/12 text-xs text-[#123D27] font-medium"
                >
                  <span className="font-mono-tech text-[10px] text-[#78966B]">0{i + 1}</span>
                  {herb}
                </span>
              ))}
            </div>
          </div>

          {/* Product Spec Grid */}
          <div className="mt-8 border-t border-b border-[#123D27]/12 divide-y divide-[#123D27]/8">
            {flagship.details.map((row) => (
              <div
                key={row.label}
                className="py-3.5 flex items-center justify-between gap-4 text-sm"
              >
                <span className="text-[#292D28]/60">{row.label}</span>
                <span className="text-[#123D27] font-medium text-right">{row.value}</span>
              </div>
            ))}
          </div>

          {/* Editable Price Placeholder */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#292D28]/55 mb-1">
                Product Price
              </p>
              {editingPrice ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={unitPrice}
                    onChange={(e) => onChangeUnitPrice(e.target.value)}
                    onBlur={() => setEditingPrice(false)}
                    onKeyDown={(e) => e.key === 'Enter' && setEditingPrice(false)}
                    placeholder="Enter price"
                    autoFocus
                    className="w-40 px-3 py-1.5 rounded-lg bg-[#F7F6F0] border border-[#123D27]/35 font-mono-tech text-base text-[#123D27] focus:outline-none focus:ring-2 focus:ring-[#78966B]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setEditingPrice(false)}
                    className="text-xs text-[#123D27] underline cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingPrice(true)}
                  className="inline-flex items-center gap-2.5 group cursor-pointer"
                  title="Edit product price"
                >
                  <span className="font-mono-tech text-2xl text-[#123D27]">
                    {unitPrice || '₹ —'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-[#78966B] opacity-75 group-hover:opacity-100">
                    <Pencil className="w-3 h-3" />
                    Edit
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Quantity + Add to Cart Controls */}
          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="inline-flex items-center justify-between sm:justify-center gap-5 px-5 py-3.5 rounded-full bg-[#F7F6F0] border border-[#123D27]/20">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-1 text-[#123D27] hover:opacity-65 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono-tech text-sm font-medium w-6 text-center text-[#123D27]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="p-1 text-[#123D27] hover:opacity-65 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`flex-1 py-4 px-8 rounded-full text-[12px] uppercase tracking-[0.14em] font-medium inline-flex items-center justify-center gap-2.5 transition-all duration-300 shadow-[0_14px_34px_rgba(18,61,39,0.2)] cursor-pointer ${
                addedFeedback
                  ? 'bg-[#78966B] text-[#F7F6F0]'
                  : 'bg-[#123D27] text-[#F7F6F0] hover:bg-[#0B2F1D]'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  Added {quantity} to Bag
                </>
              ) : (
                <>Add to Cart — Skin Radiance Collagen</>
              )}
            </button>
          </div>

          <p className="mt-4 text-[11px] text-[#292D28]/52 leading-relaxed">
            Orange flavour · Marine collagen peptides · Net weight 250 g.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
