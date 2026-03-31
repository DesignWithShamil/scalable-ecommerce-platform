import React, { useState, useEffect, useRef } from "react";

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

function Reveal({ children, delay = 0, className = "" }) {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// ─── Contact Info Cards ───────────────────────────────────────────────────────
const CONTACTS = [
  {
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
        />
      </svg>
    ),
    label: "Phone",
    value: "+91 98765 43210",
    sub: "Mon–Sat, 9am–7pm IST",
    href: "tel:+919876543210",
  },
  {
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
        />
      </svg>
    ),
    label: "Email",
    value: "support@yourstore.in",
    sub: "We reply within 24 hours",
    href: "mailto:support@yourstore.in",
  },
  {
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
        />
      </svg>
    ),
    label: "Address",
    value: "Perumpāvūr, Kerala",
    sub: "682 301, India",
    href: null,
  },
];

// ─── FAQ ─────────────────────────────────────────────────────────────────────
const FAQS = [
  {
    q: "How long does delivery take?",
    a: "Standard delivery takes 3–5 business days. Express and same-day delivery are available in select cities at checkout.",
  },
  {
    q: "What is your return policy?",
    a: "We offer hassle-free returns within 7 days of delivery for most products. Simply raise a return request from your order history.",
  },
  {
    q: "How can I track my order?",
    a: "Once your order ships, you'll receive an SMS and email with a tracking link. You can also track from the 'My Orders' section.",
  },
  {
    q: "Are my payment details safe?",
    a: "Absolutely. All transactions are processed through PCI-DSS compliant payment gateways with end-to-end encryption.",
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="border-b border-gray-100 last:border-0 cursor-pointer"
      onClick={() => setOpen((o) => !o)}
    >
      <div className="flex justify-between items-center py-4 gap-4">
        <p className="text-[14px] font-semibold text-gray-900">{q}</p>
        <div
          className="w-6 h-6 flex-shrink-0 flex items-center justify-center text-gray-500 transition-transform duration-300"
          style={{ transform: open ? "rotate(45deg)" : "rotate(0)" }}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
        </div>
      </div>
      <div
        className="overflow-hidden transition-all duration-300"
        style={{ maxHeight: open ? "200px" : "0" }}
      >
        <p className="text-gray-500 text-[13px] leading-relaxed pb-4">{a}</p>
      </div>
    </div>
  );
}

