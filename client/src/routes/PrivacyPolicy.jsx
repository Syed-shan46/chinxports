import React from "react";

export default function PrivacyPolicy() {
  return (
    <main className="bg-[#FAF8F4] text-[#171717] min-h-screen pt-28 lg:pt-36 pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl space-y-10">
        <div className="space-y-3 border-b border-[#171717]/10 pb-8">
          <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#B69A65]">
            Legal & Compliance
          </span>
          <h1 className="font-display text-4xl lg:text-5xl text-[#171717]">
            Privacy <span className="italic font-normal">Policy</span>
          </h1>
          <p className="text-xs text-[#171717]/50">Last updated: November 2026</p>
        </div>

        <div className="space-y-8 text-sm text-[#171717]/75 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-display text-2xl text-[#171717]">1. Information We Collect</h2>
            <p>
              When you sign in, submit a wholesale enquiry, or place an order on ChinaXports, we collect your name, email address, phone/WhatsApp number, business name, and shipping address strictly to fulfill your orders and provide trade support.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-[#171717]">2. Payment Security</h2>
            <p>
              Online payments are processed securely through Razorpay using encrypted connections. ChinaXports does not store your credit/debit card numbers, UPI PINs, or netbanking credentials on our servers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-[#171717]">3. How We Use Your Data</h2>
            <p>
              Your details are used solely for order verification, dispatch updates, customs documentation, and wholesale account management. We never sell or rent your personal or business information to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-2xl text-[#171717]">4. Contact</h2>
            <p>
              For data access or deletion requests, email{" "}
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
