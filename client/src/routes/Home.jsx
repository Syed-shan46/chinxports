import React from 'react';
import LuxuryHero from '../components/Hero/LuxuryHero';
import CategoryCarousel from '../components/CategoryCarousel/CategoryCarousel';
import ShopifyProductSlider from '../components/HorizontalProductSlider/ShopifyProductSlider';
import HomeCollections from '../components/HomeCollections/HomeCollections';
import ShopifyCategoryTabs from '../components/CardsSection/ShopifyCategoryTabs';
import GlobalWholesaleExperience from '../components/Sections/GlobalWholesaleExperience';
import { useCart } from '../context/CartContext';

export default function Home() {
  const { setIsPartnerModalOpen } = useCart();

  const openPartnerModal = () => setIsPartnerModalOpen(true);

  return (
    <div className="bg-[#FAF8F4] text-[#171717] overflow-x-hidden">
      {/* 01. Hero Banner - Anti-Tarnish Jewelry */}
      <LuxuryHero onWholesaleClick={openPartnerModal} />

      {/* 02. The Collection - Stacked Dark Bronze Cards */}
      <CategoryCarousel />

      {/* 03. Subcategory Collections Grids */}
      <HomeCollections />

      {/* 04. Curated Products - Handpicked Slider (Dark Theme) */}
      <ShopifyProductSlider
        title="Handpicked For You"
        endpoint="handpicked"
        dark={true}
      />

      {/* 05. Category Drilldown - Shop By Category (Dark Theme) */}
      <ShopifyCategoryTabs />

      {/* 06. High-Trust Corporate Visual - The Global Standard */}
      <GlobalWholesaleExperience onBecomePartnerClick={openPartnerModal} />
    </div>
  );
}
