import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, MessageCircle } from "lucide-react";

const faqs = [
  {
    q: "What makes ChinaXports anti-tarnish 18K PVD jewellery different?",
    a: "Our 18K PVD pieces are vacuum-plated over 316L surgical-grade stainless steel, making them waterproof, sweat-resistant, hypoallergenic, and designed to retain their lustre for everyday luxury wear.",
  },
  {
    q: "What is the Minimum Order Quantity (MOQ) for wholesale?",
    a: "Standard wholesale orders are structured per collection with flexible MOQs shown on each product card and detail page. You can mix designs within the same collection to build your order.",
  },
  {
    q: "How long does international shipping and customs clearance take?",
    a: "In-stock wholesale consignments are inspected and dispatched within 48–72 hours. Express air freight typically delivers worldwide in 5–9 business days with full customs documentation.",
  },
  {
    q: "What payment methods are accepted at checkout?",
    a: "You can pay instantly via Razorpay (UPI, GPay, PhonePe, Paytm, Credit/Debit Cards, NetBanking) or submit a direct bank/QR transfer with verification.",
  },
  {
    q: "Do you offer custom branding or private-label packaging?",
    a: "Yes. Approved distributor and wholesale partners can request custom logo engraving, velvet pouches, and export-ready retail boxes. Contact our wholesale desk for lead times.",
  },
  {
    q: "How do you handle damaged or defective pieces?",
    a: "Every shipment passes multi-layer quality inspection prior to dispatch. In the rare event of transit damage, share an unboxing video within 48 hours of delivery for immediate replacement credit.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <main className="bg-[#FAF8F4] text-[#171717] min-h-screen pt-28 lg:pt-36 pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl space-y-12">
        <div className="text-center space-y-4">
          <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#B69A65]">
            Trade Concierge
          </span>
          <h1 className="font-display text-4xl lg:text-6xl text-[#171717]">
            Frequently Asked <span className="italic font-normal">Questions</span>
          </h1>
          <p className="text-sm text-[#171717]/65 max-w-xl mx-auto leading-relaxed">
            Everything you need to know about our 18K PVD anti-tarnish craftsmanship, wholesale orders, and global dispatch.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-white border border-[#171717]/[0.07] rounded-2xl overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-lg sm:text-xl text-[#171717] font-medium">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-[#B69A65] transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm text-[#171717]/70 leading-relaxed border-t border-[#171717]/[0.04]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="bg-[#F0EBE3] border border-[#171717]/[0.06] rounded-3xl p-8 text-center space-y-4">
          <h2 className="font-display text-2xl text-[#171717]">Still have a wholesale question?</h2>
          <p className="text-xs text-[#171717]/65 max-w-md mx-auto">
            Our sourcing specialists respond within 30 minutes on WhatsApp and email.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="https://wa.me/919747758555"
              target="_blank"
              rel="noreferrer"
              className="px-7 py-3.5 rounded-full bg-[#171717] text-white text-[10px] font-bold uppercase tracking-[0.25em] hover:bg-[#B69A65] transition-all inline-flex items-center gap-2"
            >
              <MessageCircle size={14} />
              WhatsApp Desk
            </a>
            <Link
              to="/contact"
              className="px-7 py-3.5 rounded-full border border-[#171717]/20 text-[#171717] text-[10px] font-bold uppercase tracking-[0.25em] hover:border-[#171717] transition-all"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
