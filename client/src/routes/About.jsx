import ShopifyTrustSection from "../components/common/ShopifyTrustSection";

export default function About() {
  return (
    <main className="bg-[#FAF8F4] text-[#171717] min-h-screen">
      {/* ... (First section) ... */}
      <section className="relative py-24 lg:py-32 overflow-hidden border-b border-black/5">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
            {/* Left side: Strategic Imagery - Hidden on Mobile */}
            <div className="hidden lg:block lg:w-1/2 relative group">
              <div className="absolute -inset-4 bg-primary-gold/5 rounded-sm -rotate-2 group-hover:rotate-0 transition-transform duration-700"></div>
              <div className="relative overflow-hidden rounded-sm shadow-2xl">
                <img
                  src="/images/web/transport-logistics-img.jpg"
                  alt="Global Logistics Excellence"
                  className="w-full h-[500px] lg:h-[650px] object-cover transition-transform duration-1000 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              </div>

              {/* Floating Badge */}
              <div className="absolute -bottom-8 -right-8 bg-primary-gold text-white p-8 rounded-sm shadow-2xl hidden lg:block animate-float">
                <p className="text-3xl font-display font-bold">12+</p>
                <p className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-80">Years of trust</p>
              </div>
            </div>

            {/* Right side: Manifesto */}
            <div className="w-full lg:w-1/2 space-y-12">
              <div className="space-y-6">
                <span className="text-[10px] font-bold tracking-[0.4em] text-[#B69A65] uppercase">About Us</span>
                <h1 className="font-display text-4xl lg:text-6xl text-[#171717] leading-tight">
                  Built Around <br />
                  <span className="italic font-normal">Lasting Elegance.</span>
                </h1>
                <div className="w-16 h-0.5 bg-[#B69A65]"></div>
              </div>

              <div className="space-y-6 text-charcoal/70 font-body text-sm lg:text-base leading-relaxed">
                <p>
                  At <span className="text-deep-black font-bold">ChinaXports</span>, we specialize in sourcing high-quality products
                  directly from China and delivering them to customers across the
                  globe with a seamless door-to-door service. Our mission is to
                  simplify international trade by providing reliable, transparent,
                  and cost-effective solutions for businesses and individuals.
                </p>

                <p>
                  With strong networks and partnerships across China, we ensure
                  that every product is carefully sourced, inspected, and shipped
                  with the highest standards of quality control. From small
                  packages to bulk consignments, our dedicated team handles every
                  step of the process—including product sourcing, consolidation,
                  and last-mile delivery.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-[#171717]/10">
                <div className="space-y-1">
                  <p className="font-display text-3xl lg:text-4xl text-[#171717] font-semibold">10K+</p>
                  <p className="text-xs text-[#171717]/60">Happy Clients</p>
                </div>
                <div className="space-y-1">
                  <p className="font-display text-3xl lg:text-4xl text-[#171717] font-semibold">50+</p>
                  <p className="text-xs text-[#171717]/60">Countries Served</p>
                </div>
              </div>

              <div className="pt-2 space-y-1">
                <h4 className="font-display text-xl text-[#171717]">Our Commitment</h4>
                <p className="text-xs text-[#171717]/60 tracking-wide">Quality. Trust. Growth.</p>
              </div>

              <div className="pt-8">
                <a
                  href="https://wa.me/919747758555"
                  className="btn-gold group"
                >
                  <span>Connect with an expert</span>
                  <i className="bi bi-whatsapp transition-transform group-hover:scale-125"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy / Values Section */}
      <ShopifyTrustSection />
    </main>
  );
}
