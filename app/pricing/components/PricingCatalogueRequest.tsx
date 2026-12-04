"use client";

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  GraduationCap,
  BookOpen,
  Layers,
  ShieldCheck,
  User,
  Mail,
  Phone,
  Calendar,
  ChevronDown,
  Send,
  CheckCircle2,
  Loader2,
  PhoneCall,
  Check,
} from 'lucide-react';

interface PricingCatalogueRequestProps {
  onOpenConsultation?: () => void;
}

const COUNTRY_CODES = [
  { code: '+91', flag: '🇮🇳', name: 'India' },
  { code: '+49', flag: '🇩🇪', name: 'Germany' },
  { code: '+971', flag: '🇦🇪', name: 'UAE' },
  { code: '+1', flag: '🇺🇸', name: 'USA / Canada' },
  { code: '+44', flag: '🇬🇧', name: 'UK' },
  { code: '+977', flag: '🇳🇵', name: 'Nepal' },
  { code: '+880', flag: '🇧🇩', name: 'Bangladesh' },
  { code: '+966', flag: '🇸🇦', name: 'Saudi Arabia' },
  { code: '+65', flag: '🇸🇬', name: 'Singapore' },
  { code: '+61', flag: '🇦🇺', name: 'Australia' },
];

const DEGREE_OPTIONS = [
  "Master's Degree (M.Sc / M.Eng / MA)",
  "Bachelor's Degree (B.Sc / B.Eng)",
  "Studienkolleg / Foundation Course",
  "MBA / Business Master's",
  "PhD / Doctorate Research",
];

const INTAKE_OPTIONS = [
  "Winter Semester 2026 (Sep/Oct 2026)",
  "Summer Semester 2027 (Mar/Apr 2027)",
  "Winter Semester 2027 (Sep/Oct 2027)",
  "Exploring Options / Undecided",
];

const FIELD_OPTIONS = [
  "Computer Science, AI & Data",
  "Mechanical & Automotive Engineering",
  "Electrical & Embedded Systems",
  "Management, Finance & MBA",
  "Biotechnology & Life Sciences",
  "Civil & Environmental Engineering",
  "Other Field",
];

