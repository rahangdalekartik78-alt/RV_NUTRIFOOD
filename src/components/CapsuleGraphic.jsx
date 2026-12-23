import React from 'react';

/**
 * Photorealistic CSS-shaded translucent vegetarian HPMC herbal supplement capsule
 * filled with finely milled olive-green & golden-ochre botanical blend.
 */
export default function CapsuleGraphic({
  size = 'md', // 'xs' | 'sm' | 'md' | 'lg'
  rotation = 0,
  className = '',
  fillColor = 'olive', // 'olive' | 'golden' | 'deep'
  style = {},
}) {
  const dims =
    size === 'lg'
      ? 'w-[58px] h-[146px]'
      : size === 'md'
        ? 'w-[38px] h-[96px]'
        : size === 'sm'
          ? 'w-[24px] h-[62px]'
          : 'w-[16px] h-[42px]';

  const bodyPalette =
    fillColor === 'golden'
      ? 'linear-gradient(90deg, #4b3a1d 0%, #8e7037 26%, #c6a156 48%, #775b2b 76%, #3c2e16 100%)'
      : fillColor === 'deep'
        ? 'linear-gradient(90deg, #1d2f1a 0%, #3d5b31 28%, #638248 48%, #344d28 76%, #182515 100%)'
        : 'linear-gradient(90deg, #2d3a1f 0%, #5c6f3e 28%, #8ea062 49%, #4c5d33 78%, #242f19 100%)';

  return (
    <div
      className={`relative shrink-0 ${dims} rounded-full overflow-hidden will-change-transform ${className}`}
      style={{
        transform: `rotate(${rotation}deg)`,
        boxShadow:
          '0 18px 34px rgba(11, 47, 29, 0.22), inset 0 0 0 1px rgba(255, 255, 255, 0.35)',
        ...style,
      }}
    >
      {/* Translucent botanical powder fill */}
      <div
        className="absolute inset-0"
        style={{ background: bodyPalette }}
      />

      {/* Subtle fine herbal grain inside powder */}
      <div
        className="absolute inset-0 opacity-35 mix-blend-overlay"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,244,200,0.85) 0.7px, transparent 0.7px), radial-gradient(rgba(20,30,15,0.9) 0.8px, transparent 0.8px)',
          backgroundSize: '5px 5px',
          backgroundPosition: '0 0, 2.5px 2.5px',
        }}
      />

      {/* Subtle upper cap shell overlap (classic two-piece HPMC capsule!) */}
      <div
        className="absolute top-0 inset-x-0 h-[52%] rounded-t-full"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.44) 24%, rgba(255,255,255,0.08) 54%, rgba(12,24,14,0.22) 100%)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
          boxShadow: '0 2px 5px rgba(0, 0, 0, 0.22)',
        }}
      />

      {/* Crisp vertical studio specular highlight left */}
      <div
        className="absolute top-[7%] bottom-[7%] left-[19%] w-[14%] rounded-full"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.45) 55%, rgba(255,255,255,0.12) 100%)',
          filter: 'blur(1px)',
        }}
      />

      {/* Thin secondary rim light right */}
      <div
        className="absolute top-[12%] bottom-[12%] right-[12%] w-[5%] rounded-full opacity-55"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,248,225,0.7) 50%, rgba(255,255,255,0.08) 100%)',
        }}
      />

      {/* Top domed specular oval */}
      <div
        className="absolute top-[4%] left-[24%] w-[48%] h-[10%] rounded-full opacity-60"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.92), transparent 72%)',
        }}
      />
    </div>
  );
}
