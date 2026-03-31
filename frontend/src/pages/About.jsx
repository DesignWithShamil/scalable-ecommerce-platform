import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// ─── Intersection Observer Hook ───────────────────────────────────────────────
function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

// ─── Animated Section Wrapper ─────────────────────────────────────────────────
function Reveal({ children, delay = 0, className = "" }) {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// ─── Stats ────────────────────────────────────────────────────────────────────
const STATS = [
  { value: "50K+", label: "Happy Customers" },
  { value: "8K+", label: "Products Listed" },
  { value: "12+", label: "Years of Trust" },
  { value: "99%", label: "Satisfaction Rate" },
];

// ─── Values ───────────────────────────────────────────────────────────────────
const VALUES = [
  {
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    title: "Quality First",
    desc: "Every product is carefully curated and quality-checked before it reaches your doorstep.",
  },
  {
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"
        />
      </svg>
    ),
    title: "Fast Delivery",
    desc: "Same-day and next-day delivery options across all major cities, tracked in real time.",
  },
  {
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
        />
      </svg>
    ),
    title: "Secure Shopping",
    desc: "End-to-end encrypted payments and a zero-tolerance policy for fraud and data misuse.",
  },
  {
    icon: (
      <svg
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
        />
      </svg>
    ),
    title: "Community Driven",
    desc: "Built around real customer reviews, transparent ratings, and a seller accountability system.",
  },
];

// ─── Team ─────────────────────────────────────────────────────────────────────
const TEAM = [
  {
    initials: "AK",
    name: "Arjun Krishnan",
    role: "Founder & CEO",
    bg: "#1e293b",
  },
  {
    initials: "PM",
    name: "Priya Menon",
    role: "Head of Product",
    bg: "#334155",
  },
  {
    initials: "RS",
    name: "Rahul Sharma",
    role: "Head of Logistics",
    bg: "#475569",
  },
  {
    initials: "SN",
    name: "Sneha Nair",
    role: "Customer Success",
    bg: "#64748b",
  },
];

// ─── Timeline ─────────────────────────────────────────────────────────────────
const TIMELINE = [
  {
    year: "2012",
    text: "Founded in a small Kochi garage with just 200 products.",
  },
  { year: "2015", text: "Crossed 10,000 orders and launched our mobile app." },
  { year: "2018", text: "Expanded pan-India with 12 regional warehouses." },
  { year: "2022", text: "Launched same-day delivery across 30+ cities." },
  { year: "2024", text: "Crossed 50,000 happy customers and 8,000+ products." },
];

