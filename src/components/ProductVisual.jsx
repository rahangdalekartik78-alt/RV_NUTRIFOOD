import React from 'react';
import BottleVisual from './BottleVisual';
import creatineProduct from '../assets/creatine-monohydrate-tight.png';

export default function ProductVisual({ product, size = 'md', className = '' }) {
  if (product.isDemo) {
    return (
      <div
        role="img"
        aria-label={product.imageAlt}
        className={`flex h-full min-h-40 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#123D27]/30 bg-[#F7F6F0]/60 text-center ${className}`}
      >
        <span className="text-[10px] uppercase tracking-[0.16em] text-[#78966B]">
          Concept Preview
        </span>
        <span className="mt-2 font-display text-2xl text-[#123D27]">
          Image Pending
        </span>
      </div>
    );
  }

  if (product.shopOnly) {
    return (
      <img
        src={creatineProduct}
        alt={product.imageAlt}
        className={`max-h-full max-w-full object-contain drop-shadow-[0_16px_24px_rgba(12,45,28,0.18)] ${className}`}
        draggable="false"
      />
    );
  }

  return <BottleVisual size={size} className={className} />;
}