// ─── Contact Page ─────────────────────────────────────────────────────────────
export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required.";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Valid email is required.";
    if (!form.message.trim()) e.message = "Message cannot be empty.";
    return e;
  };

  const handleChange = (field) => (ev) => {
    setForm((f) => ({ ...f, [field]: ev.target.value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1400);
  };

  const SUBJECTS = [
    "Order Issue",
    "Return / Refund",
    "Product Inquiry",
    "Shipping Query",
    "Payment Problem",
    "Other",
  ];

  return (
    <main className="bg-white text-gray-900 min-h-screen font-sans">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gray-950 text-white">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="relative max-w-6xl mx-auto px-6 py-20 sm:py-28">
          <div style={{ animation: "fadeUp 0.6s ease both" }}>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400 border border-gray-700 inline-block px-3 py-1 mb-6">
              Get in Touch
            </p>
          </div>
          <h1
            className="text-4xl sm:text-6xl font-black leading-[1.05] tracking-tight mb-4 max-w-2xl"
            style={{ animation: "fadeUp 0.6s ease 0.1s both" }}
          >
            We're here to help.
          </h1>
          <p
            className="text-gray-400 text-lg max-w-xl leading-relaxed"
            style={{ animation: "fadeUp 0.6s ease 0.2s both" }}
          >
            Questions about your order, a return, or just want to say hello?
            Reach out — our team usually responds within a few hours.
          </p>
        </div>
        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </section>

      {/* ── Contact info cards ── */}
      <section className="max-w-6xl mx-auto px-6 -mt-6 relative z-10">
        <div className="grid sm:grid-cols-3 gap-4">
          {CONTACTS.map((c, i) => (
            <Reveal key={c.label} delay={i * 80}>
              <a
                href={c.href ?? undefined}
                className={`block bg-white border border-gray-200 rounded-2xl p-5 hover:border-gray-400 hover:shadow-sm transition-all duration-300 ${c.href ? "cursor-pointer" : "cursor-default"}`}
              >
                <div className="w-9 h-9 bg-gray-950 text-white rounded-xl flex items-center justify-center mb-3">
                  {c.icon}
                </div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
                  {c.label}
                </p>
                <p className="text-[15px] font-bold text-gray-900">{c.value}</p>
                <p className="text-[12px] text-gray-400 mt-0.5">{c.sub}</p>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Form + FAQ ── */}
      <section className="max-w-6xl mx-auto px-6 py-16 sm:py-24 grid lg:grid-cols-[1fr_420px] gap-14">
        {/* Contact Form */}
        <Reveal>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-2">
            Send a Message
          </p>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-8">
            Drop us a line
          </h2>

          {submitted ? (
            <div className="bg-gray-50 border border-gray-200 rounded-2xl px-8 py-14 text-center">
              <div className="w-14 h-14 bg-gray-950 rounded-full flex items-center justify-center mx-auto mb-5">
                <svg
                  className="w-7 h-7 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 12.75l6 6 9-13.5"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-2">
                Message Sent!
              </h3>
              <p className="text-gray-500 text-sm max-w-xs mx-auto leading-relaxed">
                Thanks for reaching out. We'll get back to you at{" "}
                <strong>{form.email}</strong> within 24 hours.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: "", email: "", subject: "", message: "" });
                }}
                className="mt-6 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Name + Email */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">
                    Full Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={handleChange("name")}
                    placeholder="Arjun Krishnan"
                    className={`w-full border rounded-xl px-4 py-3 text-[14px] text-gray-900 placeholder-gray-300 bg-white outline-none transition-all
                      ${errors.name ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-gray-900"}`}
                  />
                  {errors.name && (
                    <p className="text-[11px] text-red-400 mt-1">
                      {errors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">
                    Email Address <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={handleChange("email")}
                    placeholder="you@email.com"
                    className={`w-full border rounded-xl px-4 py-3 text-[14px] text-gray-900 placeholder-gray-300 bg-white outline-none transition-all
                      ${errors.email ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-gray-900"}`}
                  />
                  {errors.email && (
                    <p className="text-[11px] text-red-400 mt-1">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">
                  Subject
                </label>
                <select
                  value={form.subject}
                  onChange={handleChange("subject")}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-[14px] text-gray-900 bg-white outline-none focus:border-gray-900 transition-all appearance-none"
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%239ca3af' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E\")",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 12px center",
                    backgroundSize: "16px",
                  }}
                >
                  <option value="">Select a topic...</option>
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">
                  Message <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={form.message}
                  onChange={handleChange("message")}
                  rows={5}
                  placeholder="Tell us what's on your mind..."
                  className={`w-full border rounded-xl px-4 py-3 text-[14px] text-gray-900 placeholder-gray-300 bg-white outline-none resize-none transition-all
                    ${errors.message ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-gray-900"}`}
                />
                {errors.message && (
                  <p className="text-[11px] text-red-400 mt-1">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-10 py-3.5 bg-gray-950 text-white text-[12px] font-bold uppercase tracking-widest hover:bg-gray-800 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 rounded-xl"
              >
                {loading ? (
                  <>
                    <svg
                      className="w-4 h-4 animate-spin"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="white"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="white"
                        d="M4 12a8 8 0 018-8v8z"
                      />
                    </svg>
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
                      />
                    </svg>
                  </>
                )}
              </button>
            </form>
          )}
        </Reveal>

        {/* FAQ */}
        <Reveal delay={150}>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-400 mb-2">
            Quick Answers
          </p>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-6">
            FAQs
          </h2>
          <div className="bg-gray-50 rounded-2xl border border-gray-100 px-6 py-2">
            {FAQS.map((f) => (
              <FAQItem key={f.q} {...f} />
            ))}
          </div>

          {/* Social links */}
          <div className="mt-8">
            <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">
              Also Find Us On
            </p>
            <div className="flex gap-3">
              {[
                { name: "Instagram", href: "#" },
                { name: "WhatsApp", href: "#" },
                { name: "Facebook", href: "#" },
              ].map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  className="text-[12px] font-bold uppercase tracking-widest border border-gray-200 px-4 py-2 rounded-xl hover:border-gray-900 hover:bg-gray-50 transition-all text-gray-700"
                >
                  {s.name}
                </a>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── Map strip ── */}
      <section className="border-t border-gray-100 bg-gray-50 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-1">
              Store Location
            </p>
            <p className="text-xl font-black text-gray-900">
              Perumpāvūr, Kerala
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Near NH-85, 682 301 — Open Mon–Sat 9am to 8pm
            </p>
          </div>
          <a
            href="https://maps.google.com/?q=Perumpavur,Kerala"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-900 text-[12px] font-bold uppercase tracking-widest hover:border-gray-900 hover:bg-white transition-all rounded-xl"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
              />
            </svg>
            Open in Maps
          </a>
        </div>
      </section>
    </main>
  );
}
