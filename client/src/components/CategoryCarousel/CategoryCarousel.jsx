import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { BASE_URL } from '../../config';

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
                const [mainRes, subRes] = await Promise.all([
                    axios.get(`${BASE_URL}/api/categories/get-maincategories`),
                    axios.get(`${BASE_URL}/api/categories/get-subcategories`)
                ]);

                const apiCats = (mainRes.data?.categories ?? []).filter(c => c._id === '69c36d19eab4f288c1d04248');
                const subCats = (subRes.data?.subcategories ?? []);

                // Merge API data with our premium images
                const merged = categoryDefinitions.map(def => {
                    const targetName = def.name.toLowerCase();

                    // 1. Check for exact or partial subcategory match first
                    const subMatch = subCats.find(sub => {
                        const subName = sub.name.toLowerCase().trim();
                        if (targetName === "rings") {
                            return subName === "rings" || subName === "ring" || subName === "finger rings" || subName === "finger ring";
                        }
                        if (targetName === "earrings") {
                            return subName === "earrings" || subName === "earring";
                        }
                        return subName.includes(targetName) || targetName.includes(subName);
                    });

                    if (subMatch) {
                        let mainId = subMatch.mainCategory?._id || subMatch.mainCategory;
                        let mainIdStr = typeof mainId === 'string' ? mainId : (mainId?._id || "");
                        if (mainIdStr !== '69c36d19eab4f288c1d04248') {
                            mainIdStr = '69c36d19eab4f288c1d04248';
                        }
                        return {
                            ...def,
                            link: `/store?category=${mainIdStr}&sub=${subMatch._id}`
                        };
                    }

                    // 2. Check for main category match
                    const mainMatch = apiCats.find(apiCat =>
                        apiCat.name.toLowerCase().includes(targetName) ||
                        targetName.includes(apiCat.name.toLowerCase())
                    );

                    if (mainMatch) {
                        return {
                            ...def,
                            link: `/store?category=${mainMatch._id}`
                        };
                    }

                    // 3. Fallback to general store
                    return {
                        ...def,
                        link: '/store?category=69c36d19eab4f288c1d04248'
                    };
                });

                setDynamicCategories(merged);
            } catch (err) {
                console.error("Failed to fetch categories for carousel:", err);
                setDynamicCategories(categoryDefinitions.map(d => ({ ...d, link: '/store?category=69c36d19eab4f288c1d04248' })));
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