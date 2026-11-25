"use client";

import React, { useState, useEffect, useRef } from 'react';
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
  Check,
} from 'lucide-react';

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
  'Studienkolleg / Foundation Course',
  "MBA / Business Master's",
  'PhD / Doctorate Research',
];

const INTAKE_OPTIONS = [
  'Winter Semester 2026 (Sep/Oct 2026)',
  'Summer Semester 2027 (Mar/Apr 2027)',
  'Winter Semester 2027 (Sep/Oct 2027)',
  'Exploring Options / Undecided',
];

const FIELD_OPTIONS = [
  'Computer Science, AI & Data',
  'Mechanical & Automotive Engineering',
  'Electrical & Embedded Systems',
  'Management, Finance & MBA',
  'Biotechnology & Life Sciences',
  'Civil & Environmental Engineering',
  'Other Field',
];

interface TempStudentPlanRequestCardProps {
  source?: string;
}

export function TempStudentPlanRequestCard({
  source = 'student_dashboard_request',
}: TempStudentPlanRequestCardProps) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api/backend';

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

  // Prefill from logged-in student profile so the user doesn't have to re-type everything
  useEffect(() => {
    let active = true;
    const prefillProfile = async () => {
      try {
        const res = await fetch(`${API_URL}/student/profile`, {
          credentials: 'include',
        });
        if (!res.ok || !active) return;
        const profile = await res.json();
        const fullName = `${profile.firstName || ''} ${profile.lastName || ''}`.trim();
        if (fullName) setName((prev) => prev || fullName);
        if (profile.email) setEmail((prev) => prev || profile.email);
        const rawPhone = String(profile.whatsapp || profile.phone || '').trim();
        if (rawPhone) {
          const matchedCode = COUNTRY_CODES.find((c) => rawPhone.startsWith(c.code));
          if (matchedCode) {
            setCountryCode(matchedCode);
            setPhone((prev) => prev || rawPhone.slice(matchedCode.code.length).trim());
          } else {
            setPhone((prev) => prev || rawPhone);
          }
        }
      } catch {
        // Non-fatal prefill fallback
      }
    };
    prefillProfile();
    return () => {
      active = false;
    };
  }, [API_URL]);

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
      const res = await fetch(`${API_URL}/temp-plans/student-requests`, {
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
          source,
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
      setError(err.message || 'Unable to submit your request right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#fbf8f3] dark:bg-[#111622] border border-[#ece6d9] dark:border-gray-800 rounded-[28px] p-5 sm:p-8 lg:p-10 shadow-xs relative overflow-visible">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f0ded6] dark:border-rose-900/40 bg-[#fbf0ec] dark:bg-rose-950/30 px-3.5 py-1 text-xs font-bold text-[#851829] dark:text-rose-300 mb-3">
              <GraduationCap className="w-4 h-4 text-[#851829] dark:text-rose-300" />
              <span>2026 – 2027 Admissions Catalogue</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#16161a] dark:text-white leading-tight tracking-tight">
              Request Admission Package &amp; Official Catalogue.
            </h2>

            <p className="mt-3 text-xs sm:text-sm text-[#5e5b54] dark:text-gray-400 leading-relaxed">
              Submit your request and our team will share the official fee sheet, package options, and activate your matching plan directly on your account.
            </p>

            <div className="grid grid-cols-3 divide-x divide-[#e2dcd0] dark:divide-gray-800 mt-6 text-center pt-2">
              <div className="px-2">
                <BookOpen className="w-5 h-5 mx-auto text-[#851829] dark:text-rose-400 stroke-[1.75]" />
                <span className="text-[11px] font-semibold text-[#3a3731] dark:text-gray-300 block mt-2 leading-tight">
                  Course Directory
                </span>
              </div>
              <div className="px-2">
                <Layers className="w-5 h-5 mx-auto text-[#851829] dark:text-rose-400 stroke-[1.75]" />
                <span className="text-[11px] font-semibold text-[#3a3731] dark:text-gray-300 block mt-2 leading-tight">
                  Package Tiers
                </span>
              </div>
              <div className="px-2">
                <ShieldCheck className="w-5 h-5 mx-auto text-[#851829] dark:text-rose-400 stroke-[1.75]" />
                <span className="text-[11px] font-semibold text-[#3a3731] dark:text-gray-300 block mt-2 leading-tight">
                  Visa Guidance
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Form Card */}
        <div className="lg:col-span-7" ref={containerRef}>
          <div className="bg-white dark:bg-[#151B27] rounded-[24px] border border-[#ded8cb] dark:border-gray-800 p-5 sm:p-7 shadow-[0_10px_35px_-10px_rgba(0,0,0,0.05)] relative overflow-visible">
            {!isSubmitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <h3 className="text-lg sm:text-xl font-serif font-bold text-[#16161a] dark:text-white">
                    Get in Touch for Pricing &amp; Catalogue
                  </h3>
                  <p className="text-xs text-[#5e5b54] dark:text-gray-400 mt-1">
                    Fill in your details and receive tailored package options from our team.
                  </p>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-300 text-xs rounded-xl font-medium">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-[#16161a] dark:text-gray-200 mb-1.5">
                      <User className="w-3.5 h-3.5 text-[#851829] dark:text-rose-400" />
                      <span>Full Name</span>
                      <span className="text-[#851829]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#ded8cb] dark:border-gray-700 bg-[#faf8f5] dark:bg-[#0E121A] text-xs font-medium text-[#16161a] dark:text-white placeholder:text-[#9a958c] focus:outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829] transition-all"
                    />
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-[#16161a] dark:text-gray-200 mb-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#851829] dark:text-rose-400" />
                      <span>Email Address</span>
                      <span className="text-[#851829]">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rahul@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#ded8cb] dark:border-gray-700 bg-[#faf8f5] dark:bg-[#0E121A] text-xs font-medium text-[#16161a] dark:text-white placeholder:text-[#9a958c] focus:outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829] transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="relative">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-[#16161a] dark:text-gray-200 mb-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#851829] dark:text-rose-400" />
                      <span>WhatsApp / Phone</span>
                      <span className="text-[#851829]">*</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleDropdown('country')}
                          className="flex items-center gap-1.5 px-3 py-2.5 bg-[#faf8f5] dark:bg-[#0E121A] border border-[#ded8cb] dark:border-gray-700 hover:bg-[#f3efe6] dark:hover:bg-gray-800 rounded-xl text-xs font-bold text-[#16161a] dark:text-white transition-colors cursor-pointer select-none"
                        >
                          <span className="text-base leading-none">{countryCode.flag}</span>
                          <span>{countryCode.code}</span>
                          <ChevronDown className={`w-3.5 h-3.5 text-[#787369] transition-transform duration-200 ${activeDropdown === 'country' ? 'rotate-180' : ''}`} />
                        </button>

                        {activeDropdown === 'country' && (
                          <div className="absolute left-0 top-full mt-1.5 w-48 bg-white dark:bg-[#151B27] border border-[#ded8cb] dark:border-gray-700 rounded-2xl shadow-xl py-1.5 z-50 max-h-52 overflow-y-auto">
                            {COUNTRY_CODES.map((item) => (
                              <button
                                key={item.code}
                                type="button"
                                onClick={() => {
                                  setCountryCode(item);
                                  setActiveDropdown(null);
                                }}
                                className={`w-full px-3 py-1.5 text-xs text-left flex items-center justify-between hover:bg-[#f3efe6] dark:hover:bg-gray-800 transition-colors cursor-pointer ${
                                  countryCode.code === item.code ? 'font-bold text-[#851829] bg-[#fbf0ec] dark:bg-rose-950/30' : 'text-[#16161a] dark:text-gray-200'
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

                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="98765 43210"
                        className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-[#ded8cb] dark:border-gray-700 bg-[#faf8f5] dark:bg-[#0E121A] text-xs font-medium text-[#16161a] dark:text-white placeholder:text-[#9a958c] focus:outline-none focus:ring-2 focus:ring-[#851829]/20 focus:border-[#851829] transition-all"
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-[#16161a] dark:text-gray-200 mb-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-[#851829] dark:text-rose-400" />
                      <span>Target Degree</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => toggleDropdown('degree')}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#ded8cb] dark:border-gray-700 bg-[#faf8f5] dark:bg-[#0E121A] hover:bg-[#f5f2eb] dark:hover:bg-gray-800 text-xs font-semibold text-[#16161a] dark:text-white transition-all cursor-pointer text-left"
                    >
                      <span className="truncate">{degree}</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-[#787369] shrink-0 ml-2 transition-transform duration-200 ${activeDropdown === 'degree' ? 'rotate-180' : ''}`} />
                    </button>

                    {activeDropdown === 'degree' && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-[#151B27] border border-[#ded8cb] dark:border-gray-700 rounded-2xl shadow-xl py-1.5 z-50 max-h-52 overflow-y-auto">
                        {DEGREE_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setDegree(opt);
                              setActiveDropdown(null);
                            }}
                            className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between hover:bg-[#f3efe6] dark:hover:bg-gray-800 transition-colors cursor-pointer ${
                              degree === opt ? 'font-bold text-[#851829] bg-[#fbf0ec] dark:bg-rose-950/30' : 'text-[#16161a] dark:text-gray-200'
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="relative">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-[#16161a] dark:text-gray-200 mb-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#851829] dark:text-rose-400" />
                      <span>Target Intake</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => toggleDropdown('intake')}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#ded8cb] dark:border-gray-700 bg-[#faf8f5] dark:bg-[#0E121A] hover:bg-[#f5f2eb] dark:hover:bg-gray-800 text-xs font-semibold text-[#16161a] dark:text-white transition-all cursor-pointer text-left"
                    >
                      <span className="truncate">{intake}</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-[#787369] shrink-0 ml-2 transition-transform duration-200 ${activeDropdown === 'intake' ? 'rotate-180' : ''}`} />
                    </button>

                    {activeDropdown === 'intake' && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-[#151B27] border border-[#ded8cb] dark:border-gray-700 rounded-2xl shadow-xl py-1.5 z-50 max-h-52 overflow-y-auto">
                        {INTAKE_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setIntake(opt);
                              setActiveDropdown(null);
                            }}
                            className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between hover:bg-[#f3efe6] dark:hover:bg-gray-800 transition-colors cursor-pointer ${
                              intake === opt ? 'font-bold text-[#851829] bg-[#fbf0ec] dark:bg-rose-950/30' : 'text-[#16161a] dark:text-gray-200'
                            }`}
                          >
                            <span className="truncate pr-2">{opt}</span>
                            {intake === opt && <Check className="w-3.5 h-3.5 text-[#851829] shrink-0" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-[#16161a] dark:text-gray-200 mb-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#851829] dark:text-rose-400" />
                      <span>Field of Study</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => toggleDropdown('field')}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#ded8cb] dark:border-gray-700 bg-[#faf8f5] dark:bg-[#0E121A] hover:bg-[#f5f2eb] dark:hover:bg-gray-800 text-xs font-semibold text-[#16161a] dark:text-white transition-all cursor-pointer text-left"
                    >
                      <span className="truncate">{field}</span>
                      <ChevronDown className={`w-3.5 h-3.5 text-[#787369] shrink-0 ml-2 transition-transform duration-200 ${activeDropdown === 'field' ? 'rotate-180' : ''}`} />
                    </button>

                    {activeDropdown === 'field' && (
                      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-[#151B27] border border-[#ded8cb] dark:border-gray-700 rounded-2xl shadow-xl py-1.5 z-50 max-h-52 overflow-y-auto">
                        {FIELD_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setField(opt);
                              setActiveDropdown(null);
                            }}
                            className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between hover:bg-[#f3efe6] dark:hover:bg-gray-800 transition-colors cursor-pointer ${
                              field === opt ? 'font-bold text-[#851829] bg-[#fbf0ec] dark:bg-rose-950/30' : 'text-[#16161a] dark:text-gray-200'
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

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#851829] hover:bg-[#701422] text-white text-xs sm:text-sm font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Request...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 stroke-[2.2]" />
                        <span>Send Me Pricing &amp; Official Catalogue →</span>
                      </>
                    )}
                  </button>
                  <p className="text-[11px] text-center text-[#787369] dark:text-gray-400 mt-2.5">
                    Your information is confidential. Once our team assigns your plan, your matching access unlocks automatically.
                  </p>
                </div>
              </form>
            ) : (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-green-100 text-[#2e7d46] flex items-center justify-center shadow-xs">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-serif font-bold text-[#16161a] dark:text-white">
                    Request Received Successfully!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5e5b54] dark:text-gray-400 max-w-md mx-auto mt-2 leading-relaxed">
                    Thank you, <strong className="text-[#16161a] dark:text-white">{name}</strong>. Our admissions team has received your package request and will connect with you shortly to share the fee sheet and activate your matching tier.
                  </p>
                  <div className="mt-3 inline-block px-4 py-2 rounded-xl bg-[#f4f1ea] dark:bg-[#0E121A] border border-[#ded8cb] dark:border-gray-700 text-xs font-bold text-[#851829] dark:text-rose-300">
                    {email} · {countryCode.code} {phone}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setIsSubmitted(false)}
                    className="px-4 py-2.5 rounded-xl border border-[#ded8cb] dark:border-gray-700 bg-white dark:bg-[#0E121A] text-xs font-bold text-[#5e5b54] dark:text-gray-300 hover:text-[#16161a] dark:hover:text-white transition-all cursor-pointer"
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
  );
}

