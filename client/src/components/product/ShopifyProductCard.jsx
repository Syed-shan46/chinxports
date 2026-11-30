import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { convertToINR } from "../../utils/priceUtils";
import { getSafeImageUrl } from "../../utils/imageUtils";
import { Plus, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ShopifyProductCard({ product, darkTheme = false }) {
    const { add, cart, setIsDrawerOpen } = useCart();
    const [isAdding, setIsAdding] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    
    const isInCart = cart.some(item => item.productId === product._id);
    const priceINR = convertToINR(product.price);
    const moq = Number(product?.minQty) > 1 ? Number(product.minQty) : 6;

    // Premium B2B Feature Suite: Deterministic dynamic labeling
    const getDeterministicIndex = (str, max) => {
        if (!str) return 0;
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        return Math.abs(hash) % max;
    };

    const premiumBadges = ["Export Ready", "Wholesale Favorite", "Premium Finish", "Anti-Tarnish", "New Arrival", "Bestseller"];
    const wholesaleMsgs = ["Available for wholesale production", "MOQ Supported", "Export Packaging Ready", "Bulk Orders Available", "Corporate Direct Pricing"];

    const badgeIndex = getDeterministicIndex(product._id, premiumBadges.length);
    const msgIndex = getDeterministicIndex(product._id + "b2b", wholesaleMsgs.length);

    const activeBadge = premiumBadges[badgeIndex];
    const activeMsg = wholesaleMsgs[msgIndex];

    const handleCartClick = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isInCart) {
            add(product, moq, priceINR);
        }
        setIsDrawerOpen(true);
    };

    return (
        <div className={`group relative flex flex-col h-full transition-all duration-700 ease-[cubic-bezier(0.2,0,0,1)] rounded-2xl p-2 sm:p-2.5 border
            ${darkTheme ? 'bg-transparent border-white/10' : 'bg-[#FAF8F4] border-[#171717]/[0.06] hover:border-[#B69A65]/40 hover:shadow-[0_18px_40px_rgba(23,23,23,0.06)]'}`}>
            {/* Image Section */}
            <Link
                to={`/products/product-details/${product._id}`}
                className={`relative aspect-square block overflow-hidden rounded-xl 
                    ${darkTheme ? 'bg-[#171717] border border-white/5' : 'bg-[#F0EBE3]'}`}
            >
                <img
                    src={getSafeImageUrl(product.imageUrl)}
                    alt={product.productName}
                    className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                    loading="lazy"
                />

                {/* Minimalist Quick Add (Desktop Only) */}
                <div className="absolute top-4 right-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 hidden lg:block">
                    <button
                        onClick={handleCartClick}
                        disabled={isAdding || showSuccess}
                        className={`w-9 h-9 flex items-center justify-center rounded-full shadow-lg backdrop-blur-md transition-all duration-300 ${
                            isAdding || showSuccess ? 'bg-primary-gold text-white' : 
                            isInCart ? 'bg-matte-black text-white' : 
                            darkTheme ? 'bg-white/10 text-white hover:bg-white hover:text-black' : 'bg-white/80 text-matte-black hover:bg-matte-black hover:text-white'
                        }`}
                    >
                        <AnimatePresence mode="wait">
                            {isAdding ? (
                                <motion.div
                                    key="loader"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 1.5, opacity: 0 }}
                                >
                                    <Loader2 size={16} className="animate-spin" />
                                </motion.div>
                            ) : (showSuccess || isInCart) ? (
                                <motion.div
                                    key="check"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                >
                                    <Check size={16} strokeWidth={3} />
                                </motion.div>
                            ) : (
                                <motion.div key="plus">
                                    <Plus size={16} strokeWidth={2} />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </button>
                </div>

                {/* Premium B2B Status Badge */}
                <div className="absolute top-4 left-4">
                    <span className="px-2.5 py-1 bg-white/80 backdrop-blur-md border border-black/[0.03] text-matte-black text-[7px] font-bold uppercase tracking-widest rounded-full shadow-sm flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-primary-gold animate-pulse" />
                        {activeBadge}
                    </span>
                </div>
            </Link>

            {/* Content Area */}
            <div className="pt-4 flex flex-col flex-grow">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className={`text-[8px] font-bold uppercase tracking-[0.2em] truncate ${darkTheme ? 'text-white/30' : 'text-charcoal/30'}`}>
                        {product.subCategory?.name 
                          ? product.subCategory.name.charAt(0).toUpperCase() + product.subCategory.name.slice(1)
                          : "Premium Collection"}
                    </span>
                    <span className="text-[7px] font-bold text-primary-gold px-2 py-0.5 border border-primary-gold/20 rounded-full uppercase tracking-widest shrink-0 whitespace-nowrap">
                        MOQ {moq}
                    </span>
                </div>

                <Link
                    to={`/products/product-details/${product._id}`}
                    className="group-hover:text-primary-gold transition-colors"
                >
                    <h3 className={`font-display text-[15px] lg:text-[17px] font-medium leading-[1.2] mb-3 line-clamp-1 
                        ${darkTheme ? 'text-white' : 'text-matte-black'}`}>
                        {product.productName || "Untitled Piece"}
                    </h3>
                </Link>

                {/* Bottom Row - Minimal Price + Solid Black Pill CTA */}
                <div className="mt-auto pt-2.5 space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                        <span className={`text-[13px] font-bold ${darkTheme ? 'text-white' : 'text-[#171717]'}`}>
                            {!product.price ? "Inquiry" : `₹${priceINR.toLocaleString()}`}
                        </span>
                        <span className={`text-[10px] ${darkTheme ? 'text-white/50' : 'text-[#171717]/45'}`}>
                            (MOQ {moq})
                        </span>
                    </div>

                    <button
                        onClick={handleCartClick}
                        disabled={isAdding || showSuccess}
                        className={`
                            w-full h-9 flex items-center justify-center rounded-full transition-all duration-300 text-[10px] font-bold uppercase tracking-[0.18em]
                            ${(isAdding || showSuccess)
                                ? 'bg-[#B69A65] text-white cursor-wait'
                                : isInCart
                                    ? 'bg-[#B69A65] text-[#171717]'
                                    : darkTheme
                                        ? 'bg-white text-[#171717] hover:bg-[#B69A65]'
                                        : 'bg-[#171717] text-white hover:bg-[#B69A65] hover:text-[#171717]'
                            }
                        `}
                    >
                        <AnimatePresence mode="wait">
                            {isAdding ? (
                                <motion.div
                                    key="loader-btn"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 1.5, opacity: 0 }}
                                >
                                    <Loader2 size={14} className="animate-spin" />
                                </motion.div>
                            ) : (showSuccess || isInCart) ? (
                                <motion.span
                                    key="check-btn"
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="inline-flex items-center gap-1.5"
                                >
                                    <Check size={13} strokeWidth={3} />
                                    Added
                                </motion.span>
                            ) : (
                                <motion.span
                                    key="add-btn"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                >
                                    Add to Bag
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </div>
        </div>
    );
}
