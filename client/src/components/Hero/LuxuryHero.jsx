import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const HERO_SLIDES = [
  {
    image: "/images/banners/hero-anti-tarnish.jpg",
    eyebrow: "ChinaXports Signature",
    titleTop: "Anti-Tarnish",
    titleBottom: "Jewelry",
    subtitle: "Timeless shine. Engineered to last.",
  },
  {
    image: "/images/hero/hero-1.jpeg",
    eyebrow: "18K PVD Collection",
    titleTop: "Everyday",
    titleBottom: "Elegance",
    subtitle: "Waterproof, hypoallergenic luxury crafted for modern retailers.",
  },
  {
    image: "/images/hero/hero-2.jpeg",
    eyebrow: "Global Wholesale",
    titleTop: "Iconic",
    titleBottom: "Craftsmanship",
    subtitle: "Factory-direct pricing with export-grade finishing.",
  },
  {
    image: "/images/hero/hero-3.jpeg",
    eyebrow: "Curated Series",
    titleTop: "Lasting",
    titleBottom: "Radiance",
    subtitle: "Designed for boutiques and international distributors.",
  },
  {
    image: "/images/hero/hero-4.jpeg",
    eyebrow: "Signature Vault",
    titleTop: "Modern",
    titleBottom: "Heirlooms",
    subtitle: "Scalable wholesale supply with worldwide express freight.",
  },
];

const LuxuryHero = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[activeIndex];

  return (
    <section className="relative overflow-hidden bg-[#0F0C09] text-[#FAF8F4] min-h-[78vh] lg:min-h-[86vh] flex items-end lg:items-center">
      {/* Animated Sliding Background Images */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.img
            key={currentSlide.image}
            src={currentSlide.image}
            alt={`ChinaXports ${currentSlide.titleTop} ${currentSlide.titleBottom}`}
            initial={{ opacity: 0, scale: 1.07, x: 24 }}
            animate={{ opacity: 0.8, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.99, x: -24 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0C09] via-[#0F0C09]/65 to-[#0F0C09]/35 lg:bg-gradient-to-r lg:from-[#0F0C09] lg:via-[#0F0C09]/75 lg:to-transparent z-[1]" />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-16 pt-28 pb-16 lg:py-28">
        <div className="max-w-xl text-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="inline-flex items-center gap-2.5 mb-5">
                <div className="w-6 h-[1px] bg-[#C6A769]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#C6A769]">
                  {currentSlide.eyebrow}
                </span>
              </div>

              <h1 className="font-display text-[44px] sm:text-6xl lg:text-7xl leading-[0.98] tracking-tight text-[#FAF8F4]">
                {currentSlide.titleTop}
                <br />
                <span className="italic font-normal text-[#FAF8F4]">
                  {currentSlide.titleBottom}
                </span>
              </h1>

              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#FAF8F4]/75 max-w-md">
                {currentSlide.subtitle}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/store"
              className="group inline-flex items-center justify-center gap-3 px-6 sm:px-7 py-3.5 rounded-full border border-[#FAF8F4]/40 bg-[#0F0C09]/60 backdrop-blur-sm text-[#FAF8F4] font-semibold text-[10px] sm:text-[11px] tracking-[0.2em] uppercase whitespace-nowrap hover:bg-[#FAF8F4] hover:text-[#171717] transition-all duration-300"
            >
              <span>Explore the Collection</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* Minimalist Slide Dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.image}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              idx === activeIndex ? "w-6 bg-[#C6A769]" : "w-1.5 bg-[#FAF8F4]/35 hover:bg-[#FAF8F4]/70"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default LuxuryHero;
