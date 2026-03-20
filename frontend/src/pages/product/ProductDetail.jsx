import React, { useState, useEffect, useRef, useCallback, memo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProducts } from "../../services/api/productAddApi";
import {
  getWishlist,
  createWishlist,
  deleteWishlist,
} from "../../services/api/wishlistApi";
import { addCartItem } from "../../services/api/order/cartApi";

/* ─── Auth ── */
const isLoggedIn = () =>
  !!(
    localStorage.getItem("token") ||
    sessionStorage.getItem("token") ||
    localStorage.getItem("access") ||
    sessionStorage.getItem("access")
  );

/* ─── Global styles ── */
const GlobalStyles = memo(() => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
    *, *::before, *::after { box-sizing: border-box; }
    .ff-mono { font-family: 'DM Mono', monospace !important; }
    .font-inter { font-family: 'Inter', sans-serif !important; }

    @keyframes fadeUp  { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }
    @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
    @keyframes shimmer { 0% { background-position:-600px 0; } 100% { background-position:600px 0; } }
    @keyframes blink   { 0%,100% { opacity:1; } 50% { opacity:.3; } }
    @keyframes spin-cw { to { transform:rotate(360deg); } }
    @keyframes slideUp { from { opacity:0; transform:translateY(48px) scale(.97); } to { opacity:1; transform:none; } }
    @keyframes popIn   { 0% { opacity:0; transform:scale(.88); } 60% { transform:scale(1.04); } 100% { opacity:1; transform:scale(1); } }

    .anim-fade-up { animation: fadeUp .48s cubic-bezier(.16,1,.3,1) both; }
    .anim-fade-in { animation: fadeIn .35s ease both; }
    .d1{animation-delay:.06s} .d2{animation-delay:.12s} .d3{animation-delay:.18s}
    .d4{animation-delay:.24s} .d5{animation-delay:.30s} .d6{animation-delay:.36s}
    .dot-pulse { animation: blink 1.4s infinite; }
    .spin-loader { animation: spin-cw .65s linear infinite; }
    .anim-pop-in { animation: popIn .42s cubic-bezier(.16,1,.3,1) both; }

    .skeleton {
      background: linear-gradient(90deg,#d8dae6 25%,#c8cad8 50%,#d8dae6 75%);
      background-size: 600px 100%;
      animation: shimmer 1.4s infinite;
      border-radius: 4px;
    }

    .seek-range {
      width:100%; height:3px; margin-bottom:9px;
      background:rgba(255,255,255,.22); border-radius:2px;
      -webkit-appearance:none; appearance:none; outline:none; cursor:pointer;
    }
    .seek-range:hover { height:5px; }
    .seek-range::-webkit-slider-thumb {
      -webkit-appearance:none; width:13px; height:13px;
      border-radius:50%; background:#fff; cursor:pointer; box-shadow:0 1px 6px rgba(0,0,0,.4);
    }
    .vol-range {
      width:60px; height:3px; background:rgba(255,255,255,.22); border-radius:2px;
      -webkit-appearance:none; appearance:none; outline:none; cursor:pointer;
    }
    .vol-range::-webkit-slider-thumb {
      -webkit-appearance:none; width:10px; height:10px;
      border-radius:50%; background:#fff; cursor:pointer;
    }

    .gallery-wrap:hover .main-img-active { transform:scale(1.02); }
    .main-img {
      position:absolute; inset:0; width:100%; height:100%; object-fit:cover;
      transition:opacity .55s ease, transform .75s cubic-bezier(.25,.46,.45,.94);
    }
    .gallery-wrap .gallery-arrow { opacity:0; transition:opacity .2s,transform .2s; }
    .gallery-wrap:hover .gallery-arrow { opacity:1; }
    .gallery-wrap:hover .video-controls { opacity:1 !important; }

    .related-card:hover .related-img-a { transform:scale(1.04); }
    .spec-row:nth-child(even) { background:#f0f1f6; }
    .variant-row { cursor:pointer; transition:background .12s; }
    .variant-row:hover { background:#eef0fd; }
    .variant-row.selected { background:#eef0fd; }
    .trust-card:hover { border-color:#1a23c7 !important; box-shadow:0 4px 14px rgba(26,35,199,.08); }
    .swatch-on { border-color:#1a23c7 !important; box-shadow:0 0 0 3px #f0f1f6, 0 0 0 5px #1a23c7; }
    .swatch-white-outline { outline:1px solid #a8accc; }
    .no-scroll { scrollbar-width:none; }
    .no-scroll::-webkit-scrollbar { display:none; }

    /* Modal */
    .modal-backdrop {
      position:fixed; inset:0; z-index:300;
      display:flex; align-items:flex-end; justify-content:center;
      background:rgba(14,16,30,.42); backdrop-filter:blur(4px);
      animation:fadeIn .22s ease;
    }
    @media (min-width:640px) { .modal-backdrop { align-items:center; padding:20px; } }
    .modal-box {
      background:#fff; width:100%;
      border-radius:16px 16px 0 0;
      padding:28px 20px calc(28px + env(safe-area-inset-bottom));
      box-shadow:0 -8px 40px rgba(0,0,0,.16);
      animation:slideUp .38s cubic-bezier(.16,1,.3,1);
    }
    @media (min-width:640px) {
      .modal-box { max-width:420px; border-radius:14px; padding:28px 24px; box-shadow:0 28px 80px rgba(0,0,0,.22); }
    }

    /* Mobile sticky CTA */
    @media (max-width:639px) {
      .mob-cta {
        background:#fff;
        border-top:1px solid #e4e6f0;
        padding:10px 14px calc(10px + env(safe-area-inset-bottom));
        display:flex; align-items:center; gap:8px;
        box-shadow:0 -6px 24px rgba(26,35,199,.07), 0 -1px 0 rgba(0,0,0,.04);
      }
      .mob-cta-spacer { height:86px; }
      .tap44 { min-height:44px !important; }
    }
    @media (min-width:640px) {
      .mob-cta { display:none !important; }
      .mob-cta-spacer { display:none; }
    }
  `}</style>
));

/* ─── Constants ── */
const ATTR_LABELS = { 1: "Colour", 2: "Size", 3: "Storage" };
const COLORS = {
  red: "#ef4444",
  blue: "#3b82f6",
  green: "#22c55e",
  black: "#111827",
  white: "#f0f0ee",
  yellow: "#eab308",
  pink: "#ec4899",
  purple: "#a855f7",
  orange: "#f97316",
  gray: "#6b7280",
  grey: "#6b7280",
  brown: "#92400e",
  navy: "#1a23c7",
  gold: "#d97706",
  silver: "#9ca3af",
  beige: "#d2b48c",
  teal: "#0d9488",
  coral: "#ff6b6b",
  maroon: "#800000",
  mint: "#3eb489",
  cream: "#fffdd0",
};

const fmtT = (t) =>
  `${Math.floor((t || 0) / 60)}:${String(Math.floor((t || 0) % 60)).padStart(2, "0")}`;

function getGroups(variants) {
  const m = {};
  variants.forEach((v) =>
    v.attributes_details?.forEach((a) => {
      if (!m[a.attribute_type]) m[a.attribute_type] = new Map();
      m[a.attribute_type].set(a.id, a);
    }),
  );
  return Object.entries(m)
    .sort(([a], [b]) => +a - +b)
    .map(([t, mp]) => ({
      type: +t,
      label: ATTR_LABELS[t] || `Option ${t}`,
      options: [...mp.values()],
    }));
}

function matchV(variants, sel) {
  return (
    variants.find((v) => {
      const ids = v.attributes_details.map((a) => a.id);
      return Object.values(sel).every((id) => ids.includes(id));
    }) || null
  );
}

function canSel(variants, sel, type, id) {
  const t = { ...sel, [type]: id };
  return variants.some((v) => {
    const ids = v.attributes_details.map((a) => a.id);
    return Object.values(t).every((id) => ids.includes(id));
  });
}

function attrsFromVariant(variant) {
  const a = {};
  variant?.attributes_details?.forEach((x) => {
    a[x.attribute_type] = x.id;
  });
  return a;
}

const shuffle = (arr, n) =>
  [...arr].sort(() => Math.random() - 0.5).slice(0, n);

/* ─── Icons ── */
const I = {
  Heart: ({ f }) => (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill={f ? "#d42b2b" : "none"}
      stroke={f ? "#d42b2b" : "currentColor"}
      strokeWidth={1.8}
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  Cart: () => (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  ),
  CartLg: () => (
    <svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
    >
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  ),
  Bag: () => (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
    >
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  ),
  CheckCircle: () => (
    <svg
      width={36}
      height={36}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#166b3e"
      strokeWidth={1.8}
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Share: () => (
    <svg
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  ),
  Truck: () => (
    <svg
      width={17}
      height={17}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <rect x="1" y="3" width="15" height="13" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  ),
  Shield: () => (
    <svg
      width={17}
      height={17}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  Box: () => (
    <svg
      width={17}
      height={17}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21" />
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  Play: () => (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  ),
  PlayS: () => (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="currentColor">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  ),
  Pause: () => (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="4" width="4" height="16" />
      <rect x="14" y="4" width="4" height="16" />
    </svg>
  ),
  VolOn: () => (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  ),
  VolOff: () => (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  ),
  Full: () => (
    <svg
      width={13}
      height={13}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
    </svg>
  ),
  Vid: () => (
    <svg
      width={12}
      height={12}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" />
    </svg>
  ),
  VidW: () => (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#fff"
      strokeWidth={2}
    >
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" />
    </svg>
  ),
  ChL: () => (
    <svg
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  ChR: () => (
    <svg
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  Back: () => (
    <svg
      width={12}
      height={12}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  Close: () => (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  ArrowR: () => (
    <svg
      width={13}
      height={13}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  Login: () => (
    <svg
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" y1="12" x2="3" y2="12" />
    </svg>
  ),
  Lock: () => (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  Warn: () => (
    <svg
      width={13}
      height={13}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#d42b2b"
      strokeWidth={2}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

/* ─── Cart Added Modal ── */
function CartModal({ product, variant, quantity, onClose, onViewCart }) {
  const image = product?.media?.find((m) => m.media_type === "image")?.file;
  const price = variant ? +variant.price : null;
  const mrp = variant ? +variant.mrp : null;
  const disc =
    price && mrp && mrp > price ? Math.round((1 - price / mrp) * 100) : null;
  const attrs = variant?.attributes_details ?? [];

  useEffect(() => {
    const t = setTimeout(onClose, 6000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Added to cart"
    >
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="anim-pop-in w-9 h-9 rounded-full bg-[#f0faf5] flex items-center justify-center">
              <I.CheckCircle />
            </div>
            <div>
              <p className="font-inter text-[13px] font-semibold text-[#14161f]">
                Added to Cart
              </p>
              <p className="font-inter text-[10px] text-[#6b6f8c]">
                {quantity} item{quantity !== 1 ? "s" : ""} added
              </p>
            </div>
          </div>
          <button
            className="w-7 h-7 rounded-full bg-[#f0f1f6] border-0 cursor-pointer flex items-center justify-center text-[#6b6f8c] hover:bg-[#d8dae6] transition-colors"
            onClick={onClose}
            aria-label="Close"
          >
            <I.Close />
          </button>
        </header>

        <div className="flex gap-3 p-3 bg-[#f8f8fc] rounded-lg border border-[#d8dae6] mb-5">
          <div className="flex-shrink-0 w-16 h-16 rounded-md overflow-hidden bg-[#e8e9f0]">
            {image ? (
              <img
                src={image}
                alt={product?.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl">
                📦
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-inter text-[12px] sm:text-[13px] font-medium text-[#14161f] leading-snug line-clamp-2">
              {product?.name}
            </p>
            {attrs.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {attrs.map((a) => (
                  <span
                    key={a.id}
                    className="font-inter px-[5px] py-[2px] bg-white border border-[#d8dae6] rounded text-[9px] text-[#6b6f8c] font-medium capitalize"
                  >
                    {a.name}
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2 mt-1">
              {price && (
                <span className="ff-mono text-[12px] font-semibold text-[#14161f]">
                  ₹{price.toLocaleString()}
                </span>
              )}
              {disc && (
                <span className="font-inter text-[9px] font-semibold px-[6px] py-[2px] rounded bg-[#fef2f2] text-[#d42b2b]">
                  −{disc}%
                </span>
              )}
              <span className="font-inter text-[10px] text-[#a8accc]">
                × {quantity}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            className="font-inter w-full flex items-center justify-center gap-2 px-5 py-[13px] bg-[#1a23c7] hover:bg-[#0f1578] text-white rounded-md text-[12px] font-semibold tracking-[.1em] uppercase cursor-pointer transition-all tap44"
            onClick={onViewCart}
          >
            <I.CartLg /> View Cart <I.ArrowR />
          </button>
          <button
            className="font-inter w-full flex items-center justify-center gap-2 px-5 py-[11px] bg-transparent text-[#6b6f8c] border border-[#d8dae6] rounded-md text-[11px] font-medium tracking-[.08em] uppercase cursor-pointer hover:border-[#1a23c7] hover:text-[#1a23c7] transition-all tap44"
            onClick={onClose}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Login Modal ── */
function LoginModal({ onClose, onLogin }) {
  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Login required"
    >
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-[#eef0fd] flex items-center justify-center text-[#1a23c7]">
              <I.Lock />
            </div>
            <div>
              <p className="font-inter text-[13px] font-semibold text-[#14161f]">
                Login Required
              </p>
              <p className="font-inter text-[10px] text-[#6b6f8c]">
                Sign in to add items to cart
              </p>
            </div>
          </div>
          <button
            className="w-7 h-7 rounded-full bg-[#f0f1f6] border-0 cursor-pointer flex items-center justify-center text-[#6b6f8c] hover:bg-[#d8dae6] transition-colors"
            onClick={onClose}
            aria-label="Close"
          >
            <I.Close />
          </button>
        </header>
        <p className="font-inter text-[12px] text-[#6b6f8c] leading-relaxed mb-5">
          You need to be logged in to add products to your cart or make a
          purchase.
        </p>
        <div className="flex flex-col gap-2">
          <button
            className="font-inter w-full flex items-center justify-center gap-2 px-5 py-[13px] bg-[#1a23c7] hover:bg-[#0f1578] text-white rounded-md text-[12px] font-semibold tracking-[.1em] uppercase cursor-pointer transition-all tap44"
            onClick={onLogin}
          >
            <I.Login /> Sign In
          </button>
          <button
            className="font-inter w-full flex items-center justify-center gap-2 px-5 py-[11px] bg-transparent text-[#6b6f8c] border border-[#d8dae6] rounded-md text-[11px] font-medium tracking-[.08em] uppercase cursor-pointer hover:border-[#1a23c7] hover:text-[#1a23c7] transition-all tap44"
            onClick={onClose}
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Video Player ── */
function VideoPlayer({ src, poster, onEnded }) {
  const vRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [vol, setVol] = useState(0);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);

  useEffect(() => {
    const v = vRef.current;
    if (!v) return;
    v.muted = true;
    v.volume = 0;
    v.play().catch(() => {});
  }, []);

  const doPlay = useCallback(() => {
    vRef.current?.play().catch(() => {});
  }, []);

  const togglePlay = useCallback(
    (e) => {
      e?.stopPropagation();
      if (!vRef.current) return;
      playing ? vRef.current.pause() : doPlay();
    },
    [playing, doPlay],
  );

  const toggleMute = (e) => {
    e.stopPropagation();
    const nm = !muted;
    if (vRef.current) {
      vRef.current.muted = nm;
      if (!nm) {
        const rv = vol > 0 ? vol : 0.8;
        vRef.current.volume = rv;
        setVol(rv);
      }
    }
    setMuted(nm);
  };

  const changeVol = (e) => {
    e.stopPropagation();
    const nv = +e.target.value;
    if (vRef.current) {
      vRef.current.volume = nv;
      vRef.current.muted = nv === 0;
    }
    setVol(nv);
    setMuted(nv === 0);
  };

  const seek = (e) => {
    e.stopPropagation();
    const val = +e.target.value;
    if (vRef.current) vRef.current.currentTime = val;
    setCur(val);
  };

  const sp = dur ? (cur / dur) * 100 : 0;

  return (
    <div className="absolute inset-0">
      <video
        ref={vRef}
        src={src}
        poster={poster}
        className="w-full h-full object-cover block"
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={() => setCur(vRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDur(vRef.current?.duration || 0)}
        onEnded={() => {
          setPlaying(false);
          onEnded?.();
        }}
      />
      {!playing && (
        <button
          className="absolute inset-0 z-[12] flex items-center justify-center border-0 cursor-pointer bg-black/20 hover:bg-black/30 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            doPlay();
          }}
        >
          <span className="w-[52px] h-[52px] sm:w-[58px] sm:h-[58px] rounded-full flex items-center justify-center bg-white/95 text-[#1a23c7] hover:scale-110 transition-transform shadow-[0_8px_28px_rgba(26,35,199,.3)]">
            <I.Play />
          </span>
        </button>
      )}
      <div
        className="video-controls absolute bottom-0 left-0 right-0 z-20 opacity-0 transition-opacity duration-200 rounded-b-md"
        style={{
          background: "linear-gradient(transparent,rgba(14,18,80,.78))",
          padding: "28px 12px 10px",
        }}
      >
        <input
          type="range"
          className="seek-range"
          min={0}
          max={dur || 100}
          step={0.1}
          value={cur}
          onChange={seek}
          style={{
            background: `linear-gradient(to right,#fff ${sp}%,rgba(255,255,255,.22) ${sp}%)`,
          }}
        />
        <div className="flex items-center gap-[6px]">
          <button
            className="bg-transparent border-0 cursor-pointer text-white p-[3px] rounded hover:bg-white/20 tap44"
            onClick={togglePlay}
          >
            {playing ? <I.Pause /> : <I.PlayS />}
          </button>
          <button
            className="bg-transparent border-0 cursor-pointer text-white p-[3px] rounded hover:bg-white/20 tap44"
            onClick={toggleMute}
          >
            {muted ? <I.VolOff /> : <I.VolOn />}
          </button>
          <input
            type="range"
            className="vol-range hidden sm:block"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : vol}
            onChange={changeVol}
            style={{
              background: `linear-gradient(to right,#fff ${muted ? 0 : vol * 100}%,rgba(255,255,255,.22) ${muted ? 0 : vol * 100}%)`,
            }}
          />
          <span className="ff-mono text-[10px] text-white/70 ml-auto">
            {fmtT(cur)} / {fmtT(dur)}
          </span>
          <button
            className="bg-transparent border-0 cursor-pointer text-white hidden sm:flex p-[3px] rounded hover:bg-white/20"
            onClick={(e) => {
              e.stopPropagation();
              vRef.current?.requestFullscreen?.();
            }}
          >
            <I.Full />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Media Gallery ── */
function MediaGallery({ media }) {
  const [idx, setIdx] = useState(0);
  const tRef = useRef(null);
  const len = media.length;

  const getPoster = useCallback(
    (i) => {
      for (let d = 1; d < len; d++) {
        const a = media[(i + d) % len],
          b = media[(i - d + len) % len];
        if (a?.media_type === "image") return a.file;
        if (b?.media_type === "image") return b.file;
      }
    },
    [media, len],
  );

  const go = useCallback((i) => {
    setIdx(i);
    clearInterval(tRef.current);
  }, []);
  const next = useCallback(() => go((idx + 1) % len), [idx, len, go]);
  const prev = () => go((idx - 1 + len) % len);

  useEffect(() => {
    if (!media[idx] || media[idx].media_type === "video") return;
    tRef.current = setInterval(next, 4500);
    return () => clearInterval(tRef.current);
  }, [idx, media, next]);

  if (!len)
    return (
      <div className="aspect-square bg-[#d8dae6] rounded-md flex items-center justify-center text-[56px] text-[#a8accc]">
        📦
      </div>
    );

  const cur = media[idx];
  const isVid = cur.media_type === "video";

  return (
    <figure className="flex flex-col gap-2">
      <div
        className="gallery-wrap relative overflow-hidden rounded-md bg-[#e8e9f0] shadow-[0_2px_16px_rgba(0,0,0,.08)]"
        style={{ paddingBottom: "100%" }}
      >
        <div className="absolute inset-0 rounded-md z-[1] pointer-events-none shadow-[inset_0_0_0_1px_rgba(0,0,0,.06)]" />

        {media.map(
          (m, i) =>
            m.media_type !== "video" && (
              <img
                key={i}
                src={m.file}
                alt={`Product view ${i + 1}`}
                className={`main-img${i === idx ? " main-img-active" : ""}`}
                style={{
                  opacity: i === idx ? 1 : 0,
                  zIndex: i === idx ? 2 : 1,
                  transform: i === idx ? "scale(1)" : "scale(1.03)",
                }}
              />
            ),
        )}

        {isVid && (
          <div className="absolute inset-0 z-[3]">
            <VideoPlayer
              key={idx}
              src={cur.file}
              poster={getPoster(idx)}
              onEnded={next}
            />
          </div>
        )}
        {isVid && (
          <span className="absolute top-[10px] left-[10px] z-[16] font-inter text-white text-[9px] font-semibold tracking-[.1em] uppercase px-[9px] py-[3px] rounded flex items-center gap-1 bg-[#1a23c7]">
            <I.Vid /> VIDEO
          </span>
        )}

        {len > 1 && (
          <>
            <button
              className="gallery-arrow absolute top-1/2 -translate-y-1/2 z-[14] left-2 sm:left-[10px] w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/95 border-0 flex items-center justify-center cursor-pointer hover:scale-110 tap44 text-[#1a23c7] shadow-[0_2px_12px_rgba(0,0,0,.18)]"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous image"
            >
              <I.ChL />
            </button>
            <button
              className="gallery-arrow absolute top-1/2 -translate-y-1/2 z-[14] right-2 sm:right-[10px] w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/95 border-0 flex items-center justify-center cursor-pointer hover:scale-110 tap44 text-[#1a23c7] shadow-[0_2px_12px_rgba(0,0,0,.18)]"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Next image"
            >
              <I.ChR />
            </button>
          </>
        )}

        {len > 1 && (
          <div
            className="absolute bottom-12 sm:bottom-14 left-1/2 -translate-x-1/2 flex gap-1 z-[13]"
            role="tablist"
            aria-label="Image navigation"
          >
            {media.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === idx}
                aria-label={`View image ${i + 1}`}
                className={`h-[3px] rounded-[2px] p-0 border-0 cursor-pointer transition-all duration-300 ${i === idx ? "bg-white" : "bg-white/35"}`}
                style={{ width: i === idx ? 20 : 5 }}
                onClick={(e) => {
                  e.stopPropagation();
                  go(i);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {len > 1 && (
        <div
          className="flex gap-[6px] sm:gap-[7px] overflow-x-auto pb-[2px] no-scroll"
          role="list"
          aria-label="Image thumbnails"
        >
          {media.map((m, i) => (
            <button
              key={i}
              role="listitem"
              aria-label={`Thumbnail ${i + 1}`}
              className={`flex-shrink-0 w-[58px] h-[58px] sm:w-[72px] sm:h-[72px] rounded-md overflow-hidden cursor-pointer p-0 bg-[#d8dae6] transition-all duration-200 border-2 relative ${i === idx ? "border-[#1a23c7]" : "border-transparent"}`}
              style={{ opacity: i === idx ? 1 : 0.55 }}
              onClick={() => go(i)}
            >
              {m.media_type === "video" ? (
                <div className="w-full h-full relative">
                  <video
                    src={m.file}
                    className="w-full h-full object-cover block"
                    muted
                    playsInline
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-[#1a23c7]/45">
                    <I.VidW />
                  </div>
                </div>
              ) : (
                <img
                  src={m.file}
                  alt=""
                  className="w-full h-full object-cover block"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}

/* ─── Attribute Selector ── */
function AttrSel({
  type,
  label,
  options,
  selected,
  onSelect,
  variants,
  allSel,
}) {
  return (
    <fieldset className="border-0 p-0 m-0">
      <legend className="font-inter text-[11px] font-medium tracking-[.1em] uppercase text-[#6b6f8c] mb-[9px]">
        {label}
        {selected && (
          <span className="ml-[7px] capitalize font-normal text-[#1a23c7] tracking-[.02em] text-[11px]">
            — {options.find((o) => o.id === selected)?.name}
          </span>
        )}
      </legend>
      <div
        className={`flex flex-wrap ${type === 1 ? "gap-[10px]" : "gap-[7px]"}`}
      >
        {options.map((opt) => {
          const on = selected === opt.id;
          const avail = canSel(variants, allSel, type, opt.id);

          if (type === 1) {
            const hex = COLORS[opt.name.toLowerCase()];
            if (hex)
              return (
                <button
                  key={opt.id}
                  title={opt.name}
                  aria-label={`${label}: ${opt.name}`}
                  aria-pressed={on}
                  className={`w-[34px] h-[34px] sm:w-[30px] sm:h-[30px] rounded-full border-2 cursor-pointer transition-all duration-200 flex-shrink-0 hover:scale-110 disabled:opacity-25 disabled:cursor-not-allowed ${on ? "swatch-on" : "border-transparent"} ${hex === "#f0f0ee" ? "swatch-white-outline" : ""}`}
                  onClick={() => avail && onSelect(type, opt.id)}
                  disabled={!avail}
                  style={{ background: hex }}
                />
              );
          }

          const baseClass = `tap44 font-inter px-3 sm:px-4 py-[7px] rounded text-[11px] font-medium tracking-[.04em] uppercase border border-[1.5px] cursor-pointer transition-all duration-150 disabled:opacity-25 disabled:cursor-not-allowed disabled:line-through`;
          const activeClass = "bg-[#1a23c7] text-white border-[#1a23c7]";
          const inactiveClass =
            "bg-white text-[#14161f] border-[#d8dae6] hover:border-[#1a23c7] hover:text-[#1a23c7]";
          const storageClass = `tap44 ff-mono px-[14px] py-[6px] rounded-[20px] text-[11px] font-normal tracking-[.03em] border border-[1.5px] cursor-pointer transition-all duration-150 disabled:opacity-25 disabled:cursor-not-allowed disabled:line-through`;

          return (
            <button
              key={opt.id}
              aria-label={`${label}: ${opt.name}`}
              aria-pressed={on}
              className={`${type === 3 ? storageClass : baseClass} ${on ? activeClass : inactiveClass}`}
              onClick={() => avail && onSelect(type, opt.id)}
              disabled={!avail}
            >
              {type === 1 && (
                <span className="w-2 h-2 rounded-full bg-[#a8accc] inline-block" />
              )}
              {opt.name}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ─── Related Card ── */
function RelatedCard({ product: p }) {
  const nav = useNavigate();
  const [hov, setHov] = useState(false);
  const [imgBLoaded, setImgBLoaded] = useState(false);
  const imgs = p.media?.filter((m) => m.media_type === "image") || [];
  const imgA = imgs[0]?.file || null;
  const imgB = imgs[1]?.file || null;
  const av = (p.variants || []).filter((v) => v.is_active);
  const f = av[0] || null;
  const pr = f ? +f.price : null;
  const mr = f ? +f.mrp : null;
  const disc = pr && mr && mr > pr ? Math.round((1 - pr / mr) * 100) : null;
  const oos = av.reduce((s, v) => s + (+v.stock || 0), 0) === 0;

  return (
    <article
      className="related-card cursor-pointer anim-fade-up"
      onClick={() =>
        nav(f?.sku ? `/products/${p.sku}/${f.sku}` : `/products/${p.sku}`)
      }
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div
        className="relative overflow-hidden bg-[#d8dae6] rounded-md"
        style={{ paddingBottom: "133%" }}
      >
        {oos && (
          <div className="absolute inset-0 z-[5] flex items-center justify-center bg-[#f0f1f6]/72">
            <span className="font-inter bg-[#1a23c7] text-white text-[9px] font-semibold tracking-[.12em] uppercase px-[10px] py-1 rounded">
              Sold Out
            </span>
          </div>
        )}
        {disc && !oos && (
          <span className="absolute top-[7px] right-[7px] z-[5] font-inter bg-[#d42b2b] text-white text-[9px] font-semibold px-[7px] py-[2px] rounded">
            −{disc}%
          </span>
        )}
        {imgA ? (
          <>
            <img
              className="related-img-a absolute inset-0 w-full h-full object-cover transition-all duration-[550ms] ease-[cubic-bezier(.25,.46,.45,.94)]"
              src={imgA}
              alt={p.name}
              style={{
                opacity: imgB && hov ? 0 : 1,
                transform: imgB && hov ? "scale(1.04)" : "scale(1)",
              }}
            />
            {imgB && (
              <img
                src={imgB}
                alt={p.name}
                onLoad={() => setImgBLoaded(true)}
                className="absolute inset-0 w-full h-full object-cover transition-opacity duration-400"
                style={{ opacity: hov && imgBLoaded ? 1 : 0 }}
              />
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-[26px] text-[#a8accc]">
            📦
          </div>
        )}
      </div>
      <div className="pt-2 flex flex-col gap-[3px]">
        {p.subcategory_name && (
          <p className="font-inter text-[9px] font-medium tracking-[.12em] uppercase text-[#1a23c7]">
            {p.subcategory_name}
          </p>
        )}
        <h3 className="font-inter text-[12px] sm:text-[13px] font-medium text-[#14161f] leading-snug line-clamp-2">
          {p.name}
        </h3>
        <div className="flex items-baseline gap-[5px] flex-wrap mt-[1px]">
          {pr ? (
            <>
              <span className="ff-mono text-[12px] font-semibold text-[#14161f]">
                ₹{pr.toLocaleString()}
              </span>
              {disc && (
                <span className="ff-mono text-[11px] text-[#a8accc] line-through">
                  ₹{mr.toLocaleString()}
                </span>
              )}
            </>
          ) : (
            <span className="text-[11px] text-[#a8accc]">—</span>
          )}
        </div>
      </div>
    </article>
  );
}

/* ─── Main ── */
export default function ProductDetail() {
  const { sku, variantSku } = useParams();
  const nav = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selAttrs, setSelAttrs] = useState({});
  const [qty, setQty] = useState(1);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState("");
  const [cartModal, setCartModal] = useState(false);
  const [loginModal, setLoginModal] = useState(false);
  const [wishId, setWishId] = useState(null);
  const [wishLoad, setWishLoad] = useState(false);
  const [tab, setTab] = useState("description");

  /* ── Fetch product ── */
  useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError("");
      setProduct(null);
      setRelated([]);
      try {
        const res = await getProducts({ sku });
        const data = res.data ?? res;
        const list = data?.results ?? (Array.isArray(data) ? data : []);
        const found = list.find((p) => p.sku === sku) ?? list[0] ?? null;
        if (!found) {
          setError("Product not found.");
          return;
        }

        found.variants = (found.variants || []).filter((v) => v.is_active);
        setProduct(found);

        const byUrlSku = variantSku
          ? (found.variants.find((v) => v.sku === variantSku) ?? null)
          : null;
        if (byUrlSku) {
          setSelAttrs(attrsFromVariant(byUrlSku));
        } else {
          const fallback = found.variants[0] ?? null;
          setSelAttrs(attrsFromVariant(fallback));
          if (fallback)
            nav(`/products/${found.sku}/${fallback.sku}`, { replace: true });
        }

        if (found.subcategory) {
          try {
            const rr = await getProducts({
              subcategory: found.subcategory,
              page_size: 20,
            });
            const rd = rr.data ?? rr;
            const rl = rd?.results ?? (Array.isArray(rd) ? rd : []);
            setRelated(
              shuffle(
                rl.filter((p) => p.id !== found.id && p.is_active !== false),
                4,
              ),
            );
          } catch {}
        }
      } catch {
        setError("Failed to load product.");
      } finally {
        setLoading(false);
      }
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sku]);

  /* ── Sync variant on back/forward ── */
  useEffect(() => {
    if (!product) return;
    const target = variantSku
      ? (product.variants.find((v) => v.sku === variantSku) ?? null)
      : null;
    if (target) setSelAttrs(attrsFromVariant(target));
  }, [variantSku]); // eslint-disable-line

  /* ── Wishlist init ── */
  useEffect(() => {
    if (!product) return;
    getWishlist()
      .then((res) => {
        const data = res.data ?? res;
        const list = data?.results ?? (Array.isArray(data) ? data : []);
        const m = list.find((i) => {
          const pid = typeof i.product === "object" ? i.product?.id : i.product;
          return pid === product.id;
        });
        setWishId(m ? m.id : null);
      })
      .catch(() => {});
  }, [product]);

  const avV = product?.variants || [];
  const grps = getGroups(avV);
  const selV = matchV(avV, selAttrs);
  const media = product?.media || [];
  const price = selV ? +selV.price : null;
  const mrp = selV ? +selV.mrp : null;
  const disc =
    price && mrp && mrp > price ? Math.round((1 - price / mrp) * 100) : null;
  const stock = selV ? +selV.stock : 0;
  const oos = selV ? stock === 0 : false;
  const lim = stock > 0 && stock <= 4;
  const maxQ = Math.min(stock, 10);

  const toggleWish = async () => {
    if (!product || wishLoad) return;
    setWishLoad(true);
    try {
      if (wishId) {
        await deleteWishlist(wishId);
        setWishId(null);
      } else {
        const r = await createWishlist({ product: product.id });
        setWishId((r.data ?? r).id);
      }
    } catch {
    } finally {
      setWishLoad(false);
    }
  };

  const handleCartError = (err) => {
    const msg =
      err?.response?.data?.detail ||
      err?.response?.data?.message ||
      err?.response?.data?.non_field_errors?.[0] ||
      (typeof err?.response?.data === "string" ? err.response.data : "") ||
      "Failed to add to cart. Please try again.";
    setCartError(msg);
  };

  const addCart = async () => {
    if (oos || !selV || cartLoading) return;
    if (!isLoggedIn()) {
      setLoginModal(true);
      return;
    }
    setCartLoading(true);
    setCartError("");
    try {
      await addCartItem({ variant: selV.id, quantity: qty });
      setCartModal(true);
    } catch (err) {
      handleCartError(err);
    } finally {
      setCartLoading(false);
    }
  };

  const buyNow = async () => {
    if (oos || !selV || cartLoading) return;
    if (!isLoggedIn()) {
      setLoginModal(true);
      return;
    }
    setCartLoading(true);
    setCartError("");
    try {
      await addCartItem({ variant: selV.id, quantity: qty });
      nav("/checkout");
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.response?.data?.non_field_errors?.[0] ||
        (typeof err?.response?.data === "string" ? err.response.data : "") ||
        "Failed to process. Please try again.";
      setCartError(msg);
    } finally {
      setCartLoading(false);
    }
  };

  const pickAttr = useCallback(
    (type, id) => {
      const next = { ...selAttrs, [type]: id };
      setSelAttrs(next);
      setQty(1);
      const matched = matchV(avV, next);
      if (matched && product) nav(`/products/${product.sku}/${matched.sku}`);
    },
    [selAttrs, avV, product, nav],
  );

  /* ── Loading skeleton ── */
  if (loading)
    return (
      <div
        className="font-inter bg-[#f0f1f6] min-h-screen"
        style={{ WebkitFontSmoothing: "antialiased" }}
      >
        <GlobalStyles />
        <div className="max-w-[1100px] mx-auto px-4 sm:px-5 py-6 sm:py-7">
          <div className="skeleton h-[11px] w-[160px] sm:w-[200px] mb-6 sm:mb-7" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-11">
            <div className="skeleton aspect-square rounded-md" />
            <div className="flex flex-col gap-4 pt-[6px]">
              {[60, 160, 90, 44, 110, 110, 52].map((w, i) => (
                <div
                  key={i}
                  className="skeleton"
                  style={{
                    height: i === 1 ? 26 : i === 2 ? 18 : 13,
                    width: `${w}%`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );

  /* ── Error ── */
  if (error || !product)
    return (
      <div
        className="font-inter bg-[#f0f1f6] min-h-screen flex items-center justify-center px-4"
        style={{ WebkitFontSmoothing: "antialiased" }}
      >
        <GlobalStyles />
        <div className="text-center flex flex-col items-center gap-3">
          <p className="text-base font-medium text-[#d42b2b]">
            {error || "Product not found."}
          </p>
          <button
            className="font-inter inline-flex items-center gap-[5px] text-[11px] font-medium tracking-[.08em] uppercase text-[#6b6f8c] bg-transparent border-0 cursor-pointer hover:text-[#1a23c7] tap44"
            onClick={() => nav(-1)}
          >
            <I.Back /> Go back
          </button>
        </div>
      </div>
    );

  /* ── Reusable CTA sub-components ── */
  const Spinner = () => (
    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white spin-loader" />
  );

  const CartBtn = ({ full = false, compact = false }) => (
    <button
      className={`font-inter ${full ? "w-full" : "flex-1"} flex items-center justify-center gap-[6px] ${compact ? "px-3 py-[11px] text-[11px]" : "px-5 py-[13px] text-[12px]"} rounded-md border-0 font-semibold tracking-[.08em] uppercase cursor-pointer transition-all duration-200 disabled:cursor-not-allowed tap44 bg-[#1a23c7] text-white hover:bg-[#0f1578] hover:-translate-y-px disabled:bg-[#d8dae6] disabled:text-[#a8accc] hover:shadow-[0_8px_22px_rgba(26,35,199,.3)]`}
      onClick={addCart}
      disabled={oos || !selV || cartLoading}
    >
      {cartLoading ? (
        <Spinner />
      ) : (
        <>
          <I.Cart />
          {oos ? "Out of Stock" : "Add to Cart"}
        </>
      )}
    </button>
  );

  const BuyBtn = ({ full = false, compact = false }) => (
    <button
      className={`font-inter ${full ? "w-full" : "flex-1"} flex items-center justify-center gap-[6px] ${compact ? "px-3 py-[11px] text-[11px]" : "px-5 py-[13px] text-[12px]"} bg-transparent text-[#1a23c7] border border-[1.5px] border-[#1a23c7] rounded-md font-semibold tracking-[.08em] uppercase cursor-pointer transition-all duration-200 hover:bg-[#1a23c7] hover:text-white hover:-translate-y-px disabled:border-[#d8dae6] disabled:text-[#a8accc] disabled:cursor-not-allowed tap44 hover:shadow-[0_8px_22px_rgba(26,35,199,.22)]`}
      onClick={buyNow}
      disabled={oos || !selV || cartLoading}
    >
      <I.Bag /> Buy Now
    </button>
  );

  const WishBtn = ({ className = "" }) => (
    <button
      className={`font-inter inline-flex items-center gap-[7px] px-4 py-[10px] rounded-md border border-[1.5px] cursor-pointer transition-all duration-150 text-[11px] font-medium tracking-[.06em] uppercase disabled:opacity-50 tap44 ${wishId ? "border-[#d42b2b] text-[#d42b2b] bg-[#fef2f2]" : "border-[#d8dae6] bg-white text-[#6b6f8c] hover:border-[#1a23c7] hover:text-[#1a23c7]"} ${className}`}
      onClick={toggleWish}
      disabled={wishLoad}
      aria-pressed={!!wishId}
      aria-label={wishId ? "Remove from wishlist" : "Add to wishlist"}
    >
      {wishLoad ? (
        <span className="w-4 h-4 rounded-full border-2 border-[#fef2f2] border-t-[#d42b2b] spin-loader" />
      ) : (
        <>
          <I.Heart f={!!wishId} />
          <span>{wishId ? "Wishlisted" : "Wishlist"}</span>
        </>
      )}
    </button>
  );

  const ShareBtn = ({ className = "" }) => (
    <button
      className={`font-inter inline-flex items-center gap-[7px] px-4 py-[10px] rounded-md border border-[1.5px] border-[#d8dae6] bg-white text-[#6b6f8c] cursor-pointer transition-all duration-150 text-[11px] font-medium tracking-[.06em] uppercase hover:border-[#1a23c7] hover:text-[#1a23c7] tap44 ${className}`}
      onClick={() => {
        const url = window.location.href;
        navigator.share
          ? navigator.share({ title: product.name, url })
          : navigator.clipboard?.writeText(url);
      }}
      aria-label="Share product"
    >
      <I.Share />
      <span>Share</span>
    </button>
  );

  const QtyStepper = ({ compact = false }) =>
    !oos ? (
      <div
        className="flex items-center border border-[1.5px] border-[#d8dae6] rounded-md overflow-hidden bg-white flex-shrink-0"
        role="group"
        aria-label="Quantity"
      >
        <button
          className={`${compact ? "w-[38px] h-[44px]" : "w-[42px] h-12"} bg-transparent border-0 cursor-pointer flex items-center justify-center text-[#6b6f8c] text-lg hover:bg-[#eef0fd] hover:text-[#1a23c7] disabled:opacity-30 disabled:cursor-not-allowed`}
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          disabled={qty <= 1}
          aria-label="Decrease quantity"
        >
          −
        </button>
        <output
          className={`ff-mono ${compact ? "w-10" : "w-12"} text-center text-sm font-semibold text-[#14161f] border-l border-r border-[#d8dae6] py-2 sm:py-3`}
        >
          {qty}
        </output>
        <button
          className={`${compact ? "w-[38px] h-[44px]" : "w-[42px] h-12"} bg-transparent border-0 cursor-pointer flex items-center justify-center text-[#6b6f8c] text-lg hover:bg-[#eef0fd] hover:text-[#1a23c7] disabled:opacity-30 disabled:cursor-not-allowed`}
          onClick={() => setQty((q) => Math.min(maxQ, q + 1))}
          disabled={qty >= maxQ}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
    ) : null;

  return (
    <div
      className="font-inter bg-[#f0f1f6] min-h-screen text-[#14161f]"
      style={{ WebkitFontSmoothing: "antialiased" }}
    >
      <GlobalStyles />

      {cartModal && (
        <CartModal
          product={product}
          variant={selV}
          quantity={qty}
          onClose={() => {
            setCartModal(false);
            setQty(1);
          }}
          onViewCart={() => {
            setCartModal(false);
            nav("/cart");
          }}
        />
      )}
      {loginModal && (
        <LoginModal
          onClose={() => setLoginModal(false)}
          onLogin={() =>
            nav("/login", {
              state: {
                from: `/products/${sku}${variantSku ? `/${variantSku}` : ""}`,
              },
            })
          }
        />
      )}

      <div className="max-w-[1100px] mx-auto px-4 sm:px-5 pt-4 sm:pt-[22px] pb-4 sm:pb-16">
        {/* Mobile top bar */}
        <div className="flex sm:hidden items-center justify-between mb-4">
          <button
            className="font-inter inline-flex items-center gap-[5px] text-[11px] font-medium tracking-[.08em] uppercase text-[#6b6f8c] bg-transparent border-0 cursor-pointer hover:text-[#1a23c7] tap44"
            onClick={() => nav(-1)}
          >
            <I.Back /> Products
          </button>
          <div className="flex gap-2">
            <WishBtn className="!px-3 !py-2 text-[10px]" />
            <ShareBtn className="!px-3 !py-2 text-[10px]" />
          </div>
        </div>

        {/* Breadcrumb */}
        <nav
          className="anim-fade-in hidden sm:flex items-center gap-[5px] text-[11px] text-[#6b6f8c] flex-wrap mb-5 sm:mb-6"
          aria-label="Breadcrumb"
        >
          <button
            className="font-inter bg-transparent border-0 cursor-pointer text-[#6b6f8c] text-[11px] hover:text-[#1a23c7] p-0"
            onClick={() => nav("/products")}
          >
            Products
          </button>
          {product.subcategory_name && (
            <>
              <span className="text-[#d8dae6]" aria-hidden>
                /
              </span>
              <span className="capitalize">{product.subcategory_name}</span>
            </>
          )}
          <span className="text-[#d8dae6]" aria-hidden>
            /
          </span>
          <span
            className="text-[#1a23c7] font-medium max-w-[240px] overflow-hidden text-ellipsis whitespace-nowrap"
            aria-current="page"
          >
            {product.name}
          </span>
          {selV && (
            <>
              <span className="text-[#d8dae6]" aria-hidden>
                /
              </span>
              <span className="ff-mono text-[#6b6f8c] text-[10px]">
                {selV.sku}
              </span>
            </>
          )}
        </nav>

        {/* Main grid */}
        <div
          className="grid gap-5 sm:gap-[clamp(22px,4vw,56px)]"
          style={{
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,370px),1fr))",
          }}
        >
          {/* Gallery */}
          <div className="sm:sticky sm:top-4 sm:self-start anim-fade-up d1">
            <MediaGallery media={media} />
          </div>

          {/* Product info */}
          <section
            className="flex flex-col gap-4 sm:gap-5"
            aria-label="Product details"
          >
            {product.subcategory_name && (
              <div className="anim-fade-up d1">
                <span className="font-inter inline-flex items-center gap-1 px-[10px] py-[3px] rounded bg-[#eef0fd] text-[#1a23c7] text-[10px] font-medium tracking-[.06em] uppercase">
                  {product.subcategory_name}
                </span>
              </div>
            )}

            <div className="anim-fade-up d2">
              <h1 className="font-inter text-[1.5rem] sm:text-[clamp(1.6rem,3vw,2.1rem)] font-semibold text-[#14161f] leading-tight tracking-[-0.02em]">
                {product.name}
              </h1>
              <div className="w-8 h-[2px] bg-[#1a23c7] rounded-[1px] mt-2" />
            </div>

            <div className="anim-fade-up d3 flex items-center gap-2 sm:gap-3 flex-wrap">
              {price ? (
                <>
                  <span className="ff-mono text-[1.8rem] sm:text-[clamp(1.6rem,2.8vw,2.1rem)] font-semibold text-[#14161f] tracking-[-0.01em]">
                    ₹{price.toLocaleString()}
                  </span>
                  {disc && (
                    <>
                      <span className="ff-mono text-[0.9rem] sm:text-[1rem] text-[#a8accc] line-through">
                        ₹{mrp.toLocaleString()}
                      </span>
                      <span className="font-inter inline-flex items-center gap-1 px-[10px] py-[3px] rounded bg-[#fef2f2] text-[#d42b2b] text-[10px] font-medium tracking-[.06em] uppercase">
                        Save {disc}%
                      </span>
                    </>
                  )}
                </>
              ) : (
                <span className="text-[13px] text-[#6b6f8c]">
                  Select a variant to see price
                </span>
              )}
            </div>

            {selV && (
              <div className="anim-fade-up d3 flex items-center gap-2 flex-wrap">
                {oos ? (
                  <span className="font-inter inline-flex items-center gap-1 px-[10px] py-[3px] rounded bg-[#fef2f2] text-[#d42b2b] text-[10px] font-medium tracking-[.06em] uppercase">
                    <span className="w-[5px] h-[5px] rounded-full bg-current" />{" "}
                    Out of Stock
                  </span>
                ) : lim ? (
                  <span className="font-inter inline-flex items-center gap-1 px-[10px] py-[3px] rounded bg-[#fff9f0] text-[#8a4800] text-[10px] font-medium tracking-[.06em] uppercase">
                    <span className="w-[5px] h-[5px] rounded-full bg-current dot-pulse" />{" "}
                    Only {stock} left
                  </span>
                ) : (
                  <span className="font-inter inline-flex items-center gap-1 px-[10px] py-[3px] rounded bg-[#f0faf5] text-[#166b3e] text-[10px] font-medium tracking-[.06em] uppercase">
                    <span className="w-[5px] h-[5px] rounded-full bg-current" />{" "}
                    In Stock · {stock} units
                  </span>
                )}
              </div>
            )}

            {/* Cart error */}
            {cartError && (
              <div
                className="anim-fade-in flex items-start gap-2 px-3 py-[10px] bg-[#fef2f2] border border-[1.5px] border-[#fca5a5] rounded-md"
                role="alert"
              >
                <I.Warn />
                <p className="font-inter text-[11px] text-[#d42b2b] font-medium leading-relaxed flex-1">
                  {cartError}
                </p>
                <button
                  className="text-[#d42b2b] bg-transparent border-0 cursor-pointer flex-shrink-0"
                  onClick={() => setCartError("")}
                  aria-label="Dismiss error"
                >
                  <I.Close />
                </button>
              </div>
            )}

            {grps.map(({ type, label, options }) => (
              <div key={type} className="anim-fade-up d4">
                <AttrSel
                  type={type}
                  label={label}
                  options={options}
                  selected={selAttrs[type]}
                  onSelect={pickAttr}
                  variants={avV}
                  allSel={selAttrs}
                />
              </div>
            ))}

            {/* Desktop CTA */}
            <div className="hidden sm:flex anim-fade-up d5 flex-col gap-[9px] pt-[2px]">
              <div className="flex items-center gap-[9px] flex-wrap">
                <QtyStepper />
                <CartBtn />
                <BuyBtn />
              </div>
              <div className="flex gap-[9px]">
                <WishBtn />
                <ShareBtn />
              </div>
            </div>
            {/* Mobile sticky CTA — premium bar */}
            <div className="mob-cta" role="group" aria-label="Purchase actions">
              {/* Price + qty column */}
              <div className="grid justify-center flex-shrink-0 min-w-0">
                {/* {price && (
                  <span className="ff-mono text-[15px] font-semibold text-[#14161f] leading-tight">
                    ₹{price.toLocaleString()}
                  </span>
                )} */}
                <div className="flex items-center gap-[6px] mt-[3px]">
                  <button
                    className="w-7 h-7 rounded-md bg-[#f0f1f6] border-0 cursor-pointer flex items-center justify-center text-[#1a23c7] text-base font-semibold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#eef0fd] transition-colors"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1 || oos}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <output className="ff-mono text-[13px] font-semibold text-[#14161f] w-5 text-center">
                    {qty}
                  </output>
                  <button
                    className="w-7 h-7 rounded-md bg-[#f0f1f6] border-0 cursor-pointer flex items-center justify-center text-[#1a23c7] text-base font-semibold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#eef0fd] transition-colors"
                    onClick={() => setQty((q) => Math.min(maxQ, q + 1))}
                    disabled={qty >= maxQ || oos}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Divider */}
              <div className="w-px self-stretch bg-[#e4e6f0] flex-shrink-0 mx-1" />

              {/* Action buttons */}
              <div className="flex gap-[7px] flex-1 min-w-0">
                <CartBtn compact />
                <BuyBtn compact />
              </div>
            </div>

            {/* Trust badges */}
            <div className="anim-fade-up d6 grid grid-cols-3 gap-2 pt-[10px] border-t border-[1.5px] border-[#d8dae6]">
              {[
                { icon: <I.Truck />, t: "Free Delivery", s: "Orders ₹500+" },
                {
                  icon: <I.Shield />,
                  t: "Secure Payment",
                  s: "100% protected",
                },
                { icon: <I.Box />, t: "Easy Returns", s: "7-day policy" },
              ].map(({ icon, t, s }) => (
                <div
                  key={t}
                  className="trust-card bg-white border border-[1.5px] border-[#d8dae6] rounded-lg px-1 sm:px-2 py-3 sm:py-[14px] flex flex-col items-center gap-1 sm:gap-[5px] text-center transition-all duration-150"
                >
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#eef0fd] flex items-center justify-center text-[#1a23c7]">
                    {icon}
                  </div>
                  <p className="font-inter text-[10px] sm:text-[11px] font-medium text-[#14161f] leading-tight">
                    {t}
                  </p>
                  <p className="font-inter text-[9px] sm:text-[10px] text-[#6b6f8c] leading-tight">
                    {s}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Tabs */}
        <section
          className="mt-8 sm:mt-12 bg-white border border-[1.5px] border-[#d8dae6] rounded-lg overflow-hidden"
          aria-label="Product information tabs"
        >
          <div
            className="flex border-b border-[1.5px] border-[#d8dae6] overflow-x-auto no-scroll"
            role="tablist"
          >
            {[
              { k: "description", l: "Description" },
              { k: "specifications", l: "Specs" },
              { k: "variants", l: `Variants (${avV.length})` },
            ].map((t) => (
              <button
                key={t.k}
                role="tab"
                aria-selected={tab === t.k}
                aria-controls={`tab-${t.k}`}
                className={`font-inter flex-1 sm:flex-none px-4 sm:px-5 py-[13px] text-[10px] sm:text-[11px] font-medium tracking-[.08em] uppercase border-0 bg-transparent cursor-pointer whitespace-nowrap transition-all duration-150 border-b-2 tap44 ${tab === t.k ? "text-[#1a23c7] border-b-[#1a23c7] font-semibold" : "text-[#6b6f8c] border-b-transparent hover:text-[#14161f]"}`}
                onClick={() => setTab(t.k)}
              >
                {t.l}
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-[22px]">
            {tab === "description" && (
              <div id="tab-description" role="tabpanel">
                <p
                  className={`text-[13px] sm:text-sm leading-relaxed font-normal ${product.description ? "text-[#1e2030]" : "text-[#6b6f8c]"}`}
                >
                  {product.description || "No description available."}
                </p>
              </div>
            )}

            {tab === "specifications" && (
              <div id="tab-specifications" role="tabpanel">
                {product.specifications?.length > 0 ? (
                  <div className="border border-[1.5px] border-[#d8dae6] rounded overflow-hidden">
                    {product.specifications.map((s) => (
                      <dl
                        key={s.id}
                        className="spec-row grid"
                        style={{ gridTemplateColumns: "1fr 2fr" }}
                      >
                        <dt className="px-3 sm:px-4 py-[9px] sm:py-[10px] text-[11px] sm:text-[12px] font-medium text-[#6b6f8c] capitalize">
                          {s.key}
                        </dt>
                        <dd className="px-3 sm:px-4 py-[9px] sm:py-[10px] text-[11px] sm:text-[12px] text-[#14161f] font-normal">
                          {s.value}
                        </dd>
                      </dl>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-[#6b6f8c]">
                    No specifications available.
                  </p>
                )}
              </div>
            )}

            {tab === "variants" && (
              <div
                id="tab-variants"
                role="tabpanel"
                className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0"
              >
                <table
                  className="w-full border-collapse"
                  style={{ minWidth: 460 }}
                >
                  <thead>
                    <tr>
                      {["SKU", "Attributes", "Price", "MRP", "Stock"].map(
                        (h) => (
                          <th
                            key={h}
                            className="font-inter text-left px-[10px] sm:px-[13px] py-[9px] text-[9px] sm:text-[10px] font-semibold uppercase tracking-[.1em] text-[#6b6f8c] border-b border-[1.5px] border-[#d8dae6]"
                          >
                            {h}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {avV.map((v) => {
                      const on = selV?.id === v.id;
                      return (
                        <tr
                          key={v.id}
                          className={`variant-row ${on ? "selected" : ""}`}
                          onClick={() => {
                            setSelAttrs(attrsFromVariant(v));
                            setQty(1);
                            nav(`/products/${product.sku}/${v.sku}`);
                          }}
                        >
                          <td className="ff-mono px-[10px] sm:px-[13px] py-[10px] text-[10px] sm:text-[11px] text-[#6b6f8c] border-b border-[#d8dae6]">
                            {v.sku}
                          </td>
                          <td className="px-[10px] sm:px-[13px] py-[10px] border-b border-[#d8dae6]">
                            <div className="flex flex-wrap gap-1">
                              {v.attributes_details?.map((a) => (
                                <span
                                  key={a.id}
                                  className="font-inter px-[6px] py-[2px] bg-[#f0f1f6] border border-[#d8dae6] rounded text-[10px] sm:text-[11px] text-[#14161f] font-medium capitalize"
                                >
                                  {a.name}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="ff-mono px-[10px] sm:px-[13px] py-[10px] font-semibold text-[#1a23c7] border-b border-[#d8dae6] text-[11px] sm:text-[12px]">
                            ₹{(+v.price).toLocaleString()}
                          </td>
                          <td className="ff-mono px-[10px] sm:px-[13px] py-[10px] text-[#6b6f8c] line-through border-b border-[#d8dae6] text-[11px] sm:text-[12px]">
                            ₹{(+v.mrp).toLocaleString()}
                          </td>
                          <td className="px-[10px] sm:px-[13px] py-[10px] border-b border-[#d8dae6]">
                            <span
                              className={`font-inter text-[11px] sm:text-[12px] font-semibold ${v.stock === 0 ? "text-[#d42b2b]" : v.stock <= 4 ? "text-[#8a4800]" : "text-[#166b3e]"}`}
                            >
                              {v.stock === 0 ? "Sold Out" : v.stock}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Related products */}
        {related.length > 0 && (
          <section className="mt-10 sm:mt-[52px]" aria-label="Related products">
            <div className="flex items-end justify-between mb-4 sm:mb-[22px] gap-3">
              <div>
                <h2 className="font-inter text-[1.15rem] sm:text-[1.4rem] font-semibold text-[#14161f] tracking-[-0.01em]">
                  You May Also Like
                </h2>
                <div className="w-8 h-[2px] bg-[#1a23c7] rounded-[1px] mt-[5px] sm:mt-[6px]" />
              </div>
              <button
                className="font-inter text-[11px] font-medium tracking-[.08em] uppercase text-[#1a23c7] bg-transparent border-0 cursor-pointer tap44"
                onClick={() => nav("/products")}
              >
                View All →
              </button>
            </div>
            <div
              className="grid gap-x-[10px] sm:gap-x-[14px] gap-y-[10px]"
              style={{
                gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))",
              }}
            >
              {related.map((p) => (
                <RelatedCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        <div className="mt-8 sm:mt-11 hidden sm:block">
          <button
            className="font-inter inline-flex items-center gap-[5px] text-[11px] font-medium tracking-[.08em] uppercase text-[#6b6f8c] bg-transparent border-0 cursor-pointer hover:text-[#1a23c7]"
            onClick={() => nav(-1)}
          >
            <I.Back /> Back to Products
          </button>
        </div>

        {/* Spacer for mobile sticky CTA */}
        <div className="mob-cta-spacer" />
      </div>
    </div>
  );
}
