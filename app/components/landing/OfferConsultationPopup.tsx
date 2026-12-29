"use client";

import { advisorWhatsAppUrl } from "@/lib/advisorWhatsApp";
import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import {
  X,
  CheckCircle2,
  Calendar,
  GraduationCap,
  User,
  Phone,
  ChevronDown,
  ShieldCheck,
  Check,
  Loader2,
  PhoneCall,
  MessageCircle,
} from "lucide-react";

const COUNTRY_CODES = [
  { code: "+91", flag: "🇮🇳", name: "India" },
  { code: "+49", flag: "🇩🇪", name: "Germany" },
  { code: "+971", flag: "🇦🇪", name: "UAE" },
  { code: "+1", flag: "🇺🇸", name: "USA / Canada" },
  { code: "+44", flag: "🇬🇧", name: "UK" },
  { code: "+977", flag: "🇳🇵", name: "Nepal" },
  { code: "+880", flag: "🇧🇩", name: "Bangladesh" },
  { code: "+966", flag: "🇸🇦", name: "Saudi Arabia" },
  { code: "+65", flag: "🇸🇬", name: "Singapore" },
  { code: "+61", flag: "🇦🇺", name: "Australia" },
];

const INTAKE_OPTIONS = [
  "Winter Intake 2025/26",
  "Winter Semester 2026 (Sep/Oct 2026)",
  "Summer Intake 2026",
  "Summer Semester 2027 (Mar/Apr 2027)",
  "Exploring Options / Undecided",
];

