import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { BASE_URL } from '../../config';
import { getSafeImageUrl } from '../../utils/imageUtils';

// Base definitions with static images, but we'll try to match with real IDs
const categoryDefinitions = [
    { name: "Bangles", image: "/images/collections/bangle.png" },
    { name: "Bracelets", image: "/images/collections/bracelets.png" },
    { name: "Necklaces", image: "/images/collections/necklace.png" },
    { name: "Earrings", image: "/images/collections/earings.png" },
    { name: "Rings", image: "/images/banners/banner6.webp" },
];

const CategoryCarousel = () => {
    const scrollRef = useRef(null);
    const [dynamicCategories, setDynamicCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const subRes = await axios.get(`${BASE_URL}/api/categories/get-subcategories`);
                const subCats = subRes.data?.subcategories ?? [];

                if (subCats.length > 0) {
                    setDynamicCategories(
                        subCats.map((sub) => ({
                            name: sub.name.charAt(0).toUpperCase() + sub.name.slice(1),
                            image: sub.imageUrl ? getSafeImageUrl(sub.imageUrl) : "/images/collections/necklace.png",
                            link: `/store?sub=${sub._id}`,
                        }))
                    );
                } else {
                    setDynamicCategories(categoryDefinitions.map(d => ({ ...d, link: '/store' })));
                }
            } catch (err) {
                console.error("Failed to fetch categories for carousel:", err);
                setDynamicCategories(categoryDefinitions.map(d => ({ ...d, link: '/store' })));
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    return (
        <section className="py-12 md:py-16 bg-[#120E0B] text-[#FAF8F4] overflow-hidden relative">
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-16 relative z-10">
                {/* Editorial Section Header */}
                <div className="mb-7 md:mb-10">
                    <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#FAF8F4] tracking-tight leading-tight">
                        The Collection
                    </h2>
                    <p className="text-xs sm:text-sm text-[#FAF8F4]/60 mt-1">
                        Iconic designs, made to last.
                    </p>
                </div>

                {/* Stacked Dark Bronze Cards on Mobile / Grid on Desktop */}
                <div
                    ref={scrollRef}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4"
                >
                    {dynamicCategories.map((cat, idx) => (
                        <motion.div
                            key={idx}
                            whileTap={{ scale: 0.98 }}
                            className="group cursor-pointer"
                        >
                            <Link
                                to={cat.link}
                                className="flex items-center justify-between rounded-xl overflow-hidden bg-gradient-to-r from-[#1D1610] to-[#140F0B] border border-white/10 hover:border-[#C6A769]/60 transition-all duration-300 h-24 sm:h-28"
                            >
                                <div className="w-28 sm:w-32 h-full shrink-0 overflow-hidden bg-[#1A140E]">
                                    <img
                                        src={cat.image}
                                        alt={cat.name}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                </div>
                                <div className="flex-1 px-5 flex items-center justify-between">
                                    <span className="font-display text-xl sm:text-2xl font-normal text-[#FAF8F4] group-hover:text-[#C6A769] transition-colors">
                                        {cat.name}
                                    </span>
                                    <span className="text-sm text-[#FAF8F4]/60 group-hover:text-[#C6A769] group-hover:translate-x-1 transition-all">
                                        →
                                    </span>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default CategoryCarousel;