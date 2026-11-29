import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <main className="bg-[#FAF8F4] text-[#171717] min-h-[75vh] flex items-center justify-center px-4 pt-28 pb-20">
      <div className="text-center max-w-md space-y-6">
        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#B69A65]">
          404 • Page Not Found
        </span>
        <h1 className="font-display text-5xl sm:text-6xl text-[#171717] italic">
          Lost in the <span className="not-italic font-normal">Vault</span>
        </h1>
        <p className="text-sm text-[#171717]/60 leading-relaxed">
          The page you are looking for has moved or does not exist. Explore our anti-tarnish 18K PVD wholesale collections instead.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="px-7 py-3.5 rounded-full bg-[#171717] text-white text-[10px] font-bold uppercase tracking-[0.25em] hover:bg-[#B69A65] transition-all inline-flex items-center gap-2"
          >
            Back to Home
            <ArrowRight size={14} />
          </Link>
          <Link
            to="/store"
            className="px-7 py-3.5 rounded-full border border-[#171717]/20 text-[#171717] text-[10px] font-bold uppercase tracking-[0.25em] hover:border-[#171717] transition-all"
          >
            Browse Store
          </Link>
        </div>
      </div>
    </main>
  );
}
