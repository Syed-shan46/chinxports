import React from "react";

export default function Terms() {
  return (
    <main className="bg-[#FAF8F4] text-[#171717] min-h-screen pt-28 lg:pt-36 pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl space-y-10">
        <div className="space-y-3 border-b border-[#171717]/10 pb-8">
          <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#B69A65]">
            Trade Terms
          </span>
          <h1 className="font-display text-4xl lg:text-5xl text-[#171717]">
            Terms & <span className="italic font-normal">Conditions</span>
          </h1>
          <p className="text-xs text-[#171717]/50">Last updated: November 2026</p>
        </div>

        <div className="space-y-8 text-sm text-[#171717]/75 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-2xl text-[#171717]">1. Wholesale Orders & Pricing</h2>
            <p>
              All prices displayed on ChinaXports are wholesale trade rates. Minimum Order Quantities (MOQ) apply per product or collection as specified at checkout.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-[#171717]">2. Order Confirmation & Dispatch</h2>
            <p>
              Orders are confirmed upon successful payment verification via Razorpay or approved manual transfer. Standard inspection and dispatch take 48–72 business hours for ready inventory.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-[#171717]">3. Quality & Claims</h2>
            <p>
              Any transit discrepancy or manufacturing defect must be reported with an unedited unboxing video within 48 hours of delivery for replacement or credit resolution.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-[#171717]">4. Contact</h2>
            <p>
              Questions regarding these terms can be directed to{" "}
              <a href="mailto:chinaxports012@gmail.com" className="text-[#B69A65] underline">
                chinaxports012@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
