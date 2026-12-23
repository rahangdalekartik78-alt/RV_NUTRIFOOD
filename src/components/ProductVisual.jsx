import React from 'react';
import BottleVisual from './BottleVisual';
import { PRODUCT_IMAGES } from '../data/productImages';

export default function ProductVisual({
  product,
  size = 'md',
  className = '',
  compact = false,
}) {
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

  const productImage = PRODUCT_IMAGES[product.id];
  if (!productImage) {
    throw new Error(`No product image configured for "${product.id}".`);
  }

  if (product.id === 'rv-nutrifood-01') {
    return <BottleVisual size={size} className={className} compact={compact} />;
  }

  const shadowClass = compact
    ? 'drop-shadow-[0_3px_6px_rgba(12,45,28,0.12)]'
    : 'drop-shadow-[0_16px_24px_rgba(12,45,28,0.18)]';

  return (
    <img
      src={productImage}
      alt={product.imageAlt}
      className={`max-h-full max-w-full object-contain ${shadowClass} ${className}`}
      draggable="false"
    />
  );
}
