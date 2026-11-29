import React from "react";
import { Link } from "react-router-dom";
import { Globe, Plane, ShieldCheck, Clock, ArrowRight } from "lucide-react";

export default function Shipping() {
  const highlights = [
    {
      icon: <Clock size={22} />,
      title: "48–72h Dispatch",
      desc: "In-stock wholesale collections undergo multi-stage inspection and ship within 2–3 business days.",
    },
    {
      icon: <Plane size={22} />,
      title: "Express Air Freight",
      desc: "Door-to-door global delivery in 5–9 business days via DHL, FedEx, and dedicated air cargo lines.",
    },
    {
      icon: <ShieldCheck size={22} />,
      title: "Customs & Export Docs",
      desc: "Complete commercial invoices, packing lists, and HS-coded export documentation handled for you.",
    },
    {
      icon: <Globe size={22} />,
      title: "Worldwide Coverage",
      desc: "Serving retail boutiques and distributors across India, UAE, UK, USA, Europe, and Australia.",
    },
  ];

  return (
    <main className="bg-[#FAF8F4] text-[#171717] min-h-screen pt-28 lg:pt-36 pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl space-y-16">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#B69A65]">
            Global Logistics
          </span>
          <h1 className="font-display text-4xl lg:text-6xl text-[#171717]">
            Shipping & <span className="italic font-normal">Delivery</span>
          </h1>
          <p className="text-sm text-[#171717]/65 leading-relaxed">
            Seamless, insured door-to-door wholesale logistics from our manufacturing hub to your retail storefront.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#171717]/[0.06] rounded-2xl p-6 space-y-3 shadow-sm"
            >
              <div className="w-11 h-11 rounded-xl bg-[#F0EBE3] text-[#B69A65] flex items-center justify-center">
                {item.icon}
              </div>
              <h3 className="font-display text-xl text-[#171717]">{item.title}</h3>
              <p className="text-xs text-[#171717]/65 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#F0EBE3] border border-[#171717]/[0.06] rounded-3xl p-8 lg:p-12 space-y-6">
          <h2 className="font-display text-3xl text-[#171717]">Packaging & Inspection Protocol</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#171717]/75 leading-relaxed">
            <p>
              Every piece is individually sealed in anti-tarnish protective sleeves, cushioned in export-grade cartons, and checked against your order manifest before dispatch.
            </p>
            <p>
              Tracking numbers and airway bills are shared via WhatsApp and email immediately upon handover so you can monitor your consignment in real time.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/store"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#171717] text-white text-[10px] font-bold uppercase tracking-[0.25em] hover:bg-[#B69A65] transition-all"
            >
              Explore Wholesale Store
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
