import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getProducts } from "../../services/api/productAddApi";
import { getTypes } from "../../services/api/typeApi";
import { getCategories } from "../../services/api/categoryApi";
import { getSubCategories } from "../../services/api/subcategoryApi";
import {
  getWishlist,
  createWishlist,
  deleteWishlist,
} from "../../services/api/wishlistApi";
import { useDispatch, useSelector } from "react-redux";
import {
  setWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../../features/wishlist/wishlistSlice";

const PAGE_SIZE = 12;
const PRICE_MIN = 0;
const PRICE_MAX = 50000;

// ─── Icons ────────────────────────────────────────────────────────────────────

const SearchIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);
const HeartIcon = ({ filled }) => (
  <svg
    className="w-4 h-4"
    fill={filled ? "#ef4444" : "none"}
    stroke={filled ? "#ef4444" : "currentColor"}
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);
const CartIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);
const EyeIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const SlidersIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <line x1="4" y1="21" x2="4" y2="14" />
    <line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" />
    <line x1="20" y1="12" x2="20" y2="3" />
    <line x1="1" y1="14" x2="7" y2="14" />
    <line x1="9" y1="8" x2="15" y2="8" />
    <line x1="17" y1="16" x2="23" y2="16" />
  </svg>
);
const GridIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </svg>
);
const ListIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);
const RefreshIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
);
const ChevronDownIcon = () => (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    viewBox="0 0 24 24"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const CheckIcon = () => (
  <svg
    className="w-3.5 h-3.5"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    viewBox="0 0 24 24"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const XIcon = () => (
  <svg
    className="w-3 h-3"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    viewBox="0 0 24 24"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const HashIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="4" y1="15" x2="20" y2="15" />
    <line x1="10" y1="3" x2="8" y2="21" />
    <line x1="16" y1="3" x2="14" y2="21" />
  </svg>
);

// ─── Custom Dropdown ──────────────────────────────────────────────────────────

function CustomSelect({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  hint = "",
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = options.find((o) => String(o.value) === String(value));

  useEffect(() => {
    const h = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative">
      {label && (
        <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">
          {label}
          {hint && (
            <span className="normal-case font-normal text-gray-300 ml-1">
              {hint}
            </span>
          )}
        </label>
      )}
      <button
        type="button"
        onClick={() => !disabled && setOpen((s) => !s)}
        disabled={disabled}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white border rounded-xl text-sm font-medium text-left transition-all duration-150 outline-none
          ${
            disabled
              ? "border-gray-100 text-gray-300 cursor-not-allowed bg-gray-50"
              : open
                ? "border-indigo-400 ring-2 ring-indigo-100 text-gray-800 shadow-sm"
                : "border-gray-200 text-gray-700 hover:border-gray-400 hover:shadow-sm"
          }`}
      >
        <span
          className={`truncate ${!selected ? "text-gray-400 font-normal" : ""}`}
        >
          {selected ? selected.label : placeholder}
        </span>
        <span
          className={`flex-shrink-0 text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        >
          <ChevronDownIcon />
        </span>
      </button>

      {open && !disabled && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs text-red-400 hover:bg-red-50 border-b border-gray-100 transition-colors font-semibold"
            >
              <XIcon /> Clear selection
            </button>
          )}
          <div className="max-h-52 overflow-y-auto">
            {options.length === 0 ? (
              <div className="px-4 py-3 text-xs text-gray-400 text-center">
                No options available
              </div>
            ) : (
              options.map((opt) => {
                const isSel = String(opt.value) === String(value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm text-left transition-colors
                      ${isSel ? "bg-indigo-50 text-indigo-700 font-semibold" : "text-gray-700 hover:bg-gray-50 font-normal"}`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSel && (
                      <span className="text-indigo-500 flex-shrink-0">
                        <CheckIcon />
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Price Range Slider ───────────────────────────────────────────────────────

function PriceRangeSlider({ value, onChange, min, max }) {
  const trackRef = useRef(null);
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const pct = (v) => ((v - min) / (max - min)) * 100;
  const valueFromPct = (pctVal) => {
    const raw = Math.round((pctVal / 100) * (max - min) + min);
    const step = 500;
    return Math.round(raw / step) * step;
  };
  const getPctFromEvent = (e) => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    return Math.min(
      100,
      Math.max(0, ((clientX - rect.left) / rect.width) * 100),
    );
  };

  const onMouseDown = (handle) => (e) => {
    e.preventDefault();
    const move = (ev) => {
      const p = getPctFromEvent(ev);
      const v = valueFromPct(p);
      setLocalValue((prev) => {
        if (handle === "min")
          return [Math.max(min, Math.min(v, prev[1] - 500)), prev[1]];
        return [prev[0], Math.min(max, Math.max(v, prev[0] + 500))];
      });
    };
    const up = () => {
      setLocalValue((current) => {
        onChange(current);
        return current;
      });
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
      document.removeEventListener("touchmove", move);
      document.removeEventListener("touchend", up);
    };
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
    document.addEventListener("touchmove", move, { passive: false });
    document.addEventListener("touchend", up);
  };

  const minPct = pct(localValue[0]);
  const maxPct = pct(localValue[1]);
  const formatLabel = (v) =>
    v >= 1000 ? `₹${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : `₹${v}`;
  const ticks = [0, 10000, 20000, 30000, 40000, 50000];

  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">
        Price Range
      </label>
      <div className="bg-white border border-gray-200 rounded-xl px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-gray-700">
            {formatLabel(localValue[0])}
          </span>
          <span className="text-xs text-gray-400 font-medium">to</span>
          <span className="text-xs font-semibold text-gray-700">
            {localValue[1] >= max
              ? `${formatLabel(max)}+`
              : formatLabel(localValue[1])}
          </span>
        </div>
        <div className="relative h-5 flex items-center" ref={trackRef}>
          <div className="absolute left-0 right-0 h-1.5 bg-gray-200 rounded-full" />
          <div
            className="absolute h-1.5 bg-indigo-500 rounded-full"
            style={{ left: `${minPct}%`, right: `${100 - maxPct}%` }}
          />
          <div
            onMouseDown={onMouseDown("min")}
            onTouchStart={onMouseDown("min")}
            style={{ left: `${minPct}%` }}
            className="absolute w-5 h-5 -translate-x-1/2 bg-white border-2 border-indigo-500 rounded-full shadow-md cursor-grab active:cursor-grabbing hover:scale-110 transition-transform z-10 select-none"
          />
          <div
            onMouseDown={onMouseDown("max")}
            onTouchStart={onMouseDown("max")}
            style={{ left: `${maxPct}%` }}
            className="absolute w-5 h-5 -translate-x-1/2 bg-white border-2 border-indigo-500 rounded-full shadow-md cursor-grab active:cursor-grabbing hover:scale-110 transition-transform z-10 select-none"
          />
        </div>
        <div className="flex justify-between mt-2">
          {ticks.map((t) => (
            <span key={t} className="text-[9px] text-gray-300 font-medium">
              {t === 0 ? "0" : t === 50000 ? "50k+" : `${t / 1000}k`}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Deduplication ────────────────────────────────────────────────────────────

function deduplicateProducts(products) {
  const seen = new Map();
  for (const p of products) {
    if (!seen.has(p.id)) seen.set(p.id, p);
  }
  return Array.from(seen.values());
}

// ─── Product Card ─────────────────────────────────────────────────────────────

function ProductCard({
  product,
  wishlisted,
  onWishlistToggle,
  layout = "grid",
}) {
  const [hovered, setHovered] = useState(false);
  const [imgBLoaded, setImgBLoaded] = useState(false);
  const navigate = useNavigate();

  const images = product.media?.filter((m) => m.media_type === "image") || [];
  const imgA = images[0]?.file || null;
  const imgB = images[1]?.file || null;

  const firstVariant = product.variants?.[0] || null;
  const displayPrice = firstVariant ? Number(firstVariant.price) : null;
  const displayMrp = firstVariant ? Number(firstVariant.mrp) : null;
  const hasDiscount = displayPrice && displayMrp && displayMrp > displayPrice;
  const variantCount = product.variants?.length ?? 0;

  const totalStock = (product.variants || []).reduce(
    (s, v) => s + (Number(v.stock) || 0),
    0,
  );
  const isOutOfStock = totalStock === 0;
  const isLimitedStock = totalStock > 0 && totalStock <= 4;

  const discountPct = hasDiscount
    ? Math.round((1 - displayPrice / displayMrp) * 100)
    : null;
  const badgeText = discountPct
    ? `SAVE ${discountPct}%`
    : product.badge
      ? product.badge.charAt(0).toUpperCase() + product.badge.slice(1)
      : null;

  const ImageBlock = ({ cls = "", showHoverOverlay = false }) => (
    <div className={`relative overflow-hidden bg-gray-100 ${cls}`}>
      {isOutOfStock && (
        <div className="absolute inset-0 z-20 bg-white/65 flex items-center justify-center pointer-events-none">
          <span className="bg-gray-900 text-white text-[11px] font-bold px-4 py-1.5 rounded-full tracking-widest uppercase shadow">
            Out of Stock
          </span>
        </div>
      )}
      {badgeText && !isOutOfStock && (
        <span className="absolute top-2 right-2 z-10 bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow">
          {badgeText}
        </span>
      )}
      {isLimitedStock && (
        <span className="absolute top-2 left-2 z-10 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
          Only {totalStock} left!
        </span>
      )}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onWishlistToggle(product.id);
        }}
        className={`absolute z-10 w-8 h-8 rounded-full flex items-center justify-center bg-white shadow transition-all duration-200
          ${isLimitedStock ? "top-9 left-2" : "top-2 left-2"}
          ${wishlisted ? "opacity-100 text-red-500" : "opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500"}`}
      >
        <HeartIcon filled={wishlisted} />
      </button>
      {imgA ? (
        <>
          <img
            src={imgA}
            alt={product.name}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-[400ms] ease-in-out
              ${imgB && hovered && !isOutOfStock ? "opacity-0 scale-105" : "opacity-100 scale-100"}`}
          />
          {imgB && (
            <img
              src={imgB}
              alt={product.name}
              onLoad={() => setImgBLoaded(true)}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-[400ms] ease-in-out
                ${hovered && imgBLoaded && !isOutOfStock ? "opacity-100 scale-100" : "opacity-0 scale-105"}`}
            />
          )}
        </>
      ) : (
        <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">
          📦
        </div>
      )}
      {showHoverOverlay && !isOutOfStock && (
        <div
          className={`absolute bottom-0 left-0 right-0 z-10 px-3 pb-3 pt-8 flex justify-between gap-2 transition-all duration-300
            ${hovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          style={{
            background:
              "linear-gradient(to top, rgba(255,255,255,0.97) 55%, transparent)",
          }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/products/${product.sku}/${product.variants[0].sku}`);
            }}
            className="w-9 h-9 flex items-center justify-center bg-white border border-gray-200 hover:border-gray-900 hover:text-gray-900 text-gray-500 rounded-xl transition-colors flex-shrink-0"
          >
            <CartIcon />
          </button>
        </div>
      )}
    </div>
  );

  const PriceRow = ({ large = false }) => (
    <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
      {displayPrice ? (
        <>
          <span
            className={`font-bold text-gray-900 ${large ? "text-base" : "text-sm"}`}
          >
            Rs. {displayPrice.toLocaleString()}.00
          </span>
          {hasDiscount && (
            <span className="text-gray-400 line-through text-sm">
              Rs. {displayMrp.toLocaleString()}.00
            </span>
          )}
        </>
      ) : (
        <span className="text-sm text-gray-400">No price</span>
      )}
    </div>
  );

  const StockNote = () => {
    if (isOutOfStock)
      return (
        <p className="text-[11px] font-semibold text-red-500 mt-0.5">
          Out of stock
        </p>
      );
    if (isLimitedStock)
      return (
        <p className="text-[11px] font-semibold text-amber-600 mt-0.5">
          Only {totalStock} left
        </p>
      );
    return null;
  };

  if (layout === "grid") {
    return (
      <article
        className="group cursor-pointer"
        onClick={() =>
          navigate(`/products/${product.sku}/${product.variants[0].sku}`)
        }
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="relative w-full" style={{ paddingBottom: "133.33%" }}>
          <div className="absolute inset-0">
            <ImageBlock
              cls="w-full h-full rounded-none"
              showHoverOverlay={true}
            />
          </div>
        </div>
        <div className="pt-2 pb-1 flex flex-col gap-0.5">
          <div className="flex justify-between items-center">
            {product.subcategory_name && (
              <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold">
                {product.subcategory_name}
              </p>
            )}
            <StockNote />
          </div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide leading-snug line-clamp-1">
            {product.name}
          </h3>
          <PriceRow />
          {variantCount > 1 && !isOutOfStock && (
            <p className="text-[10px] text-gray-400 mt-0.5">
              {variantCount} variant{variantCount > 1 ? "s" : ""}
            </p>
          )}
        </div>
      </article>
    );
  }

  return (
    <article
      className="group cursor-pointer flex gap-4 bg-white rounded-2xl border border-gray-100 p-3 hover:shadow-md transition-all duration-300"
      onClick={() =>
        navigate(`/products/${product.sku}/${product.variants[0].sku}`)
      }
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex-shrink-0 w-36 sm:w-44">
        <div className="relative w-full" style={{ paddingBottom: "100%" }}>
          <div className="absolute inset-0">
            <ImageBlock
              cls="w-full h-full rounded-xl"
              showHoverOverlay={false}
            />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-between py-1 min-w-0">
        <div>
          {product.subcategory_name && (
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mb-1">
              {product.subcategory_name}
            </p>
          )}
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide leading-snug line-clamp-2 mb-1.5">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-xs text-gray-400 line-clamp-2 mb-2 normal-case font-normal tracking-normal">
              {product.description}
            </p>
          )}
          <PriceRow large />
          <StockNote />
          {variantCount > 1 && !isOutOfStock && (
            <p className="text-[10px] text-gray-400 mt-1">
              {variantCount} variants
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onWishlistToggle(product.id);
            }}
            className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-200
              ${wishlisted ? "bg-red-50 border-red-200 text-red-500" : "bg-white border-gray-200 text-gray-400 hover:border-red-300 hover:text-red-500"}`}
          >
            <HeartIcon filled={wishlisted} />
          </button>
          <button
            disabled={isOutOfStock}
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/products/${product.sku}/${product.variants[0].sku}`);
            }}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-colors
              ${isOutOfStock ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-gray-900 hover:bg-gray-700 text-white"}`}
          >
            <CartIcon /> {isOutOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/products/${product.sku}/${product.variants[0].sku}`);
            }}
            className="w-9 h-9 flex items-center justify-center bg-white border border-gray-200 hover:border-gray-400 text-gray-500 rounded-xl transition-colors"
          >
            <EyeIcon />
          </button>
        </div>
      </div>
    </article>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────

function Pagination({ page, totalPages, setPage, totalItems, pageSize }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
    .reduce((acc, n, i, arr) => {
      if (i > 0 && n - arr[i - 1] > 1) acc.push("...");
      acc.push(n);
      return acc;
    }, []);
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="flex flex-col items-center gap-3 mt-10">
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          onClick={() => setPage(1)}
          disabled={page === 1}
          className="px-3 py-2 text-xs font-bold border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 disabled:opacity-30 transition-colors hidden sm:block"
        >
          «
        </button>
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-4 py-2 text-xs font-bold border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 disabled:opacity-30 transition-colors"
        >
          ← Prev
        </button>
        {pages.map((n, i) =>
          n === "..." ? (
            <span key={`d${i}`} className="px-1.5 text-gray-300 text-xs">
              …
            </span>
          ) : (
            <button
              key={n}
              onClick={() => setPage(n)}
              className={`w-9 h-9 text-xs font-bold rounded-xl transition-colors ${page === n ? "bg-indigo-600 text-white shadow-sm" : "border border-gray-200 text-gray-500 hover:bg-gray-50 hover:border-gray-300"}`}
            >
              {n}
            </button>
          ),
        )}
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="px-4 py-2 text-xs font-bold border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 disabled:opacity-30 transition-colors"
        >
          Next →
        </button>
        <button
          onClick={() => setPage(totalPages)}
          disabled={page === totalPages}
          className="px-3 py-2 text-xs font-bold border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 disabled:opacity-30 transition-colors hidden sm:block"
        >
          »
        </button>
      </div>
      <p className="text-xs text-gray-400">
        Showing{" "}
        <span className="font-semibold text-gray-600">
          {start}–{end}
        </span>{" "}
        of <span className="font-semibold text-gray-600">{totalItems}</span>{" "}
        products
        {totalPages > 1 && (
          <span className="text-gray-300">
            {" "}
            · Page {page} of {totalPages}
          </span>
        )}
      </p>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [priceRange, setPriceRange] = useState([PRICE_MIN, PRICE_MAX]);
  const [showFilters, setShowFilters] = useState(false);
  const [layout, setLayout] = useState("grid");

  const [types, setTypes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterSubCategory, setFilterSubCategory] = useState("");

  const dispatch = useDispatch();
  // ✅ items is an array: [{ productId, wishlistItemId }]
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const searchTimer = useRef(null);

  // ✅ Helper: check if a product is wishlisted
  const isWishlisted = (productId) =>
    wishlistItems.some((i) => i.productId === productId);

  // ✅ Helper: get wishlistItemId for a product
  const getWishlistItemId = (productId) =>
    wishlistItems.find((i) => i.productId === productId)?.wishlistItemId;

  const buildParams = useCallback(() => {
    const p = { page, page_size: PAGE_SIZE };
    if (filterType) p.type = filterType;
    if (filterCategory) p.category = filterCategory;
    if (filterSubCategory) p.subcategory = filterSubCategory;
    const q = search.trim();
    if (q) {
      if (/^\d+$/.test(q)) p.id = Number(q);
      else p.search = q;
    }
    if (priceRange[0] > PRICE_MIN) p.min_price = priceRange[0];
    if (priceRange[1] < PRICE_MAX) p.max_price = priceRange[1];
    if (sortBy === "price-asc") p.ordering = "price";
    if (sortBy === "price-desc") p.ordering = "-price";
    if (sortBy === "name") p.ordering = "name";
    if (sortBy === "newest") p.ordering = "-id";
    if (sortBy === "rating") p.ordering = "-rating";
    return p;
  }, [
    page,
    filterType,
    filterCategory,
    filterSubCategory,
    search,
    priceRange,
    sortBy,
  ]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getProducts(buildParams());
      const data = res.data ?? res;
      
      const raw = (data?.results ?? (Array.isArray(data) ? data : [])).filter(
        (p) => p.is_active !== false,
      );
      const count = data?.count ?? raw.length;
      setProducts(deduplicateProducts(raw));
      setTotalItems(count);
    } catch {
      setError("Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  useEffect(() => {
    fetchProducts();
  }, [page, filterType, filterCategory, filterSubCategory, priceRange, sortBy]);

  useEffect(() => {
    setPage(1);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(fetchProducts, 400);
    return () => clearTimeout(searchTimer.current);
  }, [search]);

  useEffect(() => {
    getTypes()
      .then((r) => {
        const l = r.data?.results ?? r.data ?? r;
        setTypes(Array.isArray(l) ? l : []);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    setCategories([]);
    setFilterCategory("");
    setFilterSubCategory("");
    if (!filterType) return;
    getCategories(filterType)
      .then((r) => {
        const l = r.data?.results ?? r.data ?? r;
        setCategories(Array.isArray(l) ? l : []);
      })
      .catch(console.error);
  }, [filterType]);

  useEffect(() => {
    setSubCategories([]);
    setFilterSubCategory("");
    if (!filterType) return;
    getSubCategories(filterType, filterCategory)
      .then((r) => {
        const l = r.data?.results ?? r.data ?? r;
        setSubCategories(Array.isArray(l) ? l : []);
      })
      .catch(console.error);
  }, [filterType, filterCategory]);

  // ✅ Fetch wishlist on mount and populate Redux store
  useEffect(() => {
    getWishlist()
      .then((res) => {
        const items = res.data?.results ?? res.data ?? res;
        if (Array.isArray(items)) {
          dispatch(
            setWishlist(
              items.map((item) => ({
                productId: item.product,
                wishlistItemId: item.id,
              })),
            ),
          );
        }
      })
      .catch(console.error);
  }, [dispatch]);

  // ✅ Optimistic toggle using Redux actions
  const toggleWishlist = async (productId) => {
    const alreadyWishlisted = isWishlisted(productId);

    if (alreadyWishlisted) {
      const wishlistItemId = getWishlistItemId(productId);
      // Optimistic remove
      dispatch(removeFromWishlist(productId));
      try {
        await deleteWishlist(wishlistItemId);
      } catch {
        // Revert on error
        dispatch(addToWishlist({ productId, wishlistItemId }));
      }
    } else {
      // Optimistic add with placeholder id
      dispatch(addToWishlist({ productId, wishlistItemId: -1 }));
      try {
        const res = await createWishlist({ product: productId });
        const newItem = res.data ?? res;
        // Update with real id: remove placeholder, add real
        dispatch(removeFromWishlist(productId));
        dispatch(addToWishlist({ productId, wishlistItemId: newItem.id }));
      } catch {
        // Revert on error
        dispatch(removeFromWishlist(productId));
      }
    }
  };

  const applyFilter = (setter) => (val) => {
    setter(val);
    setPage(1);
  };

  const hasFilters =
    filterType ||
    filterCategory ||
    filterSubCategory ||
    priceRange[0] > PRICE_MIN ||
    priceRange[1] < PRICE_MAX;

  const activeFilterCount =
    [filterType, filterCategory, filterSubCategory].filter(Boolean).length +
    (priceRange[0] > PRICE_MIN || priceRange[1] < PRICE_MAX ? 1 : 0);

  const clearAll = () => {
    setFilterType("");
    setFilterCategory("");
    setFilterSubCategory("");
    setSearch("");
    setPriceRange([PRICE_MIN, PRICE_MAX]);
    setPage(1);
  };

  const searchIsId = /^\d+$/.test(search.trim()) && search.trim() !== "";
  const typeOptions = types.map((t) => ({ value: t.id, label: t.name }));
  const categoryOptions = categories.map((c) => ({
    value: c.id,
    label: c.name,
  }));
  const subCategoryOptions = subCategories.map((s) => ({
    value: s.id,
    label: s.name,
  }));
  const sortOptions = [
    { value: "default", label: "Featured" },
    { value: "newest", label: "Newest first" },
    { value: "price-asc", label: "Price: Low → High" },
    { value: "price-desc", label: "Price: High → Low" },
    { value: "rating", label: "Top Rated" },
    { value: "name", label: "Name A–Z" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Sticky top bar ── */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-52">
            <div
              className={`flex items-center border rounded-xl bg-gray-50 overflow-hidden transition-all
              focus-within:ring-2 focus-within:ring-indigo-300 focus-within:border-indigo-400
              ${searchIsId ? "border-indigo-300" : "border-gray-200"}`}
            >
              <span
                className={`flex items-center justify-center px-3 py-2.5 flex-shrink-0 border-r border-gray-200 ${searchIsId ? "text-indigo-500" : "text-gray-400"}`}
              >
                {searchIsId ? <HashIcon /> : <SearchIcon />}
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or ID…"
                className="flex-1 px-3 py-2.5 bg-transparent text-sm focus:outline-none text-gray-700 placeholder-gray-400 min-w-0"
              />
              {search.trim() && (
                <span
                  className={`px-2 py-0.5 mr-1 rounded text-[10px] font-bold flex-shrink-0
                  ${searchIsId ? "bg-indigo-100 text-indigo-600" : "bg-gray-100 text-gray-500"}`}
                >
                  {searchIsId ? "ID" : "Name"}
                </span>
              )}
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="px-2.5 text-gray-300 hover:text-gray-500 flex-shrink-0"
                >
                  <XIcon />
                </button>
              )}
            </div>
          </div>

          <div className="w-44 flex-shrink-0">
            <CustomSelect
              value={sortBy}
              onChange={(v) => {
                setSortBy(v || "default");
                setPage(1);
              }}
              options={sortOptions}
              placeholder="Sort: Featured"
            />
          </div>

          <button
            onClick={() => setShowFilters((s) => !s)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all flex-shrink-0
              ${showFilters || hasFilters ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600"}`}
          >
            <SlidersIcon />
            <span className="hidden sm:inline">Filters</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-white text-indigo-600 text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="hidden sm:flex items-center gap-1 bg-gray-100 rounded-xl p-1 flex-shrink-0">
            <button
              onClick={() => setLayout("grid")}
              className={`p-1.5 rounded-lg transition-colors ${layout === "grid" ? "bg-white shadow-sm text-indigo-600" : "text-gray-400 hover:text-gray-600"}`}
            >
              <GridIcon />
            </button>
            <button
              onClick={() => setLayout("list")}
              className={`p-1.5 rounded-lg transition-colors ${layout === "list" ? "bg-white shadow-sm text-indigo-600" : "text-gray-400 hover:text-gray-600"}`}
            >
              <ListIcon />
            </button>
          </div>

          <button
            onClick={fetchProducts}
            className="p-2.5 border border-gray-200 rounded-xl text-gray-400 hover:bg-gray-50 hover:text-indigo-500 transition-colors flex-shrink-0"
          >
            <RefreshIcon />
          </button>

          {(hasFilters || search) && (
            <button
              onClick={clearAll}
              className="text-xs font-bold text-red-400 hover:text-red-600 px-3 py-2.5 border border-red-100 hover:border-red-300 rounded-xl transition-colors flex-shrink-0"
            >
              Clear All
            </button>
          )}
        </div>

        {showFilters && (
          <div className="border-t border-gray-100 bg-gradient-to-b from-gray-50 to-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <CustomSelect
                label="Type"
                value={filterType}
                onChange={applyFilter(setFilterType)}
                options={typeOptions}
                placeholder="All Types"
              />
              <CustomSelect
                label="Category"
                hint={!filterType ? "(select type first)" : ""}
                value={filterCategory}
                onChange={applyFilter(setFilterCategory)}
                options={categoryOptions}
                placeholder={
                  filterType ? "All Categories" : "Select type first"
                }
                disabled={!filterType}
              />
              <CustomSelect
                label="SubCategory"
                hint={!filterType ? "(select type first)" : ""}
                value={filterSubCategory}
                onChange={applyFilter(setFilterSubCategory)}
                options={subCategoryOptions}
                placeholder={
                  filterType ? "All SubCategories" : "Select type first"
                }
                disabled={!filterType}
              />
              <PriceRangeSlider
                min={PRICE_MIN}
                max={PRICE_MAX}
                value={priceRange}
                onChange={(v) => {
                  setPriceRange(v);
                  setPage(1);
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Page body ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <p className="text-sm text-gray-500">
              <span className="font-semibold text-gray-800">{totalItems}</span>{" "}
              product{totalItems !== 1 ? "s" : ""}
              {search.trim() && (
                <span className="text-gray-400">
                  {" "}
                  matching{" "}
                  {searchIsId ? (
                    <span className="font-mono font-bold text-indigo-600">
                      ID #{search}
                    </span>
                  ) : (
                    <em>"{search}"</em>
                  )}
                </span>
              )}
            </p>
            {hasFilters && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {filterType && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-600 text-[11px] font-semibold rounded-lg">
                    {
                      typeOptions.find(
                        (o) => String(o.value) === String(filterType),
                      )?.label
                    }
                    <button
                      onClick={() => applyFilter(setFilterType)("")}
                      className="hover:text-indigo-800"
                    >
                      <XIcon />
                    </button>
                  </span>
                )}
                {filterCategory && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-600 text-[11px] font-semibold rounded-lg">
                    {
                      categoryOptions.find(
                        (o) => String(o.value) === String(filterCategory),
                      )?.label
                    }
                    <button
                      onClick={() => applyFilter(setFilterCategory)("")}
                      className="hover:text-indigo-800"
                    >
                      <XIcon />
                    </button>
                  </span>
                )}
                {filterSubCategory && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-600 text-[11px] font-semibold rounded-lg">
                    {
                      subCategoryOptions.find(
                        (o) => String(o.value) === String(filterSubCategory),
                      )?.label
                    }
                    <button
                      onClick={() => applyFilter(setFilterSubCategory)("")}
                      className="hover:text-indigo-800"
                    >
                      <XIcon />
                    </button>
                  </span>
                )}
                {(priceRange[0] > PRICE_MIN || priceRange[1] < PRICE_MAX) && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-semibold rounded-lg">
                    ₹{priceRange[0].toLocaleString()} –{" "}
                    {priceRange[1] >= PRICE_MAX
                      ? "₹50k+"
                      : `₹${priceRange[1].toLocaleString()}`}
                    <button
                      onClick={() => {
                        setPriceRange([PRICE_MIN, PRICE_MAX]);
                        setPage(1);
                      }}
                      className="hover:text-emerald-900"
                    >
                      <XIcon />
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-8 h-8 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
            <p className="text-sm text-gray-400 font-medium">
              Loading products…
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-32 gap-3">
            <p className="text-sm text-red-500 font-semibold">{error}</p>
            <button
              onClick={fetchProducts}
              className="text-xs text-indigo-600 hover:underline font-bold"
            >
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-3">
            <span className="text-5xl">🛍️</span>
            <p className="text-base font-semibold text-gray-400">
              No products found
            </p>
            <p className="text-sm text-gray-300">
              Try adjusting your filters or search
            </p>
            {(search || hasFilters) && (
              <button
                onClick={clearAll}
                className="mt-2 text-xs font-bold text-gray-700 border border-gray-300 px-4 py-2 rounded-xl hover:bg-gray-100 transition-colors"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div
              className={
                layout === "list"
                  ? "flex flex-col gap-4"
                  : "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8"
              }
            >
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  wishlisted={isWishlisted(product.id)} // ✅ array-based check
                  onWishlistToggle={toggleWishlist}
                  layout={layout}
                />
              ))}
            </div>
            <Pagination
              page={page}
              totalPages={totalPages}
              setPage={setPage}
              totalItems={totalItems}
              pageSize={PAGE_SIZE}
            />
          </>
        )}
      </div>
    </div>
  );
}