export default function OfferConsultationPopup({ disableAutoTrigger = false }: { disableAutoTrigger?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form inputs
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState(COUNTRY_CODES[0]);
  const [intake, setIntake] = useState(INTAKE_OPTIONS[0]);

  // Dropdown states
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // ALWAYS listen to explicit button clicks from hero, navbar, or CTA
    const handleCustomOpen = () => {
      setSubmitted(false);
      setIsOpen(true);
    };
    window.addEventListener("open-offer-modal", handleCustomOpen);

    // Auto-trigger on scroll ONLY if not dismissed in this session
    const isDismissed = sessionStorage.getItem("eb_offer_popup_dismissed");
    let triggered = false;

    const triggerPopup = () => {
      if (triggered) return;
      triggered = true;
      setIsOpen(true);
      window.removeEventListener("scroll", handleScroll);
    };

    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      if (scrollY > 260) {
        triggerPopup();
      }
    };

    if (!isDismissed && !disableAutoTrigger) {
      window.addEventListener("scroll", handleScroll, { passive: true });
      handleScroll();
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("open-offer-modal", handleCustomOpen);
    };
  }, [disableAutoTrigger]);

  // Lock scroll while modal is active & listen to click-outside
  useEffect(() => {
    if (!isOpen) return;

    const lenis = (window as any).__lpLenis;
    if (lenis) lenis.stop();

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleDismiss();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      if (lenis) lenis.start();
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleDismiss = () => {
    setIsOpen(false);
    sessionStorage.setItem("eb_offer_popup_dismissed", "true");
  };

  const toggleDropdown = (key: string) => {
    setActiveDropdown((prev) => (prev === key ? null : key));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api/backend";
      const res = await fetch(`${apiUrl}/consultations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: `${countryCode.code} ${phone.trim()}`,
          intake,
          source: "landing_offer_consultation_popup",
          metadata: {
            countryCode: countryCode.code,
            submittedAt: new Date().toISOString(),
          },
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          Array.isArray(errData?.message)
            ? errData.message.join(", ")
            : errData?.message || "Unable to submit right now. Please try again."
        );
      }

      setSubmitted(true);
      sessionStorage.setItem("eb_offer_popup_dismissed", "true");
    } catch (err: any) {
      setErrorMsg(err?.message || "Unable to submit right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setName("");
    setPhone("");
    setSubmitted(false);
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Plan your Germany journey with alumni of top universities"
      className="fixed inset-0 z-[120] flex items-center justify-center p-2.5 xs:p-4 sm:p-6 overflow-y-auto overscroll-y-contain bg-black/60 backdrop-blur-xs transition-all duration-300 animate-in fade-in"
    >
      {/* Click outside backdrop */}
      <div
        className="fixed inset-0 -z-10"
        onClick={handleDismiss}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div
        ref={modalRef}
        className="relative my-auto w-full max-w-[500px] max-h-[90dvh] flex flex-col overflow-y-auto overflow-x-hidden rounded-[26px] xs:rounded-[30px] sm:rounded-[36px] border border-[#ece6d9] bg-[#fbf8f3] text-[#16161a] shadow-[0_24px_70px_-12px_rgba(22,22,26,0.3)] transition-all animate-in zoom-in-95 duration-200 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="relative z-10 p-4 xs:p-5 sm:p-7 pb-4 sm:pb-5 flex flex-col">
          {!submitted ? (
            <>
              {/* Header Row: Eyebrow Pill + Close Button */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-[#f0ded6] bg-[#fbf0ec] px-3 py-1 text-[10px] xs:text-[11px] font-extrabold uppercase tracking-wide text-[#851829]">
                  <GraduationCap className="h-3 w-3 xs:h-3.5 xs:w-3.5 shrink-0 text-[#851829]" />
                  <span className="truncate">Free 1-on-1 Consultation</span>
                </div>

                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Close popup"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eee9df] text-[#6b665d] transition hover:bg-[#e4ded2] hover:text-[#16161a] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Main Headline */}
              <h3 className="mt-3 sm:mt-4 text-[21px] xs:text-[23px] sm:text-[26px] font-serif font-bold leading-[1.2] tracking-tight text-[#16161a]">
                Plan your{" "}
                <span className="relative inline-block px-1">
                  <span className="absolute inset-x-0 bottom-1 h-3 sm:h-3.5 bg-[#fcdbd7] -z-10 rounded-xs" />
                  Germany journey
                </span>{" "}
                with alumni of top universities.
              </h3>

              {/* Subtitle */}
              <p className="mt-2 text-[11.5px] xs:text-xs sm:text-[13px] text-[#5e5b54] leading-relaxed">
                Review your prerequisites, calculate your German GPA, and explore €0 tuition English-taught programs tailored to your profile.
              </p>

              {/* Form */}
              <form onSubmit={handleSubmit} className="mt-3.5 sm:mt-5 space-y-3 sm:space-y-3.5">
                {errorMsg && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11.5px] font-semibold text-[#851829]">
                    {errorMsg}
                  </div>
                )}
                {/* Field 1: Full Name */}
                <div>
                  <label className="flex items-center gap-1.5 text-[11px] xs:text-xs font-bold text-[#16161a] mb-1">
                    <User className="h-3.5 w-3.5 text-[#851829]" />
                    <span>Your Name</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aryan Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf8f5] text-[16px] sm:text-xs font-medium text-[#16161a] placeholder:text-[#9a958c] outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829] transition-all"
                  />
                </div>

                {/* Row 2: WhatsApp / Phone & Target Intake */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                  {/* Phone with Country Code Dropdown */}
                  <div className="relative">
                    <label className="flex items-center gap-1.5 text-[11px] xs:text-xs font-bold text-[#16161a] mb-1">
                      <Phone className="h-3.5 w-3.5 text-[#851829]" />
                      <span>WhatsApp / Phone</span>
                    </label>
                    <div className="flex items-center gap-1.5 xs:gap-2">
                      {/* Flag Trigger */}
                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleDropdown("country")}
                          className="flex items-center gap-1 xs:gap-1.5 px-2.5 py-2 sm:px-3 sm:py-2.5 bg-[#faf8f5] border border-[#ded8cb] hover:bg-[#f3efe6] rounded-xl text-xs font-bold text-[#16161a] transition-colors cursor-pointer select-none"
                        >
                          <span className="text-sm xs:text-base leading-none">{countryCode.flag}</span>
                          <span>{countryCode.code}</span>
                          <ChevronDown className={`h-3 w-3 text-[#787369] transition-transform duration-200 ${activeDropdown === "country" ? "rotate-180" : ""}`} />
                        </button>

                        {/* Country Dropdown Menu */}
                        {activeDropdown === "country" && (
                          <div className="absolute left-0 top-full mt-1.5 w-44 max-w-[calc(100vw-48px)] bg-white border border-[#ded8cb] rounded-2xl shadow-xl py-1.5 z-50 max-h-48 overflow-y-auto">
                            {COUNTRY_CODES.map((item) => (
                              <button
                                key={item.code}
                                type="button"
                                onClick={() => {
                                  setCountryCode(item);
                                  setActiveDropdown(null);
                                }}
                                className={`w-full px-3 py-1.5 text-xs text-left flex items-center justify-between hover:bg-[#f3efe6] transition-colors cursor-pointer ${
                                  countryCode.code === item.code ? "font-bold text-[#851829] bg-[#fbf0ec]" : "text-[#16161a]"
                                }`}
                              >
                                <span className="flex items-center gap-2 truncate">
                                  <span>{item.flag}</span>
                                  <span className="truncate">{item.name}</span>
                                </span>
                                <span className="text-[#787369] text-[11px] font-mono shrink-0 ml-1.5">{item.code}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Phone Input */}
                      <input
                        type="tel"
                        required
                        placeholder="98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="flex-1 min-w-0 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf8f5] text-[16px] sm:text-xs font-medium text-[#16161a] placeholder:text-[#9a958c] outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829] transition-all"
                      />
                    </div>
                  </div>

                  {/* Target Intake Custom Dropdown */}
                  <div className="relative">
                    <label className="flex items-center gap-1.5 text-[11px] xs:text-xs font-bold text-[#16161a] mb-1">
                      <Calendar className="h-3.5 w-3.5 text-[#851829]" />
                      <span>Target Intake</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => toggleDropdown("intake")}
                      className="w-full flex items-center justify-between px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf8f5] hover:bg-[#f5f2eb] text-xs font-semibold text-[#16161a] transition-all cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829]"
                    >
                      <span className="truncate">{intake}</span>
                      <ChevronDown className={`h-3.5 w-3.5 text-[#787369] shrink-0 ml-1.5 transition-transform duration-200 ${activeDropdown === "intake" ? "rotate-180" : ""}`} />
                    </button>

                    {/* Intake Dropdown Menu */}
                    {activeDropdown === "intake" && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#ded8cb] rounded-2xl shadow-xl py-1.5 z-50 max-h-48 overflow-y-auto">
                        {INTAKE_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setIntake(opt);
                              setActiveDropdown(null);
                            }}
                            className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between hover:bg-[#f3efe6] transition-colors cursor-pointer ${
                              intake === opt ? "font-bold text-[#851829] bg-[#fbf0ec]" : "text-[#16161a]"
                            }`}
                          >
                            <span className="truncate pr-2">{opt}</span>
                            {intake === opt && <Check className="h-3.5 w-3.5 text-[#851829] shrink-0" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Primary Button */}
                <div className="pt-0.5 sm:pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 sm:py-3.5 px-4 sm:px-6 rounded-xl sm:rounded-2xl bg-[#851829] hover:bg-[#701422] active:scale-[0.99] text-white text-xs sm:text-sm font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Reserving your session...</span>
                      </>
                    ) : (
                      <>
                        <Calendar className="h-4 w-4" />
                        <span>Book Free Consultation →</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Or Chat Directly Divider */}
              <div className="relative my-3 sm:my-3.5 flex items-center justify-center">
                <div className="w-full border-t border-[#e2dcd0]" />
                <span className="absolute bg-[#fbf8f3] px-2.5 text-[9.5px] xs:text-[10px] font-bold text-[#787369] uppercase tracking-wider">
                  OR CHAT DIRECTLY
                </span>
              </div>

              {/* WhatsApp Button */}
              <a
                href={`${advisorWhatsAppUrl}?text=Hi%20EuropeBridge%2C%20I%20would%20like%20to%20book%20a%20free%201-on-1%20consultation%20for%20studying%20in%20Germany.`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-xl sm:rounded-2xl border border-[#25D366]/40 bg-white hover:bg-[#f0f9f2] text-[#1e7e34] py-2.5 sm:py-3 px-4 text-xs sm:text-sm font-bold transition-all shadow-2xs cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366] fill-[#25D366]/10" />
                <span>Chat with Advisor on WhatsApp</span>
              </a>

              {/* Reassurance & Dismiss */}
              <div className="mt-2.5 sm:mt-3 flex flex-wrap items-center justify-between gap-2 text-[10.5px] xs:text-[11px] text-[#787369]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#2e7d46] shrink-0" />
                  <span>100% confidential · No spam</span>
                </span>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="py-1 font-medium text-[#5e5b54] hover:text-[#16161a] transition underline underline-offset-2 cursor-pointer"
                >
                  Maybe later
                </button>
              </div>

              {/* Illustration at bottom center */}
              <div className="flex justify-center -mb-2 mt-1 sm:mt-2 pointer-events-none select-none overflow-hidden">
                <Image
                  src="/illustrations/university-building.png"
                  alt="German University Campus with Flying Paper Plane"
                  width={440}
                  height={150}
                  priority
                  className="w-full max-w-[240px] xs:max-w-[280px] sm:max-w-[340px] h-auto object-contain object-bottom"
                />
              </div>
            </>
          ) : (
            /* Success confirmation state */
            <div className="py-6 sm:py-8 text-center space-y-3.5 sm:space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full bg-green-100 text-[#2e7d46] flex items-center justify-center shadow-xs">
                <CheckCircle2 className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div>
                <h4 className="text-lg xs:text-xl sm:text-2xl font-serif font-bold text-[#16161a]">
                  Consultation Booked!
                </h4>
                <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#5e5b54] max-w-[380px] mx-auto leading-relaxed">
                  Thank you, <strong className="text-[#16161a]">{name}</strong>. A senior European admissions mentor will reach out via WhatsApp to schedule your 1-on-1 strategy call for {intake}.
                </p>
                <div className="mt-2.5 sm:mt-3 inline-block px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-[#f4f1ea] border border-[#ded8cb] text-xs font-bold text-[#851829]">
                  {countryCode.code} {phone}
                </div>
              </div>

              <div className="pt-3 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3">
                <a
                  href={`${advisorWhatsAppUrl}?text=${encodeURIComponent(
                    `Hi EuropeBridge, I just requested a free consultation for ${name} (${intake}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#ded8cb] bg-white text-xs font-bold text-[#5e5b54] hover:text-[#16161a] hover:bg-gray-50 transition"
                >
                  Submit Another
                </button>
              </div>

              <div className="flex justify-center -mb-2 mt-3 sm:mt-4 pointer-events-none select-none overflow-hidden">
                <Image
                  src="/illustrations/university-building.png"
                  alt="German University Campus"
                  width={340}
                  height={120}
                  className="w-full max-w-[220px] sm:max-w-[280px] h-auto object-contain object-bottom opacity-80"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}