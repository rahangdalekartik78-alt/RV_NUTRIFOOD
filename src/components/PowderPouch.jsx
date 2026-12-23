import React from 'react';
import rvLogo from '../assets/rv-logo.png';

export default function PowderPouch() {
  return (
    <div
      role="img"
      aria-label="Concept preview: RV Nutrifoods botanical powder pouch featuring Tulsi, Ginger, Neem, and Ashwagandha"
      className="relative aspect-[0.76] w-40 max-w-full overflow-hidden rounded-[1.2rem] border border-[#D2DCCB] bg-[#F7F6F0] shadow-[0_20px_35px_rgba(18,61,39,0.16)] transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:rotate-[-1deg]"
      style={{
        clipPath: 'polygon(5% 0, 95% 0, 100% 96%, 88% 100%, 12% 100%, 0 96%)',
        background:
          'linear-gradient(112deg, #F3F0E7 0%, #FBFAF6 34%, #F7F6F0 72%, #FBFAF6 100%)',
      }}
    >
      <div className="absolute inset-x-0 top-0 h-[6%] border-b border-[#B99A54]/60 bg-gradient-to-b from-white/75 to-[#F3F0E7]/80" />
      <div className="absolute inset-x-[8%] top-[6%] border-t border-[#B99A54]/45" />

      <img
        src={rvLogo}
        alt=""
        aria-hidden="true"
        className="absolute left-1/2 top-[11%] h-[15%] w-[42%] -translate-x-1/2 object-contain"
      />

      <div className="absolute left-0 right-0 top-[29%] text-center text-[#123D27]">
        <p className="text-[7px] font-semibold uppercase tracking-[0.2em]">
          Botanical Powder
        </p>
        <p className="mt-1 font-display text-[18px] leading-none">
          Daily Blend
        </p>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 180 104"
        className="absolute inset-x-0 top-[43%] h-[27%] w-full"
        preserveAspectRatio="none"
      >
        <path d="M0 72 43 23l24 28L101 12l35 45 19-21 25 36v32H0Z" fill="#78966B" />
        <path d="m43 23 14 29 10-1Zm58-11 21 47 14-2Z" fill="#F7F6F0" />
        <path d="M0 76c39-15 76-10 112-17 26-5 47 0 68 8v37H0Z" fill="#F3F0E7" />
        <g fill="none" stroke="#456342" strokeLinecap="round" strokeWidth="1.5">
          <path d="M28 103c1-17 4-28 11-40m-7 27c-8-4-12-9-13-17m20 5c7-6 12-8 19-8M143 103c-1-16-5-26-12-36m7 24c8-4 12-9 13-16m-21 7c-6-5-11-7-17-7" />
        </g>
        <g fill="#78966B">
          <ellipse cx="22" cy="72" rx="8" ry="3.5" transform="rotate(32 22 72)" />
          <ellipse cx="52" cy="75" rx="8" ry="3.5" transform="rotate(-28 52 75)" />
          <ellipse cx="126" cy="71" rx="8" ry="3.5" transform="rotate(30 126 71)" />
          <ellipse cx="155" cy="73" rx="8" ry="3.5" transform="rotate(-30 155 73)" />
        </g>
      </svg>

      <div className="absolute inset-x-0 bottom-0 flex h-[18%] flex-col items-center justify-center bg-[#123D27] px-2 text-center text-[#F7F6F0]">
        <span className="text-[6px] font-medium uppercase leading-relaxed tracking-[0.11em]">
          Tulsi · Ginger · Neem
        </span>
        <span className="text-[6px] font-medium uppercase leading-relaxed tracking-[0.11em]">
          Ashwagandha
        </span>
      </div>

      <span className="absolute bottom-[19%] left-1/2 -translate-x-1/2 whitespace-nowrap text-[6px] font-medium uppercase tracking-[0.16em] text-[#456342]">
        Concept preview
      </span>
    </div>
  );
}
