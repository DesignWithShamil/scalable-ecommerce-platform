import React, { useState, useEffect, useCallback, memo } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCart,
  updateCartItem,
  deleteCartItem,
  clearCart,
} from "../../services/api/order/cartApi";
import { getProducts } from "../../services/api/productAddApi";
import { useDispatch } from "react-redux";
import {
  setCart,
  removeFromCart,
  clearCartState,
} from "../../features/cart/cartSlice";


/* ─── Auth helper ────────────────────────────────────────────────────────────── */
const isLoggedIn = () =>
  !!(
    localStorage.getItem("token") ||
    sessionStorage.getItem("token") ||
    localStorage.getItem("access") ||
    sessionStorage.getItem("access")
  );

/* ─── Fonts & Global Styles ─────────────────────────────────────────────────── */
const FontLoader = memo(() => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');
    *, *::before, *::after { box-sizing: border-box; }
    .ff-mono    { font-family: 'DM Mono', monospace !important; }
    .font-inter { font-family: 'Inter', sans-serif !important; }

    @keyframes fadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
    @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
    @keyframes shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
    @keyframes spin-cw { to{transform:rotate(360deg)} }
    @keyframes slideUp { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:none} }
    @keyframes blink   { 0%,100%{opacity:1} 50%{opacity:.3} }

    .anim-fade-up { animation:fadeUp .42s cubic-bezier(.16,1,.3,1) both; }
    .anim-fade-in { animation:fadeIn .3s ease both; }
    .d1{animation-delay:.04s} .d2{animation-delay:.08s} .d3{animation-delay:.13s}
    .d4{animation-delay:.18s} .d5{animation-delay:.23s} .d6{animation-delay:.28s}
    .spin-loader { animation:spin-cw .65s linear infinite; }
    .dot-pulse   { animation:blink 1.4s infinite; display:inline-block; }

    .skeleton {
      background:linear-gradient(90deg,#d8dae6 25%,#c8cad8 50%,#d8dae6 75%);
      background-size:600px 100%; animation:shimmer 1.4s infinite; border-radius:4px;
    }

    /* Cart item */
    .cart-item { transition:box-shadow .15s,border-color .15s; }
    .cart-item:hover { border-color:#c0c4e0 !important; box-shadow:0 2px 14px rgba(26,35,199,.06); }
    .cart-item-oos { opacity:.78; }

    /* OOS thumbnail overlay */
    .img-oos-cover {
      position:absolute; inset:0;
      background:rgba(240,241,246,.75);
      display:flex; align-items:center; justify-content:center;
      border-radius:6px;
    }

    /* Remove btn */
    .remove-btn { transition:color .12s,background .12s; }
    .remove-btn:hover { color:#d42b2b !important; background:#fef2f2 !important; }

    /* Qty adjusted hint */
    .qty-adj-pill {
      display:inline-flex; align-items:center; gap:4px;
      background:#fff9f0; border:1px solid #fed7aa; border-radius:20px;
      padding:2px 7px; animation:fadeIn .3s ease;
    }

    .no-scroll { scrollbar-width:none; }
    .no-scroll::-webkit-scrollbar { display:none; }

    /* Modal */
    .modal-backdrop {
      position:fixed; inset:0; z-index:200;
      background:rgba(14,16,30,.48); backdrop-filter:blur(3px);
      display:flex; align-items:center; justify-content:center; padding:20px;
      animation:fadeIn .2s ease;
    }
    .modal-box {
      background:#fff; border-radius:12px;
      box-shadow:0 24px 80px rgba(0,0,0,.22);
      width:100%; max-width:400px;
      padding:28px 24px 24px;
      animation:slideUp .3s cubic-bezier(.16,1,.3,1);
    }

    /* OOS warning banner */
    .oos-banner {
      background:#fff9f0; border:1.5px solid #fed7aa; border-radius:8px;
      padding:12px 14px; display:flex; align-items:flex-start; gap:10px;
      animation:fadeIn .3s ease;
    }

    /* Mobile checkout bar */
    @media (max-width:639px) {
      .tap44 { min-height:44px !important; }
      .mob-checkout {
       
        background:#fff; border-top:1.5px solid #d8dae6;
        padding:12px 16px calc(12px + env(safe-area-inset-bottom));
        box-shadow:0 -4px 20px rgba(0,0,0,.08);
      }
      .mob-checkout-spacer { height:100px; }
    }
    @media (min-width:640px) {
      .mob-checkout { display:none !important; }
      .mob-checkout-spacer { display:none; }
    }
  `}</style>
));

/* ─── Icons ──────────────────────────────────────────────────────────────────── */
const I = {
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
  Trash: () => (
    <svg
      width={13}
      height={13}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" />
    </svg>
  ),
  CartEmpty: () => (
    <svg
      width={38}
      height={38}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#a8accc"
      strokeWidth={1.4}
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
  Tag: () => (
    <svg
      width={13}
      height={13}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  ),
  Warn: () => (
    <svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  WarnSm: () => (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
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
  ClearAll: () => (
    <svg
      width={13}
      height={13}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6M9 6V4h6v2" />
    </svg>
  ),
  Shop: () => (
    <svg
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  Lock: () => (
    <svg
      width={32}
      height={32}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#a8accc"
      strokeWidth={1.4}
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  OosX: () => (
    <svg
      width={11}
      height={11}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
    </svg>
  ),
  Info: () => (
    <svg
      width={10}
      height={10}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

/* ─── Stock Badge ─────────────────────────────────────────────────────────────── */
function StockBadge({ stock, wasReduced, originalQty, newQty }) {
  if (stock === 0)
    return (
      <span className="inline-flex items-center gap-[4px] font-inter text-[9px] font-semibold px-[7px] py-[3px] rounded-[4px] bg-[#fef2f2] text-[#d42b2b] border border-[#fca5a5]">
        <I.OosX /> Out of Stock
      </span>
    );

  return (
    <div className="flex flex-col gap-[4px]">
      {stock <= 5 && (
        <span className="inline-flex items-center gap-[4px] font-inter text-[9px] font-semibold px-[7px] py-[3px] rounded-[4px] bg-[#fff9f0] text-[#8a4800] border border-[#fed7aa]">
          <span className="dot-pulse w-[5px] h-[5px] rounded-full bg-current" />
          Only {stock} left
        </span>
      )}
      {wasReduced && (
        <span className="qty-adj-pill font-inter text-[9px] text-[#8a4800]">
          <I.Info />
          Qty reduced {originalQty} → {newQty} (only {stock} in stock)
        </span>
      )}
    </div>
  );
}

/* ─── OOS Reason (per-item inline explanation) ────────────────────────────────── */
function OosReason({ reason }) {
  if (!reason) return null;
  return (
    <div className="flex items-start gap-[5px] px-[8px] py-[6px] bg-[#fef2f2] border border-[#fca5a5] rounded-[5px] mt-[5px]">
      <span className="text-[#d42b2b] flex-shrink-0 mt-[1px]">
        <I.WarnSm />
      </span>
      <p className="font-inter text-[9px] sm:text-[10px] text-[#d42b2b] leading-[1.5]">
        {reason}
      </p>
    </div>
  );
}

/* ─── Confirm Modal ───────────────────────────────────────────────────────────── */
function ConfirmModal({
  message,
  onConfirm,
  onCancel,
  loading,
  confirmLabel = "Remove",
}) {
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3 mb-5">
          <div className="w-9 h-9 rounded-full bg-[#fef2f2] flex items-center justify-center text-[#d42b2b] flex-shrink-0 mt-[1px]">
            <I.Warn />
          </div>
          <div>
            <p className="font-inter text-[14px] font-semibold text-[#14161f] mb-1">
              Are you sure?
            </p>
            <p className="font-inter text-[12px] text-[#6b6f8c] leading-[1.6]">
              {message}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            className="font-inter flex-1 py-[10px] rounded-[6px] border-[1.5px] border-[#d8dae6] bg-white text-[#6b6f8c] text-[11px] font-medium tracking-[.06em] uppercase cursor-pointer hover:border-[#1a23c7] hover:text-[#1a23c7] transition-all tap44"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="font-inter flex-1 py-[10px] rounded-[6px] bg-[#d42b2b] text-white text-[11px] font-medium tracking-[.06em] uppercase cursor-pointer hover:bg-[#b91c1c] transition-all flex items-center justify-center gap-2 disabled:opacity-60 tap44"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white spin-loader" />
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── OOS Checkout Gate Modal ─────────────────────────────────────────────────── */
function OosCheckoutModal({ oosItems, onRemoveAll, onCancel, loading }) {
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3 mb-4">
          <div className="w-9 h-9 rounded-full bg-[#fef2f2] flex items-center justify-center text-[#d42b2b] flex-shrink-0 mt-[1px]">
            <I.Warn />
          </div>
          <div>
            <p className="font-inter text-[14px] font-semibold text-[#14161f] mb-1">
              Items out of stock
            </p>
            <p className="font-inter text-[12px] text-[#6b6f8c] leading-[1.6]">
              Remove {oosItems.length} out-of-stock item
              {oosItems.length > 1 ? "s" : ""} to proceed to checkout.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-[6px] mb-5 max-h-[210px] overflow-y-auto no-scroll">
          {oosItems.map((item) => {
            const name = item._liveName ?? item.product_name ?? "Product";
            const image = item._liveImage ?? null;
            const attrs = item._liveAttrs ?? item.attributes_details ?? [];
            return (
              <div
                key={item.id}
                className="flex items-center gap-2 p-2 bg-[#fef2f2] rounded-[6px] border border-[#fca5a5]"
              >
                <div className="w-9 h-9 rounded-[5px] overflow-hidden bg-[#f0f1f6] flex-shrink-0">
                  {image ? (
                    <img
                      src={image}
                      alt={name}
                      className="w-full h-full object-cover block"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[14px]">
                      📦
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-inter text-[11px] font-medium text-[#14161f] truncate">
                    {name}
                  </p>
                  {attrs.length > 0 && (
                    <p className="font-inter text-[10px] text-[#6b6f8c] truncate">
                      {attrs.map((a) => a.name).join(" · ")}
                    </p>
                  )}
                  {item._oosReason && (
                    <p className="font-inter text-[9px] text-[#d42b2b] mt-[2px] truncate">
                      {item._oosReason}
                    </p>
                  )}
                </div>
                <span className="font-inter text-[8px] font-bold px-[6px] py-[2px] rounded bg-[#d42b2b] text-white whitespace-nowrap flex-shrink-0 uppercase tracking-[.04em]">
                  Out of Stock
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex gap-2">
          <button
            className="font-inter flex-1 py-[10px] rounded-[6px] border-[1.5px] border-[#d8dae6] bg-white text-[#6b6f8c] text-[11px] font-medium tracking-[.06em] uppercase cursor-pointer hover:border-[#1a23c7] hover:text-[#1a23c7] transition-all tap44"
            onClick={onCancel}
          >
            Go Back
          </button>
          <button
            className="font-inter flex-1 py-[10px] rounded-[6px] bg-[#d42b2b] text-white text-[11px] font-medium tracking-[.06em] uppercase cursor-pointer hover:bg-[#b91c1c] transition-all flex items-center justify-center gap-2 disabled:opacity-60 tap44"
            onClick={onRemoveAll}
            disabled={loading}
          >
            {loading ? (
              <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white spin-loader" />
            ) : (
              "Remove & Checkout"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   LIVE STOCK ENRICHMENT — fetches product data from getProducts() and enriches
   each cart item with:
     _liveStock    → authoritative stock from product backend
     _liveImage    → first image from product.media
     _liveName     → product.name
     _livePrice    → variant.price
     _liveMrp      → variant.mrp
     _liveAttrs    → variant.attributes_details
     _productSku   → product.sku
     _variantSku   → variant.sku
     _oosReason    → human-readable explanation (why is this OOS now?)
     _originalQty  → original cart qty before auto-clamping
═══════════════════════════════════════════════════════════════════════════════ */

function buildOosReason(
  cartStock,
  liveStock,
  variantExistsInProduct,
  isVariantActive,
) {
  if (!variantExistsInProduct)
    return "This variant is no longer offered by the store.";
  if (!isVariantActive)
    return "This product has been deactivated by the store.";
  if (liveStock === 0 && cartStock > 0)
    return "This item sold out after you added it to your cart.";
  return "This item is currently out of stock.";
}

async function buildLiveMap(cartItems) {
  // Collect unique product SKUs
  const skuSet = new Set(
    cartItems
      .map((i) => i.product_sku ?? i.variant_details?.product_sku ?? null)
      .filter(Boolean),
  );

  // Fetch each product
  const productCache = {};
  await Promise.all(
    [...skuSet].map(async (sku) => {
      try {
        const res = await getProducts({ sku });
        const data = res.data ?? res;
        const list = data?.results ?? (Array.isArray(data) ? data : []);
        const prod = list.find((p) => p.sku === sku) ?? list[0] ?? null;
        if (prod) productCache[sku] = prod;
      } catch {
        /* skip */
      }
    }),
  );

  // Build cartItemId → live info
  const liveMap = new Map();

  cartItems.forEach((item) => {
    const pSku = item.product_sku ?? item.variant_details?.product_sku ?? null;
    const vSku = item.variant_sku ?? item.variant_details?.sku ?? null;
    const vId =
      typeof item.variant === "number"
        ? item.variant
        : (item.variant?.id ?? null);
    const cartStock = +(item.stock ?? item.variant_details?.stock ?? 0);

    const prod = pSku ? productCache[pSku] : null;
    if (!prod) return;

    const allVariants = prod.variants ?? [];
    // Find variant in ALL variants (active or not) for OOS reason detection
    const rawVariant =
      allVariants.find(
        (v) => (vSku && v.sku === vSku) || (vId && v.id === vId),
      ) ?? null;
    // Only active variants for stock/price
    const activeVariant =
      allVariants
        .filter((v) => v.is_active !== false)
        .find((v) => (vSku && v.sku === vSku) || (vId && v.id === vId)) ?? null;

    const variantExistsInProduct = !!rawVariant;
    const isVariantActive = rawVariant ? rawVariant.is_active !== false : false;

    const liveStock = activeVariant ? +activeVariant.stock : 0;

    // Best image: first image-type media from product
    const media = prod.media ?? [];
    const imgObj = media.find((m) => m.media_type === "image");
    const liveImage = imgObj?.file ?? imgObj?.url ?? null;

    const oosReason =
      liveStock === 0
        ? buildOosReason(
            cartStock,
            liveStock,
            variantExistsInProduct,
            isVariantActive,
          )
        : null;

    liveMap.set(item.id, {
      liveStock,
      liveImage,
      liveName: prod.name,
      livePrice: activeVariant ? +activeVariant.price : +(item.price ?? 0),
      liveMrp: activeVariant ? +activeVariant.mrp : +(item.mrp ?? 0),
      liveAttrs:
        activeVariant?.attributes_details ?? item.attributes_details ?? [],
      productSku: prod.sku,
      variantSku: activeVariant?.sku ?? rawVariant?.sku ?? vSku,
      oosReason,
    });
  });

  return liveMap;
}

/* ─── Cart Item Row ───────────────────────────────────────────────────────────── */
function CartItemRow({ item, onRemove, onQtyChange, removing, qtyLoading }) {
  const nav = useNavigate();

  // Live data (enriched from getProducts) takes priority over cart API data
  const name =
    item._liveName ??
    item.product_name ??
    item.variant_details?.product_name ??
    "Product";
  const productSku =
    item._productSku ??
    item.product_sku ??
    item.variant_details?.product_sku ??
    null;
  const variantSku =
    item._variantSku ?? item.variant_sku ?? item.variant_details?.sku ?? null;
  const price = +(
    item._livePrice ??
    item.price ??
    item.variant_details?.price ??
    0
  );
  const mrp = +(item._liveMrp ?? item.mrp ?? item.variant_details?.mrp ?? 0);
  const attrs =
    item._liveAttrs ??
    item.attributes_details ??
    item.variant_details?.attributes_details ??
    [];

  // Live stock is authoritative once enrichment runs
  const stock =
    item._liveStock !== undefined
      ? item._liveStock
      : +(item.stock ?? item.variant_details?.stock ?? 0);

  // Image: live product image first, then cart image fields
  const image =
    item._liveImage ??
    (() => {
      const raw = item.images ?? item.variant_details?.images ?? null;
      if (Array.isArray(raw) && raw.length > 0)
        return raw[0]?.file ?? raw[0]?.url ?? raw[0];
      return item.image ?? item.variant_details?.image ?? null;
    })();

  const isOos = stock === 0;
  const isLimited = !isOos && stock <= 5;
  const disc = mrp > price ? Math.round((1 - price / mrp) * 100) : null;
  // Max qty is capped to live stock (never > 10)
  const maxQ = isOos ? 0 : Math.min(stock, 10);
  // Was qty auto-clamped during enrichment?
  const wasReduced =
    !isOos && !!item._originalQty && item._originalQty > item.quantity;
  const lineTotal = price * item.quantity;

  const goToProduct = () => {
    if (productSku)
      nav(`/products/${productSku}${variantSku ? `/${variantSku}` : ""}`);
  };

  return (
    <div
      className={`cart-item anim-fade-up bg-white border-[1.5px] rounded-lg p-3 sm:p-4 flex gap-3 sm:gap-4 ${isOos ? "border-[#fca5a5] cart-item-oos" : "border-[#d8dae6]"}`}
    >
      {/* ── Thumbnail ── */}
      <button
        className="flex-shrink-0 w-[72px] h-[80px] sm:w-[88px] sm:h-[96px] rounded-[6px] overflow-hidden bg-[#e8e9f0] border-0 cursor-pointer p-0 relative"
        onClick={goToProduct}
        title={name}
      >
        {image ? (
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover block"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[22px]">
            📦
          </div>
        )}
        {isOos && (
          <div className="img-oos-cover">
            <span className="font-inter text-[8px] font-bold tracking-[.06em] uppercase text-[#d42b2b] bg-white/92 px-[6px] py-[2px] rounded-[3px]">
              Sold Out
            </span>
          </div>
        )}
      </button>

      {/* ── Info ── */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            {/* Name */}
            <button
              className="font-inter text-[13px] sm:text-[14px] font-medium text-[#14161f] leading-[1.3] text-left hover:text-[#1a23c7] transition-colors bg-transparent border-0 cursor-pointer p-0 block w-full"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
              onClick={goToProduct}
            >
              {name}
            </button>

            {/* Attribute chips */}
            {attrs.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-[5px]">
                {attrs.map((a, i) => (
                  <span
                    key={a.id ?? i}
                    className="font-inter px-[6px] py-[2px] bg-[#f0f1f6] border border-[#d8dae6] rounded-[3px] text-[9px] sm:text-[10px] text-[#6b6f8c] font-medium capitalize"
                  >
                    {a.name}
                  </span>
                ))}
              </div>
            )}

            {/* Stock badge */}
            <div className="mt-[6px] mb-[2px]">
              <StockBadge
                stock={stock}
                wasReduced={wasReduced}
                originalQty={item._originalQty}
                newQty={item.quantity}
              />
            </div>

            {/* OOS reason — explains WHY it's OOS */}
            {isOos && <OosReason reason={item._oosReason} />}

            {/* SKU */}
            {variantSku && (
              <p className="ff-mono text-[9px] text-[#a8accc] mt-[4px]">
                SKU: {variantSku}
              </p>
            )}

            {/* Price */}
            <div className="flex items-center gap-[6px] mt-[5px] flex-wrap">
              <span
                className={`ff-mono text-[13px] sm:text-[14px] font-semibold ${isOos ? "text-[#a8accc] line-through" : "text-[#14161f]"}`}
              >
                ₹{price.toLocaleString()}
              </span>
              {disc && !isOos && (
                <>
                  <span className="ff-mono text-[11px] text-[#a8accc] line-through">
                    ₹{mrp.toLocaleString()}
                  </span>
                  <span className="font-inter text-[9px] font-semibold px-[6px] py-[2px] rounded bg-[#fef2f2] text-[#d42b2b]">
                    −{disc}%
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Remove */}
          <button
            className="remove-btn flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-[6px] bg-[#f0f1f6] border-0 cursor-pointer flex items-center justify-center text-[#6b6f8c] disabled:opacity-40"
            onClick={() => onRemove(item.id)}
            disabled={removing}
            title="Remove item"
          >
            {removing ? (
              <span className="w-3 h-3 rounded-full border-2 border-[#d8dae6] border-t-[#d42b2b] spin-loader" />
            ) : (
              <I.Trash />
            )}
          </button>
        </div>

        {/* ── Bottom: qty stepper + line total ── */}
        <div className="flex items-center justify-between mt-3 gap-2 flex-wrap">
          {isOos ? (
            <p className="font-inter text-[10px] text-[#d42b2b] font-medium">
              Remove this item to checkout
            </p>
          ) : (
            <div className="flex flex-col items-start gap-[3px]">
              <div className="flex items-center border-[1.5px] border-[#d8dae6] rounded-[6px] overflow-hidden bg-white">
                {/* − button: min = 1 */}
                <button
                  className="w-[32px] h-[34px] sm:w-[36px] sm:h-[36px] bg-transparent border-0 cursor-pointer flex items-center justify-center text-[#6b6f8c] text-base hover:bg-[#eef0fd] hover:text-[#1a23c7] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  onClick={() => onQtyChange(item.id, item.quantity - 1)}
                  disabled={item.quantity <= 1 || qtyLoading}
                >
                  −
                </button>
                <span className="ff-mono w-8 sm:w-9 text-center text-[12px] font-semibold text-[#14161f] border-l-[1.5px] border-r-[1.5px] border-[#d8dae6] py-[7px]">
                  {qtyLoading ? (
                    <span className="flex items-center justify-center">
                      <span className="w-3 h-3 rounded-full border-2 border-[#d8dae6] border-t-[#1a23c7] spin-loader" />
                    </span>
                  ) : (
                    item.quantity
                  )}
                </span>
                {/* + button: max = min(liveStock, 10) */}
                <button
                  className="w-[32px] h-[34px] sm:w-[36px] sm:h-[36px] bg-transparent border-0 cursor-pointer flex items-center justify-center text-[#6b6f8c] text-base hover:bg-[#eef0fd] hover:text-[#1a23c7] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  onClick={() => onQtyChange(item.id, item.quantity + 1)}
                  disabled={item.quantity >= maxQ || qtyLoading}
                >
                  +
                </button>
              </div>
              {/* Stock limit hint under stepper */}
              {isLimited && (
                <span className="font-inter text-[9px] text-[#8a4800] font-medium flex items-center gap-[3px]">
                  <I.Info /> Max {maxQ} available
                </span>
              )}
            </div>
          )}

          {/* Line total */}
          {!isOos && (
            <div className="text-right">
              <p className="font-inter text-[9px] font-medium tracking-[.08em] uppercase text-[#a8accc] mb-[1px]">
                Subtotal
              </p>
              <p className="ff-mono text-[14px] sm:text-[15px] font-semibold text-[#14161f]">
                ₹{lineTotal.toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Empty State ─────────────────────────────────────────────────────────────── */
function EmptyCart() {
  const nav = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center py-20 sm:py-28 gap-5 anim-fade-in">
      <div className="w-20 h-20 rounded-full bg-[#eef0fd] flex items-center justify-center">
        <I.CartEmpty />
      </div>
      <div className="text-center">
        <h2 className="font-inter text-[1.1rem] font-semibold text-[#14161f] mb-1">
          Your cart is empty
        </h2>
        <p className="font-inter text-[12px] text-[#6b6f8c]">
          Looks like you haven't added anything yet.
        </p>
      </div>
      <button
        className="font-inter inline-flex items-center gap-2 px-5 py-[11px] bg-[#1a23c7] text-white rounded-[6px] text-[11px] font-semibold tracking-[.1em] uppercase cursor-pointer hover:bg-[#0f1578] transition-colors tap44"
        onClick={() => nav("/products")}
      >
        <I.Shop /> Browse Products
      </button>
    </div>
  );
}

/* ─── Not Logged In ───────────────────────────────────────────────────────────── */
function NotLoggedIn() {
  const nav = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center py-20 sm:py-28 gap-5 anim-fade-in">
      <div className="w-20 h-20 rounded-full bg-[#eef0fd] flex items-center justify-center">
        <I.Lock />
      </div>
      <div className="text-center">
        <h2 className="font-inter text-[1.1rem] font-semibold text-[#14161f] mb-2">
          Please log in to view your cart
        </h2>
        <p className="font-inter text-[12px] text-[#6b6f8c] leading-[1.7]">
          Your cart is waiting — sign in to see what you've added.
        </p>
      </div>
      <div className="flex gap-3 flex-wrap justify-center">
        <button
          className="font-inter inline-flex items-center gap-2 px-6 py-[11px] bg-[#1a23c7] text-white rounded-[6px] text-[11px] font-semibold tracking-[.1em] uppercase cursor-pointer hover:bg-[#0f1578] transition-colors tap44"
          onClick={() => nav("/login", { state: { from: "/cart" } })}
        >
          Sign In
        </button>
        <button
          className="font-inter inline-flex items-center gap-2 px-6 py-[11px] bg-transparent text-[#1a23c7] border-[1.5px] border-[#1a23c7] rounded-[6px] text-[11px] font-semibold tracking-[.1em] uppercase cursor-pointer hover:bg-[#1a23c7] hover:text-white transition-all tap44"
          onClick={() => nav("/register")}
        >
          Create Account
        </button>
      </div>
      <button
        className="font-inter inline-flex items-center gap-[5px] text-[10px] font-medium tracking-[.08em] uppercase text-[#6b6f8c] bg-transparent border-0 cursor-pointer hover:text-[#1a23c7] transition-colors"
        onClick={() => nav("/products")}
      >
        <I.Shop /> Continue Browsing
      </button>
    </div>
  );
}

/* ─── Order Summary ───────────────────────────────────────────────────────────── */
function SummaryRow({ label, value, accent }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-inter text-[12px] text-[#6b6f8c]">{label}</span>
      <span
        className="ff-mono text-[12px] font-semibold"
        style={{ color: accent ?? "#14161f" }}
      >
        {value}
      </span>
    </div>
  );
}

function OrderSummary({
  subtotal,
  totalDiscount,
  delivery,
  grand,
  inStockQty,
  hasOos,
  onCheckout,
}) {
  return (
    <div className="bg-white border-[1.5px] border-[#d8dae6] rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b-[1.5px] border-[#d8dae6]">
        <p className="font-inter text-[11px] font-semibold tracking-[.1em] uppercase text-[#6b6f8c]">
          Order Summary
        </p>
      </div>
      <div className="px-4 py-4 flex flex-col gap-[10px]">
        <SummaryRow
          label={`Subtotal (${inStockQty} item${inStockQty !== 1 ? "s" : ""})`}
          value={`₹${subtotal.toLocaleString()}`}
        />
        {totalDiscount > 0 && (
          <SummaryRow
            label="Discount"
            value={`−₹${totalDiscount.toLocaleString()}`}
            accent="#166b3e"
          />
        )}
        <SummaryRow
          label="Delivery"
          value={delivery === 0 ? "FREE" : `₹${delivery}`}
          accent={delivery === 0 ? "#166b3e" : undefined}
        />
        {delivery > 0 && (
          <div className="flex items-center gap-[5px] px-[9px] py-[7px] bg-[#fff9f0] rounded-[5px] border border-[#fde68a]">
            <I.Tag />
            <p className="font-inter text-[10px] text-[#8a4800]">
              Add ₹{(500 - subtotal).toLocaleString()} more for free delivery
            </p>
          </div>
        )}
        <div className="border-t-[1.5px] border-[#d8dae6] pt-[10px] mt-[2px] flex items-center justify-between">
          <span className="font-inter text-[12px] font-semibold text-[#14161f]">
            Total
          </span>
          <span className="ff-mono text-[16px] font-semibold text-[#14161f]">
            ₹{grand.toLocaleString()}
          </span>
        </div>
        {totalDiscount > 0 && (
          <p className="font-inter text-[10px] text-[#166b3e] font-medium text-center">
            You save ₹{totalDiscount.toLocaleString()} on this order 🎉
          </p>
        )}
        {hasOos && (
          <div className="flex items-start gap-2 px-3 py-[8px] bg-[#fef2f2] border border-[#fca5a5] rounded-[6px]">
            <span className="text-[#d42b2b] flex-shrink-0 mt-[1px]">
              <I.WarnSm />
            </span>
            <p className="font-inter text-[10px] text-[#d42b2b] leading-[1.5]">
              Out-of-stock items are excluded. Remove them before checking out.
            </p>
          </div>
        )}
      </div>
      <div className="px-4 pb-3">
        <button
          className={`font-inter w-full flex items-center justify-center gap-2 px-5 py-[13px] rounded-[6px] text-[12px] font-semibold tracking-[.1em] uppercase transition-all duration-200 tap44 ${hasOos ? "bg-[#e8e9f0] text-[#a8accc] cursor-not-allowed" : "bg-[#1a23c7] text-white cursor-pointer hover:bg-[#0f1578]"}`}
          onMouseEnter={(e) => {
            if (!hasOos)
              e.currentTarget.style.boxShadow = "0 8px 22px rgba(26,35,199,.3)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = "none";
          }}
          onClick={onCheckout}
        >
          <I.Bag />
          {hasOos ? "Remove OOS Items First" : "Proceed to Checkout"}
        </button>
      </div>
      <div className="px-4 pb-4 flex items-center justify-center gap-1">
        <svg
          width={11}
          height={11}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#a8accc"
          strokeWidth={2}
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        <p className="font-inter text-[9px] text-[#a8accc] tracking-[.05em]">
          Secure & encrypted checkout
        </p>
      </div>
    </div>
  );
}

/* ─── Main Cart ───────────────────────────────────────────────────────────────── */
export default function Cart() {
  const dispatch = useDispatch();
  const nav = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stockChecking, setStockChecking] = useState(false);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [qtyLoadingId, setQtyLoadingId] = useState(null);
  const [clearLoading, setClearLoading] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);
  const [oosModal, setOosModal] = useState(false);
  const [oosRmLoading, setOosRmLoading] = useState(false);

  const loggedIn = isLoggedIn();

  /* ── Enrich cart items with live product data ── */
  const enrichWithLiveStock = useCallback(async (cartItems) => {
    setStockChecking(true);
    try {
      const liveMap = await buildLiveMap(cartItems);
      if (liveMap.size === 0) return;

      const qtyUpdates = [];

      setItems((prev) =>
        prev.map((item) => {
          const live = liveMap.get(item.id);
          if (!live) return item;

          const enriched = {
            ...item,
            _liveStock: live.liveStock,
            _liveImage: live.liveImage,
            _liveName: live.liveName,
            _livePrice: live.livePrice,
            _liveMrp: live.liveMrp,
            _liveAttrs: live.liveAttrs,
            _productSku: live.productSku,
            _variantSku: live.variantSku,
            _oosReason: live.oosReason,
          };

          // Auto-clamp qty if it exceeds live stock (min 1, max min(stock,10))
          if (
            live.liveStock > 0 &&
            item.quantity > Math.min(live.liveStock, 10)
          ) {
            const newQty = Math.min(live.liveStock, 10);
            enriched._originalQty = item.quantity;
            enriched.quantity = newQty;
            qtyUpdates.push({ id: item.id, quantity: newQty });
          }

          return enriched;
        }),
      );

      // Push auto-clamped quantities to backend silently
      if (qtyUpdates.length > 0) {
        await Promise.all(
          qtyUpdates.map(({ id, quantity }) =>
            updateCartItem(id, { quantity }).catch(() => {}),
          ),
        );
      }
    } catch {
      /* best-effort */
    } finally {
      setStockChecking(false);
    }
  }, []);

  /* ── Fetch cart, then enrich ── */
  const fetchCart = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getCart();
      const data = res.data ?? res;
      const list =
        data?.results ?? data?.items ?? (Array.isArray(data) ? data : []);
      setItems(list);
      dispatch(setCart(list)); 
      // Fire live stock check immediately after cart loads
      if (list.length > 0) enrichWithLiveStock(list);
    } catch (err) {
      if (err?.response?.status === 401) {
        nav("/login", { state: { from: "/cart" } });
        return;
      }
      setError("Failed to load cart.");
    } finally {
      setLoading(false);
    }
  }, [nav, enrichWithLiveStock]);

  useEffect(() => {
    if (!loggedIn) {
      setLoading(false);
      return;
    }
    fetchCart();
  }, [loggedIn, fetchCart]);

  /* ── Derived splits (using live stock as source of truth) ── */
  const getLiveStock = (i) =>
    i._liveStock !== undefined
      ? i._liveStock
      : +(i.stock ?? i.variant_details?.stock ?? 0);

  const oosItems = items.filter((i) => getLiveStock(i) === 0);
  const inStockItems = items.filter((i) => getLiveStock(i) > 0);
  const hasOos = oosItems.length > 0;

  /* ── Handlers ── */
  const handleRemove = (id) =>
    setConfirmModal({
      type: "item",
      id,
      message: "This item will be removed from your cart.",
    });

  const confirmRemove = async () => {
    const id = confirmModal.id;
    setRemovingId(id);
    try {
      await deleteCartItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      dispatch(removeFromCart(id));
    } catch {
      setError("Failed to remove item.");
    } finally {
      setRemovingId(null);
      setConfirmModal(null);
    }
  };

  const handleClearAll = () =>
    setConfirmModal({
      type: "all",
      message:
        "All items will be removed from your cart. This cannot be undone.",
    });

  const confirmClearAll = async () => {
    setClearLoading(true);
    try {
      await clearCart();
      setItems([]);
      dispatch(clearCartState());  
    } catch {
      setError("Failed to clear cart.");
    } finally {
      setClearLoading(false);
      setConfirmModal(null);
    }
  };

  /* Qty change — clamp to min(liveStock, 10), min 1 */
  const handleQtyChange = async (id, newQty) => {
    if (newQty < 1) return;
    const item = items.find((i) => i.id === id);
    const stock = getLiveStock(item);
    const capped = Math.min(newQty, Math.min(stock, 10));
    if (capped === item?.quantity) return;

    setQtyLoadingId(id);
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: capped } : i)),
    );
    try {
      await updateCartItem(id, { quantity: capped });
    } catch {
      fetchCart();
    } finally {
      setQtyLoadingId(null);
    }
  };

  const handleCheckout = () => {
    if (hasOos) setOosModal(true);
    else nav("/checkout");
  };

  const handleRemoveOosAndCheckout = async () => {
    setOosRmLoading(true);
    try {
      await Promise.all(oosItems.map((i) => deleteCartItem(i.id)));
      setItems((prev) => prev.filter((i) => getLiveStock(i) > 0));
      setOosModal(false);
      nav("/checkout");
    } catch {
      setError("Failed to remove out-of-stock items.");
      setOosModal(false);
    } finally {
      setOosRmLoading(false);
    }
  };

  /* ── Totals (only in-stock, using live prices) ── */
  const subtotal = inStockItems.reduce(
    (a, i) => a + +(i._livePrice ?? i.price ?? 0) * i.quantity,
    0,
  );
  const mrpTotal = inStockItems.reduce(
    (a, i) => a + +(i._liveMrp ?? i.mrp ?? 0) * i.quantity,
    0,
  );
  const totalDiscount = mrpTotal > subtotal ? mrpTotal - subtotal : 0;
  const delivery = subtotal > 0 && subtotal < 500 ? 49 : 0;
  const grand = subtotal + delivery;
  const totalQty = items.reduce((a, i) => a + i.quantity, 0);
  const inStockQty = inStockItems.reduce((a, i) => a + i.quantity, 0);

  /* ── Loading skeleton ── */
  if (loading)
    return (
      <div
        className="font-inter bg-[#f0f1f6] min-h-screen"
        style={{ WebkitFontSmoothing: "antialiased" }}
      >
        <FontLoader />
        <div className="max-w-[1100px] mx-auto px-4 sm:px-5 py-6 sm:py-8">
          <div className="skeleton h-[11px] w-[120px] mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-[120px] rounded-lg" />
              ))}
            </div>
            <div className="skeleton h-[240px] rounded-lg" />
          </div>
        </div>
      </div>
    );

  return (
    <div
      className="font-inter bg-[#f0f1f6] min-h-screen text-[#14161f]"
      style={{ WebkitFontSmoothing: "antialiased" }}
    >
      <FontLoader />

      {confirmModal && (
        <ConfirmModal
          message={confirmModal.message}
          onConfirm={
            confirmModal.type === "all" ? confirmClearAll : confirmRemove
          }
          onCancel={() => setConfirmModal(null)}
          loading={
            confirmModal.type === "all"
              ? clearLoading
              : removingId === confirmModal.id
          }
        />
      )}
      {oosModal && (
        <OosCheckoutModal
          oosItems={oosItems}
          onRemoveAll={handleRemoveOosAndCheckout}
          onCancel={() => setOosModal(false)}
          loading={oosRmLoading}
        />
      )}

      <div className="max-w-[1100px] mx-auto px-4 sm:px-5 pt-4 sm:pt-6 pb-4 sm:pb-16">
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-5 sm:mb-6">
          <div>
            <button
              className="font-inter inline-flex items-center gap-[5px] text-[10px] font-medium tracking-[.08em] uppercase text-[#6b6f8c] bg-transparent border-0 cursor-pointer hover:text-[#1a23c7] mb-2 tap44 p-0"
              onClick={() => nav("/products")}
            >
              <I.Back /> Continue Shopping
            </button>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-inter text-[1.4rem] sm:text-[1.75rem] font-semibold text-[#14161f] tracking-[-0.02em]">
                Your Cart
              </h1>
              {loggedIn && totalQty > 0 && (
                <span className="ff-mono text-[11px] font-semibold px-2 py-[3px] rounded-full bg-[#1a23c7] text-white">
                  {totalQty}
                </span>
              )}
              {loggedIn && hasOos && !stockChecking && (
                <span className="font-inter text-[9px] font-semibold px-[7px] py-[3px] rounded-full bg-[#fef2f2] text-[#d42b2b] border border-[#fca5a5]">
                  {oosItems.length} out of stock
                </span>
              )}
              {/* Checking-stock spinner */}
              {stockChecking && (
                <span className="font-inter text-[9px] text-[#6b6f8c] inline-flex items-center gap-[5px]">
                  <span className="w-3 h-3 rounded-full border-[1.5px] border-[#d8dae6] border-t-[#1a23c7] spin-loader flex-shrink-0" />
                  Checking stock…
                </span>
              )}
            </div>
          </div>
          {loggedIn && items.length > 0 && (
            <button
              className="font-inter inline-flex items-center gap-[5px] text-[10px] font-medium tracking-[.08em] uppercase text-[#6b6f8c] bg-transparent border-0 cursor-pointer hover:text-[#d42b2b] transition-colors tap44"
              onClick={handleClearAll}
            >
              <I.ClearAll /> Clear All
            </button>
          )}
        </div>

        {/* ── Error banner ── */}
        {error && (
          <div className="mb-4 flex items-center gap-2 px-4 py-3 bg-[#fef2f2] border-[1.5px] border-[#fca5a5] rounded-lg anim-fade-in">
            <span className="text-[#d42b2b] text-[12px] font-medium font-inter flex-1">
              {error}
            </span>
            <button
              className="text-[#d42b2b] bg-transparent border-0 cursor-pointer"
              onClick={() => setError("")}
            >
              <I.Close />
            </button>
          </div>
        )}

        {/* ── OOS top banner ── */}
        {loggedIn && hasOos && !stockChecking && items.length > 0 && (
          <div className="oos-banner mb-4">
            <span className="text-[#8a4800] flex-shrink-0 mt-[1px]">
              <I.WarnSm />
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-inter text-[11px] font-semibold text-[#8a4800] mb-[2px]">
                {oosItems.length} item{oosItems.length > 1 ? "s are" : " is"}{" "}
                out of stock
              </p>
              <p className="font-inter text-[10px] text-[#8a4800] leading-[1.5]">
                {oosItems.length > 1
                  ? "These items have sold out or become unavailable since you added them. They are excluded from your total."
                  : "This item has sold out or become unavailable since you added it. It is excluded from your total."}
              </p>
            </div>
            <button
              className="font-inter flex-shrink-0 text-[9px] font-bold tracking-[.05em] uppercase px-[8px] py-[5px] rounded-[5px] bg-[#8a4800] text-white cursor-pointer hover:bg-[#6e3900] transition-colors border-0 whitespace-nowrap"
              onClick={() => setOosModal(true)}
            >
              Remove All
            </button>
          </div>
        )}

        {/* ── Main content ── */}
        {!loggedIn ? (
          <NotLoggedIn />
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] xl:grid-cols-[1fr_320px] gap-5 items-start">
            {/* Items — in-stock first, OOS at bottom */}
            <div className="flex flex-col gap-3">
              {[...inStockItems, ...oosItems].map((item, idx) => (
                <div key={item.id} className={`d${Math.min(idx + 1, 6)}`}>
                  <CartItemRow
                    item={item}
                    onRemove={handleRemove}
                    onQtyChange={handleQtyChange}
                    removing={removingId === item.id}
                    qtyLoading={qtyLoadingId === item.id}
                  />
                </div>
              ))}
            </div>

            {/* Desktop summary sidebar */}
            <div className="hidden lg:block anim-fade-up d2 lg:sticky lg:top-4">
              <OrderSummary
                subtotal={subtotal}
                totalDiscount={totalDiscount}
                delivery={delivery}
                grand={grand}
                inStockQty={inStockQty}
                hasOos={hasOos}
                onCheckout={handleCheckout}
              />
            </div>
          </div>
        )}

        <div className="mob-checkout-spacer" />
      </div>

      {/* ── Mobile sticky checkout bar ── */}
      {loggedIn && items.length > 0 && (
        <div className="mob-checkout">
          <div className="flex items-center justify-between mb-2">
            <div className="flex flex-col gap-[1px]">
              <span className="font-inter text-[10px] text-[#6b6f8c] font-medium">
                {inStockQty} item{inStockQty !== 1 ? "s" : ""} · Total
              </span>
              {hasOos && !stockChecking && (
                <span className="font-inter text-[9px] text-[#d42b2b] font-medium">
                  {oosItems.length} out-of-stock excluded
                </span>
              )}
            </div>
            <span className="ff-mono text-[15px] font-semibold text-[#14161f]">
              ₹{grand.toLocaleString()}
            </span>
          </div>
          <button
            className={`font-inter w-full flex items-center justify-center gap-2 px-5 py-[13px] rounded-[6px] text-[12px] font-semibold tracking-[.1em] uppercase transition-colors tap44 ${hasOos ? "bg-[#fed7aa] text-[#8a4800] cursor-pointer" : "bg-[#1a23c7] text-white cursor-pointer hover:bg-[#0f1578]"}`}
            onClick={handleCheckout}
          >
            {hasOos ? (
              <>
                <I.WarnSm /> Remove OOS to Checkout
              </>
            ) : (
              <>
                <I.Bag /> Proceed to Checkout
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
