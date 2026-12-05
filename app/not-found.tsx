import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass, Calculator, BookOpen, ArrowUpRight } from "lucide-react";
import LandingNavbar from "./components/landing/LandingNavbar";
import Footer from "./components/Footer";
import "./components/landing/landing.css";

const QUICK_DESTINATIONS = [
  {
    title: "Study in Germany",
    desc: "Step-by-step guides for APS, blocked accounts, and student visas.",
    href: "/study",
    icon: BookOpen,
  },
  {
    title: "Free Calculators",
    desc: "Bavarian grade converter, ECTS credits, and blocked account tools.",
    href: "/tools",
    icon: Calculator,
  },
  {
    title: "Course Explorer",
    desc: "Browse 400+ English-taught public university programs in Germany.",
    href: "/courses",
    icon: Compass,
  },
];

export default function NotFound() {
  return (
    <div className="lp min-h-screen flex flex-col bg-[#f4f1ea] text-[#16161a] selection:bg-[#e63946] selection:text-white">
      <LandingNavbar />

      <main className="flex-1 flex items-center justify-center pt-28 sm:pt-32 pb-16 sm:pb-24 relative overflow-hidden">
        {/* Subtle Editorial 404 Watermark */}
        <div
          aria-hidden="true"
          className="lp-serif pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[clamp(8rem,26vw,18rem)] leading-none font-normal text-[#16161a]/[0.035] tracking-tighter"
        >
          404
        </div>

        <div className="lp-container relative z-10 max-w-4xl">
          <div className="rounded-3xl border border-[#e5e0d3] bg-[#faf8f3]/95 backdrop-blur-xs p-6 sm:p-10 md:p-12 shadow-[0_24px_60px_-20px_rgba(22,22,26,0.08)] relative overflow-hidden">
            {/* German Tricolor Top Hairline */}
            <div className="absolute top-0 left-0 right-0 h-1 flex">
              <div className="flex-1 bg-[#16161a]" />
              <div className="flex-1 bg-[#9e2a2b]" />
              <div className="flex-1 bg-[#d4a373]" />
            </div>

            <div className="text-center max-w-xl mx-auto space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#dcd7cb] bg-[#f4f1ea] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#9e2a2b]">
                <span>Error 404</span>
                <span className="text-[#9a958c]">·</span>
                <span className="text-[#5e5b54]">Page Not Found</span>
              </div>

              <h1 className="lp-serif text-3xl sm:text-5xl font-normal tracking-tight text-[#16161a] leading-[1.12]">
                This route isn&apos;t on our{" "}
                <em className="lp-script text-[#9e2a2b]">map.</em>
              </h1>

              <p className="text-sm sm:text-base text-[#5e5b54] leading-relaxed">
                The page you&apos;re looking for may have been moved, renamed, or doesn&apos;t exist. Head back home or jump into our German university guides and tools below.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <Link href="/" className="lp-btn lp-btn--dark w-full sm:w-auto">
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  <span>Back to Home</span>
                </Link>
                <Link href="/courses" className="lp-btn lp-btn--ghost-dark w-full sm:w-auto">
                  <span>Explore 400+ Courses</span>
                </Link>
              </div>
            </div>

            {/* Helpful Quick Links */}
            <div className="mt-10 pt-8 border-t border-[#e5e0d3] grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
              {QUICK_DESTINATIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group rounded-2xl border border-[#e5e0d3] bg-white p-4 sm:p-5 text-left transition-all hover:border-[#16161a] hover:shadow-sm flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded-xl bg-[#f4f1ea] border border-[#e5e0d3] flex items-center justify-center text-[#16161a] group-hover:bg-[#16161a] group-hover:text-white transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#9a958c] group-hover:text-[#9e2a2b] transition-colors" />
                      </div>
                      <h2 className="text-sm font-bold text-[#16161a]">{item.title}</h2>
                      <p className="text-xs text-[#5e5b54] leading-relaxed">{item.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
