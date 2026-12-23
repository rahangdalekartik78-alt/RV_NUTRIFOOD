import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import ProductVisual from './ProductVisual';

export default function ProductDetailPage({
  product,
  onAddToCart,
  onBackToCollection,
  onSelectProduct,
}) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const canPurchase = !product.isDemo && !product.shopOnly;
  const relatedProducts = PRODUCTS.filter(
    (item) => item.id !== product.id && !item.isDemo
  );

  const handleAddToCart = () => {
    onAddToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <main id="product-detail" className="bg-[#F7F6F0]">
      <section className="px-5 pb-20 pt-28 sm:px-8 sm:pb-24 md:px-10 lg:px-14 lg:pb-32">
        <div className="mx-auto max-w-[1280px]">
          <button
            type="button"
            onClick={onBackToCollection}
            className="mb-8 inline-flex min-h-10 items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#123D27] transition-colors hover:text-[#78966B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Collection
          </button>

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="flex aspect-[4/4.6] items-center justify-center overflow-hidden rounded-[2rem] border border-[#123D27]/8 bg-[#F3F0E7] p-8 sm:p-12 lg:col-span-6">
              <ProductVisual
                product={product}
                size="xl"
                className={product.shopOnly ? 'h-[80%]' : ''}
              />
            </div>

            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#78966B]">
                {product.categoryLabel}
              </p>
              <h1 className="mt-2 font-display text-[clamp(2.8rem,5vw,4.7rem)] leading-[0.98] text-[#123D27]">
                {product.name}
              </h1>
              {product.tagline && (
                <p className="mt-4 text-sm uppercase tracking-[0.12em] text-[#78966B]">
                  {product.tagline}
                </p>
              )}
              <p className="mt-5 max-w-[560px] text-base leading-relaxed text-[#292D28]/78">
                {product.description}
              </p>

              {product.price !== null ? (
                <p className="mt-6 text-2xl font-medium text-[#123D27]">
                  ₹{product.price}
                </p>
              ) : !product.isDemo ? (
                <p className="mt-6 text-sm text-[#292D28]/65">
                  {product.pricePlaceholder}
                </p>
              ) : null}

              {canPurchase ? (
                <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="inline-flex min-h-12 items-center justify-between gap-5 rounded-full border border-[#123D27]/20 bg-white/40 px-4">
                    <button
                      type="button"
                      onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                      aria-label="Decrease quantity"
                      className="p-1 text-[#123D27] hover:opacity-65"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium text-[#123D27]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((current) => Math.min(20, current + 1))}
                      aria-label="Increase quantity"
                      className="p-1 text-[#123D27] hover:opacity-65"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-7 text-xs font-medium uppercase tracking-[0.14em] text-[#F7F6F0] transition-colors ${
                      added
                        ? 'bg-[#78966B]'
                        : 'bg-[#123D27] hover:bg-[#0B2F1D]'
                    }`}
                  >
                    {added ? <Check className="h-4 w-4" /> : null}
                    {added ? `Added ${quantity} to Cart` : 'Add to Cart'}
                  </button>
                </div>
              ) : (
                <p className="mt-7 rounded-2xl border border-[#B99A54]/25 bg-[#F3F0E7] px-4 py-3 text-sm leading-relaxed text-[#292D28]/70">
                  {product.isDemo
                    ? 'This is a concept preview, not a confirmed product for sale.'
                    : 'Purchase information for this product is not yet available.'}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#123D27]/10 bg-[#FBFAF6] px-5 py-16 sm:px-8 md:px-10 lg:px-14 lg:py-20">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 md:grid-cols-2 lg:gap-20">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#78966B]">
              Product Information
            </p>
            <h2 className="mt-2 font-display text-4xl text-[#123D27]">
              Details at a Glance
            </h2>
            {product.features?.length > 0 && (
              <ul className="mt-6 space-y-3 text-sm text-[#292D28]/75">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B99A54]" />
                    {feature}
                  </li>
                ))}
              </ul>
            )}

            {product.details?.length > 0 && (
              <dl className="mt-7 divide-y divide-[#123D27]/10 border-y border-[#123D27]/10">
                {product.details.map((detail) => (
                  <div
                    key={detail.label}
                    className="flex flex-col gap-1 py-3.5 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-5"
                  >
                    <dt className="text-[#292D28]/60">{detail.label}</dt>
                    <dd className="font-medium text-[#123D27] sm:max-w-[65%] sm:text-right">
                      {detail.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#78966B]">
              Ingredients
            </p>
            <h2 className="mt-2 font-display text-4xl text-[#123D27]">
              What&apos;s Listed
            </h2>
            {product.ingredients?.length > 0 ? (
              <ul className="mt-6 space-y-3 text-sm text-[#292D28]/75">
                {product.ingredients.map((ingredient) => (
                  <li key={ingredient} className="flex items-start gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#78966B]" />
                    {ingredient}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 text-sm leading-relaxed text-[#292D28]/70">
                Ingredient details are not confirmed in the current product information.
              </p>
            )}
          </div>
        </div>
      </section>

      {product.faqs?.length > 0 && (
        <section className="px-5 py-16 sm:px-8 md:px-10 lg:px-14 lg:py-20">
          <div className="mx-auto max-w-[900px]">
            <p className="text-center text-[11px] font-medium uppercase tracking-[0.2em] text-[#78966B]">
              Product Support
            </p>
            <h2 className="mt-2 text-center font-display text-4xl text-[#123D27]">
              Frequently Asked Questions
            </h2>
            <div className="mt-8 divide-y divide-[#123D27]/12 border-y border-[#123D27]/12">
              {product.faqs.map((faq) => (
                <details key={faq.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-medium text-[#123D27]">
                    {faq.question}
                    <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="mt-3 max-w-[720px] text-sm leading-relaxed text-[#292D28]/72">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {relatedProducts.length > 0 && (
        <section className="bg-[#F3F0E7] px-5 py-16 sm:px-8 md:px-10 lg:px-14 lg:py-20">
          <div className="mx-auto max-w-[1280px]">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#78966B]">
              Continue Exploring
            </p>
            <h2 className="mt-2 font-display text-4xl text-[#123D27]">
              Related Products
            </h2>
            <div className="mt-6 flex flex-wrap gap-3">
              {relatedProducts.map((relatedProduct) => (
                <button
                  key={relatedProduct.id}
                  type="button"
                  onClick={() => onSelectProduct(relatedProduct)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#123D27]/20 bg-[#F7F6F0] px-5 text-sm text-[#123D27] transition-colors hover:bg-[#123D27] hover:text-[#F7F6F0]"
                >
                  {relatedProduct.name}
                  <ArrowRight className="h-4 w-4" />
                </button>
              ))}
              <button
                type="button"
                onClick={onBackToCollection}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#123D27] px-5 text-sm text-[#F7F6F0] transition-colors hover:bg-[#0B2F1D]"
              >
                View the Collection
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
