import React from 'react';
import { PRODUCT_IMAGES } from '../data/productImages';

const collagenProduct = PRODUCT_IMAGES['rv-nutrifood-01'];

const BottleVisual = React.forwardRef(function BottleVisual(
  { size = 'lg', className = '', compact = false },
  ref
) {
  const sizeClass =
    size === 'xl'
      ? 'w-[250px] sm:w-[290px] lg:w-[325px]'
      : size === 'lg'
        ? 'w-[210px] sm:w-[245px] lg:w-[270px]'
        : size === 'md'
          ? 'w-[175px] sm:w-[195px]'
          : size === 'sm'
            ? 'w-[125px]'
            : 'w-[76px]';

  return (
    <div ref={ref} className={`relative select-none ${sizeClass} ${className}`}>
      <img
        src={collagenProduct}
        alt="RV Nutrifoods Skin Radiance Collagen, orange flavour, 250 g"
        className={`block h-auto w-full object-contain ${
          compact
            ? 'drop-shadow-[0_3px_6px_rgba(12,45,28,0.12)]'
            : 'drop-shadow-[0_16px_24px_rgba(12,45,28,0.18)]'
        }`}
        draggable="false"
      />
    </div>
  );
});

export default BottleVisual;
