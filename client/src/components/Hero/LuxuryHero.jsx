import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Building2 } from "lucide-react";

const LuxuryHero = ({ onWholesaleClick }) => {
    const trustCards = [
        "Verified Export Partner",
        "Worldwide Logistics",
        "MOQ Friendly",
        "Premium 18K PVD",
        "Anti-Tarnish Certified",
        "Bulk Manufacturing",
    ];

    return (
        <section className="relative overflow-hidden bg-[#0F0C09] text-[#FAF8F4] min-h-[78vh] lg:min-h-[86vh] flex items-end lg:items-center">
            {/* Dark Bronze Editorial Background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <img
                    src="/images/banners/hero-anti-tarnish.jpg"
                    alt="ChinaXports Anti-Tarnish Jewelry"
                    className="w-full h-full object-cover object-center opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F0C09] via-[#0F0C09]/65 to-[#0F0C09]/40 lg:bg-gradient-to-r lg:from-[#0F0C09] lg:via-[#0F0C09]/75 lg:to-transparent" />
            </div>

            <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-16 pt-28 pb-14 lg:py-28">
                <div className="max-w-xl text-left">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        className="inline-flex items-center gap-2.5 mb-5"
                    >
                        <div className="w-6 h-[1px] bg-[#C6A769]" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#C6A769]">
                            ChinaXports Signature
                        </span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 26 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.1 }}
                        className="font-display text-[44px] sm:text-6xl lg:text-7xl leading-[0.98] tracking-tight text-[#FAF8F4]"
                    >
                        Anti-Tarnish
                        <br />
                        <span className="italic font-normal text-[#FAF8F4]">
                            Jewelry Wholesale
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 26 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="mt-4 text-sm sm:text-base leading-relaxed text-[#FAF8F4]/75 max-w-md"
                    >
                        Timeless shine. Engineered to last.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 26 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.25 }}
                        className="mt-8 flex flex-wrap items-center gap-3.5"
                    >
                        <Link
                            to="/store"
                            className="group inline-flex items-center justify-center gap-3 px-6 sm:px-7 py-3.5 rounded-full border border-[#FAF8F4]/40 bg-[#0F0C09]/60 backdrop-blur-sm text-[#FAF8F4] font-semibold text-[10px] sm:text-[11px] tracking-[0.2em] uppercase whitespace-nowrap hover:bg-[#FAF8F4] hover:text-[#171717] transition-all duration-300"
                        >
                            <span>Explore Collection</span>
                            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                        </Link>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default LuxuryHero;