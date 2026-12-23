import React from 'react';
import { motion } from 'framer-motion';
import tulsiImg from '../assets/tulsi.jpg';
import gingerImg from '../assets/ginger.jpg';
import neemImg from '../assets/neem.jpg';

const PILLARS = [
  {
    num: '01',
    title: 'A clearly listed formula',
    text: 'The current product information lists marine collagen peptides, Vitamin C, Hyaluronic Acid, and Biotin.',
  },
  {
    num: '02',
    title: 'A convenient powder format',
    text: 'Skin Radiance Collagen is an orange-flavoured powder presented in a 250 g tub.',
  },
  {
    num: '03',
    title: 'Product details, made clear',
    text: 'Format, flavour, and pack size are shown alongside the listed ingredients. Details still awaiting confirmation are identified.',
  },
];

export default function BrandStorySection() {
  return (
    <section
      id="story"
      className="relative py-20 sm:py-28 lg:py-32 px-5 sm:px-8 md:px-10 lg:px-14 bg-[#F7F6F0] overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Editorial Text */}
          <motion.div
            initial={{ opacity: 0.15, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#78966B] font-medium mb-4">
              Our Approach
            </p>
            <h2 className="font-display text-[clamp(2.5rem,4.6vw,4.1rem)] leading-[1.0] text-[#123D27]">
              Thoughtful Nutrition.
              <br />
              <span className="italic">Clear in Every Detail.</span>
            </h2>
            <p className="mt-6 text-base text-[#292D28]/76 leading-relaxed">
              RV Nutrifoods presents nutritional products with clear ingredient information and a considered, nature-inspired point of view.
            </p>

            <div className="mt-10 space-y-7 border-t border-[#123D27]/12 pt-8">
              {PILLARS.map((item) => (
                <div key={item.num} className="flex gap-5">
                  <span className="font-mono-tech text-[11px] text-[#78966B] pt-1 shrink-0">
                    {item.num}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl text-[#123D27] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#292D28]/72 leading-relaxed mt-1">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Asymmetric Editorial Botanical Gallery */}
          <div className="lg:col-span-7 grid grid-cols-12 gap-4 sm:gap-5 items-end">
            <motion.div
              initial={{ opacity: 0.2, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.6 }}
              className="col-span-7 aspect-[4/4.9] rounded-[2rem] overflow-hidden shadow-[0_24px_60px_rgba(18,61,39,0.12)]"
            >
              <img
                src={tulsiImg}
                alt="Tulsi leaves, botanical study"
                className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
              />
            </motion.div>

            <div className="col-span-5 flex flex-col gap-4 sm:gap-5">
              <motion.div
                initial={{ opacity: 0.2, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="aspect-[4/3.6] rounded-[1.75rem] overflow-hidden shadow-[0_20px_50px_rgba(18,61,39,0.1)]"
              >
                <img
                  src={gingerImg}
                  alt="Ginger rhizome, botanical detail"
                  className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-700"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0.2, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.6, delay: 0.14 }}
                className="aspect-[4/4.1] rounded-[1.75rem] overflow-hidden shadow-[0_20px_50px_rgba(18,61,39,0.1)]"
              >
                <img
                  src={neemImg}
                  alt="Neem leaves, botanical detail"
                  className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-700"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
