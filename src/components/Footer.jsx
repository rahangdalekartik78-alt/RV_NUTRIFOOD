import React from 'react';
import rvLogo from '../assets/rv-logo.png';

export default function Footer({
  isProductPage = false,
  onNavigateHome,
  onNavigateShop,
  onSelectProduct,
}) {
  const handleHomeLink = (event, href) => {
    if (isProductPage && onNavigateHome) {
      event.preventDefault();
      onNavigateHome(href);
    }
  };

  return (
    <footer className="bg-[#F7F6F0] text-[#292D28] pt-16 sm:pt-20 pb-10 px-5 sm:px-8 md:px-10 lg:px-14">
      <div className="max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-[#B99A54]/25">
          {/* Brand Column with Exact Light Transparent Logo (gold ribbon preserved!) */}
          <div className="md:col-span-5">
            <img
              src={rvLogo}
              alt="RV Nutrifoods"
              className="h-14 w-auto object-contain mb-6"
            />
            <p className="text-sm text-[#123D27]/75 max-w-[340px] leading-relaxed font-light">
              RV Nutrifoods presents nutritional products with clear ingredient details and straightforward product information.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#B99A54] mb-4 font-medium">
              Explore
            </p>
            <ul className="space-y-3 text-sm text-[#123D27]/80">
              <li><a href={isProductPage ? '/#hero' : '#hero'} onClick={(event) => handleHomeLink(event, '#hero')} className="hover:text-[#B99A54] transition-colors">Home</a></li>
              <li><a href={isProductPage ? '/#ingredients' : '#ingredients'} onClick={(event) => handleHomeLink(event, '#ingredients')} className="hover:text-[#B99A54] transition-colors">Botanical Profiles</a></li>
              <li>
                <a
                  href="/shop"
                  onClick={(event) => {
                    if (onNavigateShop) {
                      event.preventDefault();
                      onNavigateShop();
                    }
                  }}
                  className="hover:text-[#B99A54] transition-colors"
                >
                  Shop
                </a>
              </li>
              <li>
                <a
                  href="/products/rv-nutrifood-01"
                  onClick={(event) => {
                    if (onSelectProduct) {
                      event.preventDefault();
                      onSelectProduct('rv-nutrifood-01');
                    }
                  }}
                  className="hover:text-[#B99A54] transition-colors"
                >
                  Skin Radiance Collagen
                </a>
              </li>
              <li><a href={isProductPage ? '/#story' : '#story'} onClick={(event) => handleHomeLink(event, '#story')} className="hover:text-[#B99A54] transition-colors">Our Story</a></li>
            </ul>
          </div>

          {/* Four Botanicals */}
          <div className="md:col-span-2">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#B99A54] mb-4 font-medium">
              Botanicals
            </p>
            <ul className="space-y-3 text-sm text-[#123D27]/80">
              <li>Tulsi</li>
              <li>Ginger</li>
              <li>Neem</li>
              <li>Ashwagandha</li>
            </ul>
          </div>

          {/* Contact / Notes */}
          <div className="md:col-span-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#B99A54] mb-4 font-medium">
              Product Information
            </p>
            <p className="text-xs text-[#123D27]/70 leading-relaxed">
              Product availability, specifications, and pricing will be confirmed before launch.
            </p>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#292D28]/55">
          <p>&copy; {new Date().getFullYear()} RV Nutrifoods. All rights reserved.</p>
          <p className="uppercase tracking-[0.16em]">Collagen Powder Supplement</p>
        </div>
      </div>
    </footer>
  );
}
