import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Heart, ShoppingBag, Menu, X, ArrowRight, TrendingUp, User, ChevronDown, LogOut, Package } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const LuxuryHeader = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const { setIsDrawerOpen, cart, setIsPartnerModalOpen } = useCart();
    const { user, logout } = useAuth();
    const accountMenuRef = useRef(null);
    const location = useLocation();
    const navigate = useNavigate();

    const handleSearchSubmit = (q) => {
        if (!q || !q.trim()) return;
        setSearchOpen(false);
        navigate(`/store?search=${encodeURIComponent(q.trim())}`);
        setSearchQuery('');
    };

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setAccountMenuOpen(false);
    }, [location.pathname, location.search]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
                setAccountMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Disable body scroll when search is open
    useEffect(() => {
        if (searchOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [searchOpen]);

    const isLightPage = false; 
    const textColorClass = (isScrolled) ? 'text-matte-black' : (isLightPage ? 'text-matte-black' : 'text-soft-white');
    const logoColorClass = (isScrolled) ? 'text-matte-black' : (isLightPage ? 'text-matte-black' : 'text-soft-white');

    const navLinks = [
        { name: 'Collections', path: '/store?category=69c36d19eab4f288c1d04248' },
        { name: 'Wholesale', path: '/wholesale' },
        { name: 'Distributor', path: '/become-a-distributor' },
        { name: 'Manufacturing', path: '/services' },
        { name: 'Shipping', path: '/shipping' },
        { name: 'About', path: '/about' },
    ];

    const trendingSearches = [
        "18K Gold Bangles", "Bulk Watches", "Diamond Cut Necklaces", "Wholesale Rings", "Anti-Tarnish Series"
    ];

    return (
        <>
            <header
                className={`fixed top-0 left-0 w-full z-[100] transition-all duration-500 ${
                    isScrolled 
                    ? 'bg-[#0F0C09]/95 backdrop-blur-xl border-b border-white/10 py-3 shadow-lg' 
                    : 'bg-[#0F0C09]/90 backdrop-blur-md border-b border-white/5 py-3.5 lg:py-4'
                }`}
            >
                <div className="px-4 sm:px-6 lg:px-16 grid grid-cols-[1fr_auto_1fr] lg:flex items-center justify-between">
                    {/* Mobile Left: Menu */}
                    <div className="flex items-center lg:hidden">
                        <button 
                            className="text-[#FAF8F4] hover:text-[#C6A769] transition-colors p-1"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Open Menu"
                        >
                            <Menu size={20} strokeWidth={1.5} />
                        </button>
                    </div>

                    {/* Logo (Centered on Mobile, Left on Desktop) */}
                    <Link to="/" className="relative group flex flex-col items-center lg:items-start justify-self-center">
                        <span className="font-display text-[13px] sm:text-base lg:text-[18px] tracking-[0.2em] sm:tracking-[0.3em] uppercase font-medium text-[#FAF8F4] transition-all duration-300 group-hover:text-[#C6A769] whitespace-nowrap">
                            CHINAXPORTS
                        </span>
                    </Link>

                    {/* Center: Desktop Menu */}
                    <nav className="hidden xl:flex items-center gap-10">
                        {navLinks.map((link) => {
                            const isActive = location.pathname === link.path.split('?')[0];
                            const linkClass = isActive 
                                ? 'text-[#C6A769]' 
                                : 'text-[#FAF8F4]/75 hover:text-[#FAF8F4]';

                            return (
                                <Link 
                                    key={link.name} 
                                    to={link.path}
                                    className={`relative text-[10px] font-bold tracking-[0.25em] uppercase transition-all duration-300 group ${linkClass}`}
                                >
                                    {link.name}
                                    <span className={`absolute -bottom-1 left-0 h-[1px] bg-[#C6A769] transition-all duration-500 ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}`}></span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right: Icons */}
                    <div className="flex items-center justify-end gap-3.5 lg:gap-6">
                        <div className="flex items-center gap-3.5 lg:gap-5">
                            <button 
                                onClick={() => setSearchOpen(true)}
                                className="text-[#FAF8F4]/85 hover:text-[#C6A769] transition-all duration-300 p-1" 
                                aria-label="Search"
                            >
                                <Search size={18} strokeWidth={1.5} />
                            </button>
                            <button 
                                onClick={() => setIsDrawerOpen(true)}
                                className="text-[#FAF8F4]/85 hover:text-[#C6A769] transition-all duration-300 relative p-1"
                                aria-label="Shopping Bag"
                            >
                                <ShoppingBag size={18} strokeWidth={1.5} />
                                {cart.length > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 bg-[#C6A769] text-[#171717] text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center shadow-lg">
                                        {cart.length}
                                    </span>
                                )}
                            </button>

                            {/* Account / Login (Desktop Top Bar; Mobile uses Menu & Bottom Nav) */}
                            <div className="hidden lg:block">
                            {user ? (
                                <div className="relative" ref={accountMenuRef}>
                                    <button
                                        type="button"
                                        onClick={() => setAccountMenuOpen((prev) => !prev)}
                                        className={`flex items-center gap-2 py-1 pl-1.5 pr-2.5 rounded-full border transition-all duration-300 ${
                                            isScrolled || isLightPage
                                                ? 'border-black/10 text-matte-black hover:border-primary-gold'
                                                : 'border-white/20 text-soft-white hover:border-primary-gold'
                                        }`}
                                        aria-label="Account Menu"
                                    >
                                        {user.avatar ? (
                                            <img
                                                src={user.avatar}
                                                alt={user.name || 'Account'}
                                                className="w-6 h-6 rounded-full object-cover border border-primary-gold/40"
                                            />
                                        ) : (
                                            <span className="w-6 h-6 rounded-full bg-primary-gold/20 text-primary-gold text-[10px] font-bold flex items-center justify-center">
                                                {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                        <span className="hidden sm:flex flex-col text-left leading-tight max-w-[120px]">
                                            <span className="text-[10px] font-bold uppercase tracking-wider truncate">
                                                {user.name || user.email?.split('@')[0] || 'Account'}
                                            </span>
                                        </span>
                                        <ChevronDown size={13} className={`transition-transform duration-200 ${accountMenuOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {accountMenuOpen && (
                                        <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-black/[0.06] rounded-2xl shadow-2xl py-2 z-[120]">
                                            <div className="px-4 py-3 border-b border-black/5 space-y-0.5">
                                                <p className="text-xs font-bold text-matte-black truncate">{user.name || 'Wholesale Partner'}</p>
                                                <p className="text-[11px] text-charcoal/60 truncate">{user.email}</p>
                                                {(user.businessName || user.phone) && (
                                                    <p className="text-[10px] text-primary-gold font-medium truncate pt-0.5">
                                                        {[user.businessName, user.phone].filter(Boolean).join(' • ')}
                                                    </p>
                                                )}
                                            </div>
                                            <Link
                                                to="/account"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-matte-black hover:bg-off-white hover:text-primary-gold transition-colors"
                                            >
                                                <User size={14} />
                                                My Profile
                                            </Link>
                                            <Link
                                                to="/account?tab=orders"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-matte-black hover:bg-off-white hover:text-primary-gold transition-colors"
                                            >
                                                <Package size={14} />
                                                Order History
                                            </Link>
                                            <Link
                                                to="/cart"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-matte-black hover:bg-off-white hover:text-primary-gold transition-colors"
                                            >
                                                <ShoppingBag size={14} />
                                                My Cart {cart.length > 0 ? `(${cart.length})` : ''}
                                            </Link>
                                            <div className="border-t border-black/5 mt-1 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setAccountMenuOpen(false);
                                                        logout();
                                                    }}
                                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors text-left"
                                                >
                                                    <LogOut size={14} />
                                                    Sign Out
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <Link
                                    to="/account"
                                    className={`flex items-center gap-1.5 hover:text-primary-gold transition-all duration-300 ${
                                        isScrolled || isLightPage ? 'text-matte-black/80' : 'text-soft-white/80'
                                    }`}
                                    aria-label="Login"
                                >
                                    <User size={20} strokeWidth={1.3} />
                                    <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-[0.2em]">
                                        Login
                                    </span>
                                </Link>
                            )}
                            </div>
                        </div>
                        
                        <Link 
                            to="/become-a-distributor"
                            className="hidden md:flex items-center gap-2 group px-5 py-2 rounded-full border border-white/25 text-[#FAF8F4] text-[9px] font-bold tracking-widest uppercase hover:bg-[#FAF8F4] hover:text-[#171717] transition-all duration-300"
                        >
                            <span>Distributor</span>
                            <ArrowRight size={12} className="transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                </div>
            </header>

            {/* Premium Full-Screen Search Overlay */}
            <AnimatePresence>
                {searchOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[120] bg-white flex flex-col"
                    >
                        <div className="px-6 lg:px-16 py-6 flex items-center justify-between border-b border-black/5">
                            <span className="font-display text-lg tracking-[0.2em] uppercase font-bold text-matte-black">
                                SEARCH COLLECTIONS
                            </span>
                            <button 
                                onClick={() => setSearchOpen(false)} 
                                className="group flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] uppercase text-charcoal/40 hover:text-matte-black transition-colors"
                            >
                                <span>Close</span>
                                <X size={20} strokeWidth={1.5} className="group-hover:rotate-90 transition-transform duration-500" />
                            </button>
                        </div>

                        <div className="flex-1 flex flex-col items-center justify-start pt-20 px-6">
                            <div className="w-full max-w-4xl">
                                <div className="relative group">
                                    <Search className="absolute left-0 top-1/2 -translate-y-1/2 text-primary-gold/40 group-focus-within:text-primary-gold transition-colors" size={32} strokeWidth={1} />
                                    <input 
                                        autoFocus
                                        type="text"
                                        placeholder="Discover premium jewelry..."
                                        className="w-full bg-transparent border-b-[0.5px] border-black/10 focus:border-primary-gold py-8 pl-14 pr-4 text-3xl md:text-5xl font-display italic outline-none text-matte-black placeholder:text-black/5 transition-all duration-700"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleSearchSubmit(searchQuery);
                                        }}
                                    />
                                </div>

                                <div className="mt-16">
                                    <div className="flex items-center gap-3 mb-8">
                                        <TrendingUp size={16} className="text-primary-gold" />
                                        <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-charcoal/30">Trending Now</span>
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        {trendingSearches.map((tag) => (
                                            <button 
                                                key={tag}
                                                className="px-6 py-3 rounded-full border border-black/5 hover:border-primary-gold hover:text-primary-gold text-[11px] font-medium tracking-wide transition-all duration-300 bg-off-white hover:bg-white"
                                                onClick={() => handleSearchSubmit(tag)}
                                            >
                                                {tag}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Search Results Preview Area (Optional) */}
                        <div className="h-24 bg-[#fafafa] border-t border-black/5 flex items-center justify-center">
                            <p className="text-[9px] font-bold tracking-[0.4em] uppercase text-charcoal/20">Enter a keyword to explore the vault</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mobile Menu Sidebar */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            onClick={() => setMobileMenuOpen(false)}
                            className="fixed inset-0 z-[109] bg-black/50 backdrop-blur-sm"
                        />
                        <motion.aside
                            initial={{ x: '-100%' }}
                            animate={{ x: '0%' }}
                            exit={{ x: '-100%' }}
                            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
                            className="fixed top-0 left-0 bottom-0 w-[86vw] max-w-[360px] z-[110] bg-[#FAF8F4] flex flex-col shadow-2xl overflow-y-auto"
                        >
                        <div className="px-6 py-6 flex items-center justify-between border-b border-black/5">
                            <Link to="/" className="flex flex-col" onClick={() => setMobileMenuOpen(false)}>
                                <span className="font-display text-lg tracking-[0.3em] uppercase font-bold text-matte-black">
                                    CHINAXPORTS
                                </span>
                            </Link>
                            <button onClick={() => setMobileMenuOpen(false)} className="text-matte-black p-2 border border-black/5 rounded-full">
                                <X size={24} />
                            </button>
                        </div>

                        <nav className="flex-1 px-8 py-12 flex flex-col gap-10">
                            {navLinks.map((link, idx) => (
                                <motion.div
                                    key={link.name}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    <Link 
                                        to={link.path}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="text-4xl font-display text-matte-black hover:text-primary-gold transition-colors block italic"
                                    >
                                        {link.name}
                                    </Link>
                                </motion.div>
                            ))}
                            
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="mt-auto pb-12 space-y-3"
                            >
                                {user ? (
                                    <div className="p-4 rounded-2xl bg-off-white border border-black/5 space-y-3">
                                        <div className="flex items-center gap-3">
                                            {user.avatar ? (
                                                <img src={user.avatar} alt={user.name || 'User'} className="w-10 h-10 rounded-full object-cover border border-primary-gold/40" />
                                            ) : (
                                                <span className="w-10 h-10 rounded-full bg-primary-gold/20 text-primary-gold text-sm font-bold flex items-center justify-center">
                                                    {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                                                </span>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold text-matte-black truncate">{user.name || 'Wholesale Partner'}</p>
                                                <p className="text-xs text-charcoal/60 truncate">{user.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Link
                                                to="/account"
                                                onClick={() => setMobileMenuOpen(false)}
                                                className="flex-1 py-2.5 rounded-full bg-matte-black text-white text-center text-[10px] font-bold uppercase tracking-widest"
                                            >
                                                My Profile
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setMobileMenuOpen(false);
                                                    logout();
                                                }}
                                                className="px-5 py-2.5 rounded-full border border-red-200 text-red-600 text-[10px] font-bold uppercase tracking-widest"
                                            >
                                                Sign Out
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <Link
                                        to="/account"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="w-full h-12 border border-black/15 text-matte-black rounded-full flex items-center justify-center gap-2 text-xs font-bold tracking-widest uppercase hover:border-matte-black transition-all"
                                    >
                                        <User size={16} />
                                        <span>Login / Sign Up</span>
                                    </Link>
                                )}

                                <Link 
                                    to="/become-a-distributor"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="w-full h-14 bg-matte-black text-white rounded-full flex items-center justify-center gap-3 text-xs font-bold tracking-widest uppercase hover:bg-primary-gold hover:text-matte-black transition-all shadow-2xl"
                                >
                                    <span>Become a Distributor</span>
                                    <ArrowRight size={16} />
                                </Link>
                            </motion.div>
                        </nav>
                    </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default LuxuryHeader;