export const PricingCatalogueRequest: React.FC<PricingCatalogueRequestProps> = ({
  onOpenConsultation,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState(COUNTRY_CODES[0]);
  const [phone, setPhone] = useState('');
  const [degree, setDegree] = useState(DEGREE_OPTIONS[0]);
  const [intake, setIntake] = useState(INTAKE_OPTIONS[0]);
  const [field, setField] = useState(FIELD_OPTIONS[0]);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = (key: string) => {
    setActiveDropdown((prev) => (prev === key ? null : key));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Please provide your name, email, and phone number.');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || '/api/backend';
      // Temp plan workaround endpoint (replaces unimplemented /leads during package freeze)
      const res = await fetch(`${apiUrl}/temp-plans/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: `${countryCode.code} ${phone.trim()}`,
          degree,
          intake,
          field,
          source: 'pricing_catalogue_request',
          timestamp: new Date().toISOString(),
        }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = Array.isArray(body.message) ? body.message.join(', ') : body.message;
        throw new Error(msg || 'Failed to submit request. Please try again.');
      }

      setIsSubmitted(true);
    } catch (err: any) {
      console.error('Catalogue request submission error:', err);
      setError(err.message || 'Unable to submit your request right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setPhone('');
    setIsSubmitted(false);
    setError(null);
  };

  return (
    <section id="packages" className="lp-container mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-14 scroll-mt-20">
      <div className="bg-[#fbf8f3] border border-[#ece6d9] rounded-[24px] xs:rounded-[28px] sm:rounded-[32px] p-4 xs:p-6 sm:p-10 lg:p-12 shadow-xs relative overflow-visible">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Brand Message, Value Props & Building Illustration */}
          <div className="lg:col-span-5 flex flex-col justify-between h-full space-y-6">
            <div>
              {/* Eyebrow Pill */}
              <div className="inline-flex items-center gap-1.5 xs:gap-2 rounded-full border border-[#f0ded6] bg-[#fbf0ec] px-3 py-1 sm:px-4 sm:py-1.5 text-[10.5px] xs:text-xs font-bold text-[#851829] mb-3 sm:mb-4">
                <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#851829]" />
                <span>2026 – 2027 Admissions Catalogue</span>
              </div>

              {/* Main Heading */}
              <h2 className="text-[26px] xs:text-3xl sm:text-4xl lg:text-[42px] font-serif font-bold text-[#16161a] leading-[1.12] tracking-tight">
                Request Admission<br className="hidden xs:inline" />{" "}
                Package &amp; Official<br className="hidden xs:inline" />{" "}
                Catalogue.
              </h2>

              {/* Subtitle */}
              <p className="mt-2.5 sm:mt-4 text-xs sm:text-sm text-[#5e5b54] max-w-sm leading-relaxed">
                Get the official fee sheet, package options, and complete course directory for the 2026–2027 intake.
              </p>

              {/* 3 Value Pillars with subtle vertical dividers */}
              <div className="grid grid-cols-3 divide-x divide-[#e2dcd0] mt-6 sm:mt-8 text-center pt-2">
                <div className="px-1 xs:px-2 sm:px-3">
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 mx-auto text-[#851829] stroke-[1.75]" />
                  <span className="text-[10px] xs:text-[11px] sm:text-xs font-semibold text-[#3a3731] block mt-1.5 sm:mt-2 leading-tight">
                    Course Directory
                  </span>
                </div>
                <div className="px-1 xs:px-2 sm:px-3">
                  <Layers className="w-4 h-4 sm:w-5 sm:h-5 mx-auto text-[#851829] stroke-[1.75]" />
                  <span className="text-[10px] xs:text-[11px] sm:text-xs font-semibold text-[#3a3731] block mt-1.5 sm:mt-2 leading-tight">
                    Package Tiers
                  </span>
                </div>
                <div className="px-1 xs:px-2 sm:px-3">
                  <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 mx-auto text-[#851829] stroke-[1.75]" />
                  <span className="text-[10px] xs:text-[11px] sm:text-xs font-semibold text-[#3a3731] block mt-1.5 sm:mt-2 leading-tight">
                    Visa Guidance
                  </span>
                </div>
              </div>
            </div>

            {/* University Building & Flying Airplane Illustration */}
            <div className="pt-2 sm:pt-4 flex justify-center lg:justify-start">
              <Image
                src="/illustrations/university-building.png"
                alt="European University Campus with Flying Paper Plane"
                width={520}
                height={220}
                priority
                className="w-full max-w-[280px] xs:max-w-[340px] sm:max-w-[420px] h-auto object-contain object-bottom -ml-1 sm:-ml-2 select-none pointer-events-none"
              />
            </div>
          </div>

          {/* Right Column: High-Conversion Form Card */}
          <div className="lg:col-span-7" ref={containerRef}>
            <div className="bg-white rounded-[20px] xs:rounded-[24px] sm:rounded-[30px] border border-[#ded8cb] p-4 xs:p-6 sm:p-8 lg:p-9 shadow-[0_10px_35px_-10px_rgba(0,0,0,0.05)] relative overflow-visible">
              {!isSubmitted ? (
                <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
                  <div>
                    <h3 className="text-lg xs:text-xl sm:text-2xl font-serif font-bold text-[#16161a]">
                      Get in Touch for Pricing &amp; Catalogue
                    </h3>
                    <p className="text-[11.5px] xs:text-xs sm:text-sm text-[#5e5b54] mt-1">
                      Fill in your details and receive the 2026 fee sheet and digital catalogue instantly.
                    </p>
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
                      {error}
                    </div>
                  )}

                  {/* Row 1: Full Name & Email Address */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 pt-1">
                    <div>
                      <label className="flex items-center gap-1.5 text-[11px] xs:text-xs font-bold text-[#16161a] mb-1 sm:mb-1.5">
                        <User className="w-3.5 h-3.5 text-[#851829]" />
                        <span>Full Name</span>
                        <span className="text-[#851829]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rahul Sharma"
                        className="w-full px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf8f5] text-xs font-medium text-[#16161a] placeholder:text-[#9a958c] focus:outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829] transition-all"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-1.5 text-[11px] xs:text-xs font-bold text-[#16161a] mb-1 sm:mb-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#851829]" />
                        <span>Email Address</span>
                        <span className="text-[#851829]">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="rahul@exemple.com"
                        className="w-full px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf8f5] text-xs font-medium text-[#16161a] placeholder:text-[#9a958c] focus:outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829] transition-all"
                      />
                    </div>
                  </div>

                  {/* Row 2: WhatsApp / Phone & Target Degree */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                    {/* WhatsApp / Phone with Interactive Country Code Dropdown */}
                    <div className="relative">
                      <label className="flex items-center gap-1.5 text-[11px] xs:text-xs font-bold text-[#16161a] mb-1 sm:mb-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#851829]" />
                        <span>WhatsApp / Phone</span>
                        <span className="text-[#851829]">*</span>
                      </label>
                      <div className="flex items-center gap-1.5 xs:gap-2">
                        {/* Country Code Trigger */}
                        <div className="relative shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleDropdown('country')}
                            className="flex items-center gap-1 xs:gap-1.5 px-2.5 py-2 sm:px-3 sm:py-2.5 bg-[#faf8f5] border border-[#ded8cb] hover:bg-[#f3efe6] rounded-xl text-xs font-bold text-[#16161a] transition-colors cursor-pointer select-none"
                          >
                            <span className="text-sm xs:text-base leading-none">{countryCode.flag}</span>
                            <span>{countryCode.code}</span>
                            <ChevronDown className={`w-3.5 h-3.5 text-[#787369] transition-transform duration-200 ${activeDropdown === 'country' ? 'rotate-180' : ''}`} />
                          </button>

                          {/* Country Code Menu */}
                          {activeDropdown === 'country' && (
                            <div className="absolute left-0 top-full mt-1.5 w-48 max-w-[calc(100vw-48px)] bg-white border border-[#ded8cb] rounded-2xl shadow-xl py-1.5 z-50 max-h-52 overflow-y-auto">
                              {COUNTRY_CODES.map((item) => (
                                <button
                                  key={item.code}
                                  type="button"
                                  onClick={() => {
                                    setCountryCode(item);
                                    setActiveDropdown(null);
                                  }}
                                  className={`w-full px-3 py-1.5 text-xs text-left flex items-center justify-between hover:bg-[#f3efe6] transition-colors cursor-pointer ${
                                    countryCode.code === item.code ? 'font-bold text-[#851829] bg-[#fbf0ec]' : 'text-[#16161a]'
                                  }`}
                                >
                                  <span className="flex items-center gap-2 truncate">
                                    <span className="text-base">{item.flag}</span>
                                    <span className="truncate">{item.name}</span>
                                  </span>
                                  <span className="text-[#787369] text-[11px] font-mono shrink-0 ml-1.5">{item.code}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Phone Number Input */}
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="98765 43210"
                          className="flex-1 min-w-0 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf8f5] text-xs font-medium text-[#16161a] placeholder:text-[#9a958c] focus:outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829] transition-all"
                        />
                      </div>
                    </div>

                    {/* Custom Dropdown: Target Degree */}
                    <div className="relative">
                      <label className="flex items-center gap-1.5 text-[11px] xs:text-xs font-bold text-[#16161a] mb-1 sm:mb-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-[#851829]" />
                        <span>Target Degree</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleDropdown('degree')}
                        className="w-full flex items-center justify-between px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf8f5] hover:bg-[#f5f2eb] text-xs font-semibold text-[#16161a] transition-all cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829]"
                      >
                        <span className="truncate">{degree}</span>
                        <ChevronDown className={`w-3.5 h-3.5 text-[#787369] shrink-0 ml-2 transition-transform duration-200 ${activeDropdown === 'degree' ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Degree Menu */}
                      {activeDropdown === 'degree' && (
                        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#ded8cb] rounded-2xl shadow-xl py-1.5 z-50 max-h-52 overflow-y-auto">
                          {DEGREE_OPTIONS.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setDegree(opt);
                                setActiveDropdown(null);
                              }}
                              className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between hover:bg-[#f3efe6] transition-colors cursor-pointer ${
                                degree === opt ? 'font-bold text-[#851829] bg-[#fbf0ec]' : 'text-[#16161a]'
                              }`}
                            >
                              <span className="truncate pr-2">{opt}</span>
                              {degree === opt && <Check className="w-3.5 h-3.5 text-[#851829] shrink-0" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Target Intake & Field of Study */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                    {/* Custom Dropdown: Target Intake */}
                    <div className="relative">
                      <label className="flex items-center gap-1.5 text-[11px] xs:text-xs font-bold text-[#16161a] mb-1 sm:mb-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#851829]" />
                        <span>Target Intake</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleDropdown('intake')}
                        className="w-full flex items-center justify-between px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf8f5] hover:bg-[#f5f2eb] text-xs font-semibold text-[#16161a] transition-all cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829]"
                      >
                        <span className="truncate">{intake}</span>
                        <ChevronDown className={`w-3.5 h-3.5 text-[#787369] shrink-0 ml-2 transition-transform duration-200 ${activeDropdown === 'intake' ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Intake Menu */}
                      {activeDropdown === 'intake' && (
                        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#ded8cb] rounded-2xl shadow-xl py-1.5 z-50 max-h-52 overflow-y-auto">
                          {INTAKE_OPTIONS.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setIntake(opt);
                                setActiveDropdown(null);
                              }}
                              className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between hover:bg-[#f3efe6] transition-colors cursor-pointer ${
                                intake === opt ? 'font-bold text-[#851829] bg-[#fbf0ec]' : 'text-[#16161a]'
                              }`}
                            >
                              <span className="truncate pr-2">{opt}</span>
                              {intake === opt && <Check className="w-3.5 h-3.5 text-[#851829] shrink-0" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Custom Dropdown: Field of Study */}
                    <div className="relative">
                      <label className="flex items-center gap-1.5 text-[11px] xs:text-xs font-bold text-[#16161a] mb-1 sm:mb-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#851829]" />
                        <span>Field of Study</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleDropdown('field')}
                        className="w-full flex items-center justify-between px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border border-[#ded8cb] bg-[#faf8f5] hover:bg-[#f5f2eb] text-xs font-semibold text-[#16161a] transition-all cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829]"
                      >
                        <span className="truncate">{field}</span>
                        <ChevronDown className={`w-3.5 h-3.5 text-[#787369] shrink-0 ml-2 transition-transform duration-200 ${activeDropdown === 'field' ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Field Menu */}
                      {activeDropdown === 'field' && (
                        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#ded8cb] rounded-2xl shadow-xl py-1.5 z-50 max-h-52 overflow-y-auto">
                          {FIELD_OPTIONS.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setField(opt);
                                setActiveDropdown(null);
                              }}
                              className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between hover:bg-[#f3efe6] transition-colors cursor-pointer ${
                                field === opt ? 'font-bold text-[#851829] bg-[#fbf0ec]' : 'text-[#16161a]'
                              }`}
                            >
                              <span className="truncate pr-2">{opt}</span>
                              {field === opt && <Check className="w-3.5 h-3.5 text-[#851829] shrink-0" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-1.5 sm:pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3 sm:py-3.5 px-4 sm:px-6 rounded-xl bg-[#851829] hover:bg-[#701422] text-white text-xs sm:text-sm font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Sending Request...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
                          <span>Send Me Pricing &amp; Official Catalogue →</span>
                        </>
                      )}
                    </button>
                    <p className="text-[10.5px] xs:text-[11px] text-center text-[#787369] mt-2.5 sm:mt-3 flex items-center justify-center gap-1.5">
                      <span className="text-amber-500">🔒</span>
                      <span>Your information is confidential. We will never share or sell your details.</span>
                    </p>
                  </div>
                </form>
              ) : (
                /* Success Confirmation State */
                <div className="py-6 sm:py-8 text-center space-y-3.5 sm:space-y-4">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full bg-green-100 text-[#2e7d46] flex items-center justify-center shadow-xs">
                    <CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <div>
                    <h3 className="text-lg xs:text-xl sm:text-2xl font-serif font-bold text-[#16161a]">
                      Request Received Successfully!
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5e5b54] max-w-md mx-auto mt-1.5 sm:mt-2 leading-relaxed">
                      Thank you, <strong className="text-[#16161a]">{name}</strong>. Our senior European admissions counsellor has received your request. We are dispatching the 2026–2027 Admissions Catalogue and tailored fee structure to:
                    </p>
                    <div className="mt-2.5 sm:mt-3 inline-block max-w-full break-all px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-[#f4f1ea] border border-[#ded8cb] text-xs font-bold text-[#851829]">
                      {email} · {countryCode.code} {phone}
                    </div>
                  </div>

                  <div className="pt-3 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3">
                    {onOpenConsultation && (
                      <button
                        type="button"
                        onClick={onOpenConsultation}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#851829] hover:bg-[#701422] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-2"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>Book a Free 1:1 Profile Evaluation</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleReset}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#ded8cb] bg-white text-xs font-bold text-[#5e5b54] hover:text-[#16161a] hover:bg-gray-50 transition-all cursor-pointer"
                    >
                      Submit Another Request
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};