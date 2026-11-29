import React, { useState } from "react";
import { Mail, MessageCircle, ArrowRight, CheckCircle2 } from "lucide-react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    const subject = encodeURIComponent(`ChinaXports Inquiry from ${form.name}`);
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`);
    window.location.href = `mailto:chinaxports012@gmail.com?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <main className="bg-[#FAF8F4] text-[#171717] min-h-screen pt-28 lg:pt-36 pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-xl space-y-10">
        <div className="space-y-3">
          <span className="text-[10px] font-bold tracking-[0.35em] text-[#B69A65] uppercase block">
            Contact Us
          </span>
          <h1 className="font-display text-4xl sm:text-5xl text-[#171717] tracking-tight">
            Let&apos;s Grow <span className="italic font-normal">Together</span>
          </h1>
          <p className="text-sm text-[#171717]/65 leading-relaxed">
            Send us a message and our wholesale desk will get back to you shortly.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#171717]/[0.06] rounded-[28px] p-6 sm:p-8 shadow-sm space-y-4"
        >
          <input
            type="text"
            required
            placeholder="Your Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-[#FAF8F4] border border-[#171717]/10 rounded-xl px-4 py-3.5 text-sm text-[#171717] placeholder:text-[#171717]/40 focus:outline-none focus:border-[#B69A65]"
          />
          <input
            type="email"
            required
            placeholder="Business Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full bg-[#FAF8F4] border border-[#171717]/10 rounded-xl px-4 py-3.5 text-sm text-[#171717] placeholder:text-[#171717]/40 focus:outline-none focus:border-[#B69A65]"
          />
          <textarea
            rows={4}
            required
            placeholder="Message"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full bg-[#FAF8F4] border border-[#171717]/10 rounded-xl px-4 py-3.5 text-sm text-[#171717] placeholder:text-[#171717]/40 focus:outline-none focus:border-[#B69A65]"
          />

          {sent && (
            <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 size={15} />
              Opening your email client to send the message.
            </div>
          )}

          <button
            type="submit"
            className="w-full h-13 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#B69A65] hover:text-[#171717] transition-all flex items-center justify-center gap-2"
          >
            Send Message
            <ArrowRight size={14} />
          </button>
        </form>

        <div className="space-y-4 pt-2">
          <a
            href="https://wa.me/919747758555"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-4 rounded-2xl bg-[#F0EBE3]/70 border border-[#171717]/[0.05] hover:border-[#B69A65] transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#171717]">
              <MessageCircle size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#171717]">WhatsApp</p>
              <p className="text-xs text-[#171717]/65">+91 97477 58555</p>
            </div>
          </a>

          <a
            href="mailto:chinaxports012@gmail.com"
            className="flex items-center gap-4 p-4 rounded-2xl bg-[#F0EBE3]/70 border border-[#171717]/[0.05] hover:border-[#B69A65] transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#171717]">
              <Mail size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#171717]">Email</p>
              <p className="text-xs text-[#171717]/65">chinaxports012@gmail.com</p>
            </div>
          </a>
        </div>
      </div>
    </main>
  );
}