// ─── About Page ───────────────────────────────────────────────────────────────
export default function About() {
  const navigate = useNavigate();

  return (
    <main className="bg-white text-gray-900 min-h-screen font-sans">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gray-950 text-white">
        {/* decorative grid lines */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="relative max-w-6xl mx-auto px-6 py-24 sm:py-32 lg:py-40">
          <div
            className="inline-block text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400 border border-gray-700 px-3 py-1 mb-6"
            style={{ opacity: 1, animation: "fadeUp 0.6s ease both" }}
          >
            Our Story
          </div>
          <h1
            className="text-4xl sm:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight mb-6 max-w-3xl"
            style={{ animation: "fadeUp 0.6s ease 0.1s both" }}
          >
            We believe shopping should feel
            <span className="text-gray-400"> personal.</span>
          </h1>
          <p
            className="text-gray-400 text-lg sm:text-xl max-w-2xl leading-relaxed"
            style={{ animation: "fadeUp 0.6s ease 0.2s both" }}
          >
            From a small startup in Kerala to one of India's most trusted online
            stores — here's the journey, the people, and the principles behind
            every package we ship.
          </p>
        </div>
        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </section>

      {/* ── Stats bar ── */}
      <section className="border-b border-gray-100 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-0 sm:divide-x divide-gray-200">
          {STATS.map((s, i) => (
            <Reveal
              key={s.label}
              delay={i * 80}
              className="text-center sm:px-6"
            >
              <p className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900">
                {s.value}
              </p>
              <p className="text-xs text-gray-500 uppercase tracking-widest mt-1 font-medium">
                {s.label}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Our Mission ── */}
      <section className="max-w-6xl mx-auto px-6 py-20 sm:py-28">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <Reveal>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-4">
              Our Mission
            </p>
            <h2 className="text-3xl sm:text-4xl font-black leading-tight tracking-tight mb-6">
              Making great products accessible to everyone, everywhere.
            </h2>
            <p className="text-gray-500 leading-relaxed mb-4 text-[15px]">
              We started because we were frustrated — frustrated by overpriced
              middlemen, inconsistent quality, and the feeling that online
              shopping was impersonal. So we built something different.
            </p>
            <p className="text-gray-500 leading-relaxed text-[15px]">
              Today, we work directly with brands and artisans across India to
              bring you genuine products at honest prices — with the kind of
              customer care that makes you feel like you matter, because you do.
            </p>
          </Reveal>

          {/* Visual block */}
          <Reveal delay={150}>
            <div className="relative">
              <div className="bg-gray-950 aspect-[4/3] rounded-2xl overflow-hidden flex items-center justify-center">
                <div className="text-center text-white px-8">
                  <p className="text-6xl font-black text-white/10 leading-none select-none">
                    2012
                  </p>
                  <p className="text-white text-sm tracking-widest uppercase font-bold mt-2">
                    Founded in Kerala
                  </p>
                  <div className="mt-6 w-12 h-[2px] bg-white/30 mx-auto" />
                  <p className="text-white/50 text-xs mt-4 leading-relaxed max-w-xs mx-auto">
                    From a garage with 200 products to 50K+ customers across
                    India.
                  </p>
                </div>
              </div>
              {/* floating badge */}
              <div className="absolute -bottom-4 -left-4 bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-lg">
                <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold">
                  Trusted Since
                </p>
                <p className="text-2xl font-black text-gray-900">2012</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="bg-gray-50 border-y border-gray-100 py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-6">
          <Reveal>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-2">
              What We Stand For
            </p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-14">
              Our Values
            </h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 100}>
                <div className="bg-white border border-gray-100 rounded-2xl p-6 h-full hover:border-gray-300 hover:shadow-sm transition-all duration-300">
                  <div className="w-10 h-10 bg-gray-950 text-white rounded-xl flex items-center justify-center mb-4">
                    {v.icon}
                  </div>
                  <h3 className="font-bold text-gray-900 text-[15px] mb-2">
                    {v.title}
                  </h3>
                  <p className="text-gray-500 text-[13px] leading-relaxed">
                    {v.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Timeline ── */}
      <section className="max-w-6xl mx-auto px-6 py-20 sm:py-28">
        <Reveal>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-2">
            How We Got Here
          </p>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-14">
            Our Journey
          </h2>
        </Reveal>
        <div className="relative">
          {/* vertical line */}
          <div className="absolute left-[27px] top-2 bottom-2 w-[2px] bg-gray-100 sm:left-1/2 sm:-translate-x-px" />
          <div className="space-y-8">
            {TIMELINE.map((item, i) => (
              <Reveal key={item.year} delay={i * 80}>
                <div
                  className={`flex items-start gap-6 ${i % 2 === 0 ? "sm:flex-row" : "sm:flex-row-reverse"}`}
                >
                  {/* dot + year */}
                  <div className="flex flex-col items-center sm:w-1/2 sm:items-end sm:pr-10 relative z-10">
                    <div
                      className={`flex items-center gap-3 ${i % 2 === 0 ? "sm:flex-row-reverse" : ""}`}
                    >
                      <div className="w-[14px] h-[14px] rounded-full bg-gray-950 border-[3px] border-white ring-1 ring-gray-200 flex-shrink-0" />
                      <span className="text-2xl font-black text-gray-900">
                        {item.year}
                      </span>
                    </div>
                  </div>
                  {/* text */}
                  <div className={`sm:w-1/2 sm:pl-10 pl-0 pt-0.5`}>
                    <p className="text-gray-500 text-[15px] leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Team ── */}
      <section className="bg-gray-50 border-y border-gray-100 py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-6">
          <Reveal>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-2">
              The People Behind It
            </p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-14">
              Meet the Team
            </h2>
          </Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {TEAM.map((person, i) => (
              <Reveal key={person.name} delay={i * 80}>
                <div className="group text-center">
                  <div
                    className="w-full aspect-square rounded-2xl flex items-center justify-center text-white text-3xl font-black mb-4 transition-transform duration-300 group-hover:scale-[1.03]"
                    style={{ backgroundColor: person.bg }}
                  >
                    {person.initials}
                  </div>
                  <p className="font-bold text-gray-900 text-sm">
                    {person.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5 uppercase tracking-wide font-medium">
                    {person.role}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="max-w-6xl mx-auto px-6 py-20 sm:py-28 text-center">
        <Reveal>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
            Ready to experience the difference?
          </h2>
          <p className="text-gray-500 text-lg mb-10 max-w-xl mx-auto">
            Browse our latest arrivals or get in touch — we'd love to hear from
            you.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => navigate("/Products")}
              className="px-8 py-3 bg-gray-950 text-white text-sm font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors"
            >
              Shop Now
            </button>
            <button
              onClick={() => navigate("/contact")}
              className="px-8 py-3 border border-gray-300 text-gray-900 text-sm font-bold uppercase tracking-widest hover:border-gray-900 hover:bg-gray-50 transition-colors"
            >
              Contact Us
            </button>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
