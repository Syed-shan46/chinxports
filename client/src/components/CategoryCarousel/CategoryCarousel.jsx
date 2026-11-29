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
        <section className="py-10 md:py-14 bg-[#FAF8F4] overflow-hidden relative">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
                {/* Editorial Section Header (Visible on Mobile & Desktop) */}
                <div className="mb-6 md:mb-10">
                    <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#171717] tracking-tight leading-tight">
                        Our Collections
                    </h2>
                    <p className="text-xs sm:text-sm text-[#171717]/60 mt-1">
                        Timeless pieces for every style.
                    </p>
                </div>

                {/* 2-Column Mobile Grid / 5-Column Desktop Grid */}
                <div
                    ref={scrollRef}
                    className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5"
                >
                    {dynamicCategories.map((cat, idx) => (
                        <motion.div
                            key={idx}
                            whileTap={{ scale: 0.97 }}
                            className="group cursor-pointer"
                        >
                            <Link
                                to={cat.link}
                                className="block rounded-2xl overflow-hidden bg-[#F0EBE3] border border-[#171717]/[0.06] hover:border-[#B69A65]/50 transition-all duration-500 shadow-sm hover:shadow-lg"
                            >
                                <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-[#F0EBE3]">
                                    <img
                                        src={cat.image}
                                        alt={cat.name}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                </div>
                                <div className="px-3.5 py-3 flex items-center justify-between bg-[#FAF8F4]/90">
                                    <span className="font-display text-base sm:text-lg font-medium text-[#171717] group-hover:text-[#B69A65] transition-colors">
                                        {cat.name}
                                    </span>
                                    <span className="text-xs text-[#171717]/50 group-hover:text-[#B69A65] group-hover:translate-x-0.5 transition-all">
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