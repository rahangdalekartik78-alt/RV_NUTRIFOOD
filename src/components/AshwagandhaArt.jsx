import React from 'react';

/**
 * Editorial Botanical Study for Ashwagandha (Withania somnifera)
 * Sculpted to match the warm directional sunlight & sandstone studio mood
 * of the Tulsi, Ginger, and Neem macro photographs.
 */
export default function AshwagandhaArt({ className = '' }) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={{
        background:
          'radial-gradient(ellipse at 32% 28%, #F7F2E8 0%, #EDE5D7 52%, #DDD2BE 100%)',
      }}
    >
      {/* Soft diagonal window sunlight beam */}
      <div
        className="absolute -top-1/4 -left-1/4 w-[140%] h-[58%] rotate-[-22deg] pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,251,240,0.62) 0%, rgba(255,251,240,0) 100%)',
        }}
      />

      {/* Botanical Root Studio Illustration */}
      <svg
        viewBox="0 0 600 600"
        className="absolute inset-0 w-full h-full object-cover"
        aria-label="Dried Ashwagandha roots botanical study"
      >
        <defs>
          <linearGradient id="rootA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C9B290" />
            <stop offset="38%" stopColor="#9C805B" />
            <stop offset="78%" stopColor="#6D5438" />
            <stop offset="100%" stopColor="#4B3824" />
          </linearGradient>
          <linearGradient id="rootB" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#D7C3A3" />
            <stop offset="42%" stopColor="#AA8F69" />
            <stop offset="82%" stopColor="#7A5F3F" />
            <stop offset="100%" stopColor="#523E28" />
          </linearGradient>
          <linearGradient id="cutFace" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EFE4CE" />
            <stop offset="60%" stopColor="#DAC9A9" />
            <stop offset="100%" stopColor="#B8A07A" />
          </linearGradient>
          <filter id="rootShadow" x="-20%" y="-20%" width="150%" height="150%">
            <feDropShadow dx="18" dy="26" stdDeviation="18" floodColor="#3A2D1E" floodOpacity="0.28" />
          </filter>
          <filter id="softLeafShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="10" dy="14" stdDeviation="10" floodColor="#2F3728" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Delicate shadow wash */}
        <ellipse cx="322" cy="398" rx="195" ry="52" fill="#54432E" opacity="0.14" />

        {/* Back dried root branch */}
        <g filter="url(#rootShadow)">
          <path
            d="M140 315 C195 278, 250 245, 315 225 C365 210, 420 198, 468 214 C480 218, 476 238, 456 244 C412 256, 372 252, 326 270 C268 292, 224 318, 160 356 C142 367, 122 328, 140 315 Z"
            fill="url(#rootA)"
          />
          {/* Bark striation ridges */}
          <path d="M180 310 C245 274, 305 246, 395 226" stroke="#EADBC2" strokeWidth="2.5" strokeOpacity="0.32" fill="none" strokeLinecap="round" />
          <path d="M210 320 C272 288, 340 258, 435 234" stroke="#453320" strokeWidth="2" strokeOpacity="0.38" fill="none" strokeLinecap="round" />
        </g>

        {/* Main sculptural central Ashwagandha root */}
        <g filter="url(#rootShadow)">
          <path
            d="M118 398 C165 344, 228 312, 294 294 C350 278, 412 280, 468 298 C490 305, 488 340, 460 344 C410 352, 360 342, 310 358 C256 376, 206 402, 152 442 C125 462, 98 422, 118 398 Z"
            fill="url(#rootB)"
          />
          {/* Natural knotted offshoots */}
          <path
            d="M275 304 C296 276, 322 250, 355 234 C370 227, 378 242, 365 256 C340 276, 326 296, 312 316 Z"
            fill="url(#rootA)"
          />
          <path
            d="M346 340 C372 368, 405 398, 444 416 C458 422, 448 442, 430 436 C390 422, 352 390, 316 358 Z"
            fill="url(#rootA)"
          />
          {/* Fibrous texture highlights */}
          <path d="M148 408 C208 364, 272 332, 344 318 C392 308, 430 310, 464 318" stroke="#F3E7D2" strokeWidth="3" strokeOpacity="0.4" fill="none" strokeLinecap="round" />
          <path d="M168 422 C228 380, 290 348, 360 332" stroke="#4D3924" strokeWidth="2.2" strokeOpacity="0.34" fill="none" strokeLinecap="round" />
          <path d="M235 344 C265 328, 305 316, 338 308" stroke="#4D3924" strokeWidth="1.5" strokeOpacity="0.3" fill="none" strokeLinecap="round" />
          {/* Cleanly cut fibrous cross-section disc */}
          <ellipse cx="136" cy="422" rx="22" ry="30" transform="rotate(-34 136 422)" fill="url(#cutFace)" stroke="#7F6444" strokeWidth="3.5" />
          <ellipse cx="136" cy="422" rx="13" ry="18" transform="rotate(-34 136 422)" fill="none" stroke="#9B7E58" strokeWidth="1.4" strokeOpacity="0.65" />
          <circle cx="136" cy="422" r="3" fill="#A68B64" opacity="0.7" />
        </g>

        {/* Small upright cross-cut piece foreground */}
        <g filter="url(#rootShadow)">
          <path
            d="M270 434 L344 398 C358 394, 372 418, 364 432 L292 468 Z"
            fill="url(#rootA)"
          />
          <ellipse cx="281" cy="451" rx="16" ry="22" transform="rotate(-24 281 451)" fill="url(#cutFace)" stroke="#6F5436" strokeWidth="3" />
          <ellipse cx="281" cy="451" rx="9" ry="13" transform="rotate(-24 281 451)" fill="none" stroke="#9C7F58" strokeWidth="1.2" opacity="0.6" />
        </g>

        {/* Subtle botanical fine caption watermark */}
        <text
          x="300"
          y="536"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontStyle="italic"
          fontSize="16"
          letterSpacing="2"
          fill="#6E5B43"
          opacity="0.58"
        >
          Withania somnifera — Dried Root Study
        </text>
      </svg>
    </div>
  );
}
