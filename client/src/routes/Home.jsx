import React from 'react';
import { Link } from 'react-router-dom';
import LuxuryHero from '../components/Hero/LuxuryHero';
import CategoryCarousel from '../components/CategoryCarousel/CategoryCarousel';
import ShopifyProductSlider from '../components/HorizontalProductSlider/ShopifyProductSlider';
import HomeCollections from '../components/HomeCollections/HomeCollections';
import ShopifyCategoryTabs from '../components/CardsSection/ShopifyCategoryTabs';
import NecklaceShowcase from '../components/Showcase/NecklaceShowcase';
import GlobalWholesaleExperience from '../components/Sections/GlobalWholesaleExperience';
import { ArrowRight, Shield, Droplets, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Home() {
  const { setIsPartnerModalOpen } = useCart();

  const openPartnerModal = () => setIsPartnerModalOpen(true);

  const styleCards = [
    { name: "Minimal", image: "/images/collections/earings.png", link: "/store" },
    { name: "Layered", image: "/images/collections/necklace.png", link: "/store" },
    { name: "Statement", image: "/images/banners/banner6.webp", link: "/store" },
    { name: "Classic", image: "/images/collections/bracelets.png", link: "/store" },
  ];

  return (
    <div className="bg-[#FAF8F4] text-[#171717] overflow-x-hidden">
      {/* 01. Hero Banner - Anti-Tarnish Jewelry */}
      <LuxuryHero onWholesaleClick={openPartnerModal} />

      {/* 02. The Collection - Stacked Dark Bronze Cards */}
      <CategoryCarousel />

      {/* 03. Anti-Tarnish Technology Editorial Band */}
      <section className="bg-[#120E0B] text-[#FAF8F4] py-16 lg:py-24 border-t border-white/5">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-16">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <h2 className="font-display text-3xl sm:text-5xl text-[#FAF8F4]">
              Anti-Tarnish Technology
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF8F4]/70 leading-relaxed max-w-md mx-auto">
              A protective 18K PVD finish that keeps your jewelry radiant, day after day.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-8 max-w-2xl mx-auto mt-10 pt-8 border-t border-white/10">
            {[
              { icon: <Shield size={22} strokeWidth={1.3} />, label: "Tarnish-Resistant" },
              { icon: <Droplets size={22} strokeWidth={1.3} />, label: "Water-Resistant" },
              { icon: <Sparkles size={22} strokeWidth={1.3} />, label: "Lasting Shine" },
            ].map((item, idx) => (
              <div key={idx} className="flex flex-col items-center text-center space-y-3">
                <div className="w-12 h-12 rounded-full border border-white/15 bg-white/[0.03] flex items-center justify-center text-[#C6A769]">
                  {item.icon}
                </div>
                <span className="text-[11px] sm:text-xs font-medium text-[#FAF8F4]/85">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04. Subcategory Collections Grids */}
      <HomeCollections />

      {/* 05. Everyday Icons & Shop by Style (2x2 Grid) */}
      <section className="bg-[#120E0B] text-[#FAF8F4] py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-16 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-4xl sm:text-5xl text-[#FAF8F4] leading-tight">
                Everyday Icons
              </h2>
              <p className="text-sm text-[#FAF8F4]/70 max-w-sm">
                Luxury jewelry for every occasion.
              </p>
              <Link
                to="/store"
                className="inline-flex items-center gap-3 px-7 py-3 border border-white/30 text-[#FAF8F4] text-[10px] font-bold uppercase tracking-[0.22em] hover:bg-[#FAF8F4] hover:text-[#171717] transition-all"
              >
                <span>Shop Now</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            <div className="lg:col-span-7">
              <div className="mb-5">
                <h3 className="font-display text-2xl sm:text-3xl text-[#FAF8F4]">Shop by Style</h3>
              </div>
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
                {styleCards.map((card, idx) => (
                  <Link
                    key={idx}
                    to={card.link}
                    className="group rounded-xl overflow-hidden bg-[#1B1510] border border-white/10 hover:border-[#C6A769]/60 transition-all"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-[#1A140E]">
                      <img
                        src={card.image}
                        alt={card.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                    <div className="px-4 py-3 flex items-center justify-between text-xs sm:text-sm text-[#FAF8F4]">
                      <span>{card.name}</span>
                      <span className="text-[#FAF8F4]/60 group-hover:text-[#C6A769] transition-colors">→</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* The House of ChinaXports */}
          <div className="pt-12 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-3xl sm:text-5xl text-[#FAF8F4]">
                The House of ChinaXports
              </h2>
              <p className="text-xs sm:text-sm text-[#FAF8F4]/70 leading-relaxed">
                A legacy of craft, now reimagined in anti-tarnish jewelry for a new generation.
              </p>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-3 px-7 py-3.5 border border-white/30 text-[#FAF8F4] text-[10px] font-bold uppercase tracking-[0.22em] hover:bg-[#FAF8F4] hover:text-[#171717] transition-all shrink-0"
            >
              <span>Discover More</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      {/* 06. Curated Products - Handpicked Slider */}
      <ShopifyProductSlider
        title="Handpicked For You"
        endpoint="handpicked"
      />

      {/* 07. Category Drilldown - Visual Tabs */}
      <ShopifyCategoryTabs />

      {/* 08. CINEMATIC SHOWCASE: The Necklace Collection */}
      <NecklaceShowcase />

      {/* 09. High-Trust Corporate Visual - The Global Standard */}
      <GlobalWholesaleExperience onBecomePartnerClick={openPartnerModal} />
    </div>
  );
}
