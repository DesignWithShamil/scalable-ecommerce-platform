import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  getOrders,
  updateOrderStatus,
  getOrderDetails,
} from "../../services/api/order/ordersApi";

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS_META = {
  pending: {
    label: "Pending",
    text: "text-amber-600",
    bg: "bg-amber-50",
    dot: "bg-amber-500",
    border: "border-amber-200",
    cardBg: "bg-amber-50",
    cardBorder: "border-l-amber-400",
    cardName: "text-amber-900",
    cardImgBg: "bg-amber-200",
    cardImgIcon: "text-amber-700",
    cardSkuBg: "bg-amber-200 text-amber-800",
    cardQtyBg: "bg-amber-300 text-amber-900",
    cardPrice: "text-amber-900",
    cardMrp: "text-amber-600",
  },
  confirmed: {
    label: "Confirmed",
    text: "text-blue-600",
    bg: "bg-blue-50",
    dot: "bg-blue-600",
    border: "border-blue-200",
    cardBg: "bg-blue-50",
    cardBorder: "border-l-blue-400",
    cardName: "text-blue-900",
    cardImgBg: "bg-blue-200",
    cardImgIcon: "text-blue-700",
    cardSkuBg: "bg-blue-200 text-blue-800",
    cardQtyBg: "bg-blue-300 text-blue-900",
    cardPrice: "text-blue-900",
    cardMrp: "text-blue-500",
  },
  shipped: {
    label: "Shipped",
    text: "text-violet-600",
    bg: "bg-violet-50",
    dot: "bg-violet-500",
    border: "border-violet-200",
    cardBg: "bg-violet-50",
    cardBorder: "border-l-violet-400",
    cardName: "text-violet-900",
    cardImgBg: "bg-violet-200",
    cardImgIcon: "text-violet-700",
    cardSkuBg: "bg-violet-200 text-violet-800",
    cardQtyBg: "bg-violet-300 text-violet-900",
    cardPrice: "text-violet-900",
    cardMrp: "text-violet-500",
  },
  delivered: {
    label: "Delivered",
    text: "text-emerald-600",
    bg: "bg-emerald-50",
    dot: "bg-emerald-500",
    border: "border-emerald-200",
    cardBg: "bg-emerald-50",
    cardBorder: "border-l-emerald-400",
    cardName: "text-emerald-900",
    cardImgBg: "bg-emerald-200",
    cardImgIcon: "text-emerald-700",
    cardSkuBg: "bg-emerald-200 text-emerald-800",
    cardQtyBg: "bg-emerald-300 text-emerald-900",
    cardPrice: "text-emerald-900",
    cardMrp: "text-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    text: "text-red-600",
    bg: "bg-red-50",
    dot: "bg-red-500",
    border: "border-red-200",
    cardBg: "bg-red-50",
    cardBorder: "border-l-red-400",
    cardName: "text-red-800 line-through",
    cardImgBg: "bg-red-200",
    cardImgIcon: "text-red-400",
    cardSkuBg: "bg-red-200 text-red-700",
    cardQtyBg: "bg-red-300 text-red-800",
    cardPrice: "text-red-700 line-through",
    cardMrp: "text-red-400",
  },
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const PAGE_SIZE = 10;
const BASE_URL = "http://localhost:8000";

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-green-100 text-green-700",
  "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700",
  "bg-teal-100 text-teal-700",
];
const avatarColor = (name = "") =>
  AVATAR_COLORS[(name.charCodeAt(0) || 0) % AVATAR_COLORS.length];

const fmtCurrency = (v) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(v) || 0);

const imgUrl = (src) =>
  !src ? null : src.startsWith("http") ? src : `${BASE_URL}${src}`;

// ── StatusBadge ───────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const m = STATUS_META[status] || {
    label: status,
    text: "text-gray-600",
    bg: "bg-gray-100",
    dot: "bg-gray-400",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${m.text} ${m.bg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${m.dot}`} />
      {m.label}
    </span>
  );
}

// ── StatusConfirmDialog ───────────────────────────────────────────────────────
function StatusConfirmDialog({
  orderId,
  fromStatus,
  toStatus,
  onConfirm,
  onCancel,
}) {
  const from = STATUS_META[fromStatus] || {
    label: fromStatus,
    dot: "bg-gray-400",
    text: "text-gray-600",
    bg: "bg-gray-100",
  };
  const to = STATUS_META[toStatus] || {
    label: toStatus,
    dot: "bg-gray-400",
    text: "text-gray-600",
    bg: "bg-gray-100",
  };
  const isDanger = toStatus === "cancelled";

  return (
    <div
      className="fixed inset-0 z-[700] flex items-center justify-center p-4"
      style={{ animation: "backdropIn .15s ease" }}
    >
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onCancel}
      />
      <div
        className="relative bg-white w-full max-w-[360px] rounded-2xl shadow-2xl overflow-hidden"
        style={{ animation: "modalIn .22s cubic-bezier(.22,.68,0,1.15)" }}
      >
        {/* Accent bar — colour of target status */}
        <div className={`h-1 w-full ${to.dot}`} />

        <div className="px-6 pt-5 pb-6">
          {/* Warning icon */}
          <div className="w-11 h-11 rounded-full bg-amber-50 flex items-center justify-center mb-4">
            <svg
              className="w-5 h-5 text-amber-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>

          <h3 className="text-base font-bold text-gray-900 mb-1">
            Confirm status change
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            Update order{" "}
            <span className="font-semibold text-gray-800">#{orderId}</span> to a
            new status?
          </p>

          {/* From → To pill row */}
          <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-3 mb-5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${from.text} ${from.bg}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${from.dot}`} />
              {from.label}
            </span>
            <svg
              className="w-4 h-4 text-gray-400 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${to.text} ${to.bg}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${to.dot}`} />
              {to.label}
            </span>
          </div>

          {/* Buttons */}
          <div className="flex gap-2.5">
            <button
              onClick={onCancel}
              className="flex-1 py-2.5 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className={`flex-1 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors
                ${isDanger ? "bg-red-500 hover:bg-red-600" : "bg-indigo-600 hover:bg-indigo-700"}`}
            >
              Yes, update
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── StatusDropdown ────────────────────────────────────────────────────────────
function StatusDropdown({ orderId, current, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const handlePick = (s) => {
    if (s === current) {
      setOpen(false);
      return;
    }
    setOpen(false);
    setPending({ status: s });
  };

  const handleConfirm = async () => {
    if (!pending) return;
    const s = pending.status;
    setLoading(true);
    setPending(null);
    await onUpdate(orderId, s);
    setLoading(false);
  };

  return (
    <>
      <div className="relative" ref={ref}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 bg-white border border-gray-200 rounded-lg shadow-sm hover:border-indigo-400 hover:text-indigo-600 transition-all duration-150 disabled:opacity-50"
        >
          {loading ? "…" : "Change"}
          <svg className="w-2.5 h-2.5" viewBox="0 0 10 6" fill="none">
            <path
              d="M1 1l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {open && (
          <div className="absolute right-0 top-[calc(100%+6px)] z-[500] bg-white border border-gray-200 rounded-xl overflow-hidden min-w-[150px] shadow-xl">
            {Object.entries(STATUS_META).map(([key, m]) => (
              <button
                key={key}
                onClick={(e) => {
                  e.stopPropagation();
                  handlePick(key);
                }}
                className={`flex items-center gap-2 w-full px-3.5 py-2.5 text-sm font-medium text-left transition-colors duration-100
                  ${key === current ? "bg-indigo-50" : "hover:bg-gray-50"} ${m.text}`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${m.dot}`} />
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {pending && (
        <StatusConfirmDialog
          orderId={orderId}
          fromStatus={current}
          toStatus={pending.status}
          onConfirm={handleConfirm}
          onCancel={() => setPending(null)}
        />
      )}
    </>
  );
}

// ── FilterSelect ──────────────────────────────────────────────────────────────
function FilterSelect({ value, onChange, children }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className="appearance-none bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-lg px-3.5 py-2 pr-8 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 cursor-pointer transition-all w-full sm:min-w-[138px]"
      >
        {children}
      </select>
      <svg
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3"
        viewBox="0 0 11 7"
        fill="none"
      >
        <path
          d="M1 1l4.5 4.5L10 1"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

// ── Pagination ────────────────────────────────────────────────────────────────
function Pagination({ page, totalPages, onPage }) {
  const pages = [];
  for (let i = Math.max(1, page - 1); i <= Math.min(totalPages, page + 1); i++)
    pages.push(i);
  const Btn = ({ children, target, disabled }) => (
    <button
      onClick={() => !disabled && onPage(target)}
      disabled={disabled}
      className={`min-w-[34px] h-[34px] rounded-lg text-sm font-semibold flex items-center justify-center transition-all duration-150
        ${
          target === page
            ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
            : disabled
              ? "bg-white border border-gray-200 text-gray-300 cursor-default"
              : "bg-white border border-gray-200 text-gray-500 hover:border-indigo-400 hover:text-indigo-600 cursor-pointer"
        }`}
    >
      {children}
    </button>
  );
  return (
    <div className="flex items-center gap-1.5">
      <Btn target={page - 1} disabled={page === 1}>
        ‹
      </Btn>
      {pages[0] > 1 && (
        <>
          <Btn target={1} disabled={false}>
            1
          </Btn>
          {pages[0] > 2 && <span className="text-gray-400 px-0.5">…</span>}
        </>
      )}
      {pages.map((p) => (
        <Btn key={p} target={p} disabled={false}>
          {p}
        </Btn>
      ))}
      {pages[pages.length - 1] < totalPages && (
        <>
          {pages[pages.length - 1] < totalPages - 1 && (
            <span className="text-gray-400 px-0.5">…</span>
          )}
          <Btn target={totalPages} disabled={false}>
            {totalPages}
          </Btn>
        </>
      )}
      <Btn target={page + 1} disabled={page === totalPages}>
        ›
      </Btn>
    </div>
  );
}

// ── ProductImage ──────────────────────────────────────────────────────────────
function ProductImage({ src, alt, className }) {
  const [err, setErr] = useState(false);
  if (!src || err) {
    return (
      <div className={`${className} flex items-center justify-center`}>
        <svg
          className="w-6 h-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="m3 9 5-5 4 4 3-3 6 6" />
          <circle cx="8.5" cy="8.5" r="1.5" />
        </svg>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={`${className} object-cover`}
      onError={() => setErr(true)}
    />
  );
}

// ── StatusItemCard — status-coloured item row inside detail modal ─────────────
function StatusItemCard({ item, status, idx }) {
  const m = STATUS_META[status] || STATUS_META.pending;
  const isCancelled = status === "cancelled";

  return (
    <div
      className={`flex items-center gap-3.5 p-3 rounded-xl border-l-4 ${m.cardBg} ${m.cardBorder} border border-transparent transition-colors ${isCancelled ? "opacity-70" : ""}`}
      style={{ animation: `fadeUp .22s ease ${idx * 40}ms both` }}
    >
      {/* Image with cancelled overlay */}
      <div
        className={`w-[60px] h-[60px] rounded-lg overflow-hidden border border-white/60 ${m.cardImgBg} shrink-0 relative`}
      >
        <ProductImage
          src={imgUrl(item.image)}
          alt={item.product_name}
          className={`w-full h-full ${m.cardImgIcon}`}
        />
        {isCancelled && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-500/20 rounded-lg">
            <svg
              className="w-5 h-5 text-red-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <p
            className={`text-sm font-semibold leading-tight truncate ${m.cardName}`}
          >
            {item.product_name}
          </p>
          {isCancelled && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-500 text-white shrink-0">
              Cancelled
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1 mt-1.5">
          <span
            className={`px-1.5 py-0.5 text-[10px] font-bold rounded tracking-wide ${m.cardSkuBg}`}
          >
            {item.variant_sku}
          </span>
          <span className={`px-1.5 py-0.5 text-[10px] rounded ${m.cardSkuBg}`}>
            SKU: {item.product_sku}
          </span>
          <span
            className={`px-1.5 py-0.5 text-[10px] rounded font-semibold ${m.cardQtyBg}`}
          >
            Qty: {item.quantity}
          </span>
        </div>
      </div>

      {/* Price */}
      <div className="text-right shrink-0">
        <p className={`text-sm font-bold ${m.cardPrice}`}>
          {fmtCurrency(Number(item.price) * item.quantity)}
        </p>
        {Number(item.mrp) > Number(item.price) && (
          <p className={`text-xs mt-0.5 line-through ${m.cardMrp}`}>
            {fmtCurrency(Number(item.mrp) * item.quantity)}
          </p>
        )}
        <p className={`text-[10px] ${m.cardMrp}`}>
          {fmtCurrency(item.price)}/unit
        </p>
      </div>
    </div>
  );
}

// ── Order Detail Modal ────────────────────────────────────────────────────────
function OrderDetailModal({ order, onClose, onUpdate }) {
  const [detailOrder, setDetailOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(true);

  // Always fetch full detail on open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    let cancelled = false;
    const load = async () => {
      setDetailLoading(true);
      try {
        const detail = await getOrderDetails(order.id);
        if (!cancelled) setDetailOrder(detail);
      } catch {
        if (!cancelled) setDetailOrder(order);
      } finally {
        if (!cancelled) setDetailLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
      document.body.style.overflow = "";
    };
  }, [order.id]);

  const o = detailOrder || order;
  const sm = STATUS_META[o?.status] || {};

  let address = null;
  if (o?.address) {
    try {
      const cleaned = o.address
        .replace(/'/g, '"')
        .replace(/\bNone\b/g, "null")
        .replace(/\bTrue\b/g, "true")
        .replace(/\bFalse\b/g, "false");
      address = JSON.parse(cleaned);
    } catch {
      address = null;
    }
  }

  const subtotalMRP =
    o?.items?.reduce((a, i) => a + Number(i.mrp) * i.quantity, 0) || 0;
  const subtotalPaid =
    o?.items?.reduce((a, i) => a + Number(i.price) * i.quantity, 0) || 0;
  const savings = subtotalMRP - subtotalPaid;

  const handleUpdate = async (orderId, status) => {
    await onUpdate(orderId, status);
    setDetailOrder((prev) => (prev ? { ...prev, status } : prev));
  };

  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ animation: "backdropIn .2s ease" }}
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[3px]"
        onClick={onClose}
      />

      <div
        className="relative bg-white w-full sm:max-w-[640px] sm:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col overflow-hidden"
        style={{
          maxHeight: "92dvh",
          animation: "modalIn .3s cubic-bezier(.22,.68,0,1.15)",
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-5 pb-4 border-b border-gray-100 shrink-0">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-bold text-gray-900 tracking-tight">
                Order #{o.id}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${sm.text} ${sm.bg} ${sm.border}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} />
                {sm.label || o.status}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              {new Date(o.created_at).toLocaleString("en-IN", {
                dateStyle: "long",
                timeStyle: "short",
              })}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div onClick={(e) => e.stopPropagation()}>
              <StatusDropdown
                orderId={o.id}
                current={o.status}
                onUpdate={handleUpdate}
              />
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-5 py-5 space-y-6">
          {/* Loading skeleton */}
          {detailLoading && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100"
                >
                  <div className="w-[60px] h-[60px] rounded-lg bg-gray-200 shimmer shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-40 rounded bg-gray-200 shimmer" />
                    <div className="h-2.5 w-24 rounded bg-gray-100 shimmer" />
                  </div>
                  <div className="h-4 w-16 rounded bg-gray-200 shimmer" />
                </div>
              ))}
            </div>
          )}

          {/* Items — coloured by order status */}
          {!detailLoading && (
            <section>
              <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-3">
                Items · {o.items?.length || 0}
              </p>
              <div className="space-y-2.5">
                {o.items?.map((item, idx) => (
                  <StatusItemCard
                    key={item.id}
                    item={item}
                    status={o.status}
                    idx={idx}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Order summary */}
          {!detailLoading && (
            <section className="rounded-xl border border-gray-100 overflow-hidden">
              <div className="bg-gray-50 px-4 py-2.5 border-b border-gray-100">
                <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                  Order Summary
                </p>
              </div>
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal (MRP)</span>
                  <span>{fmtCurrency(subtotalMRP)}</span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-sm font-medium text-emerald-600">
                    <span>Discount</span>
                    <span>− {fmtCurrency(savings)}</span>
                  </div>
                )}
                <div className="border-t border-dashed border-gray-200 pt-2.5 flex justify-between text-base font-bold text-gray-900">
                  <span>Total Paid</span>
                  <span>{fmtCurrency(o.total_amount || subtotalPaid)}</span>
                </div>
                {savings > 0 && (
                  <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-medium px-3 py-2 rounded-lg mt-1">
                    <svg
                      className="w-3.5 h-3.5 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    You saved {fmtCurrency(savings)} on this order
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Delivery Address */}
          {!detailLoading && address && (
            <section>
              <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-3">
                Delivery Address
              </p>
              <div className="flex items-start gap-3 p-4 rounded-xl border border-gray-100 bg-gray-50">
                <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
                  <svg
                    className="w-4 h-4 text-indigo-500"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">
                    {address.name}
                  </p>
                  <p className="text-xs text-indigo-600 font-medium mt-0.5">
                    {address.phone}
                  </p>
                  <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                    {address.address_line}
                    <br />
                    {address.city}, {address.state} — {address.pincode}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Customer */}
          {!detailLoading && o?.user_detail && (
            <section>
              <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-3">
                Customer
              </p>
              <div className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 bg-gray-50">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${avatarColor(o.user_detail?.username)}`}
                >
                  {(o.user_detail?.username || "?")[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {o.user_detail?.username || "Unknown"}
                  </p>
                  <p className="text-xs text-gray-400">
                    {o.user_detail?.email || "No email"}
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-gray-100 bg-gray-50/80 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Mobile Order Card ─────────────────────────────────────────────────────────
function OrderCard({ order, onOpenDetail }) {
  const firstItem = order.items?.[0];
  const src = imgUrl(firstItem?.image);
  return (
    <div
      className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm mb-3 cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all duration-150"
      style={{ animation: "fadeUp .28s ease both" }}
      onClick={() => onOpenDetail(order)}
    >
      <div className="flex items-center gap-3 px-4 py-3.5">
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
          <ProductImage src={src} alt="" className="w-full h-full" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <span className="font-mono text-xs text-indigo-600 font-semibold">
              #{order.id}
            </span>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-sm font-semibold text-gray-800 truncate">
            {firstItem?.product_name || "Order"}
          </p>
          <p className="text-xs text-gray-400">
            {order.items_count} item{order.items_count !== 1 ? "s" : ""} ·{" "}
            {new Date(order.created_at).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="font-mono text-sm font-bold text-gray-900">
            {fmtCurrency(order.total_amount || order.total)}
          </p>
          <svg
            className="w-4 h-4 text-gray-300 mt-1 ml-auto"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    status: "",
    year: "",
    month: "",
    search: "",
  });
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState("success");
  const [modalOrder, setModalOrder] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search), 400);
    return () => clearTimeout(t);
  }, [filters.search]);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, page_size: PAGE_SIZE };
      if (filters.status) params.status = filters.status;
      if (filters.year) params.year = filters.year;
      if (filters.month) params.month = filters.month;
      if (debouncedSearch) params.search = debouncedSearch;
      const res = await getOrders(params);
      setOrders(res?.results || []);
      setTotal(res?.count || 0);
    } catch (err) {
      console.error("Order fetch error:", err);
      setOrders([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, filters.status, filters.year, filters.month, debouncedSearch]);

  useEffect(() => {
    setPage(1);
  }, [filters.status, filters.year, filters.month, debouncedSearch]);
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Always open modal — full detail is fetched inside OrderDetailModal
  const openOrderDetail = (order) => setModalOrder(order);

  const handleStatusUpdate = async (orderId, status) => {
    await updateOrderStatus(orderId, status);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
    );
    if (modalOrder?.id === orderId)
      setModalOrder((m) => (m ? { ...m, status } : m));
    showToast(`Order #${orderId} → ${STATUS_META[status]?.label}`);
  };

  const showToast = (msg, type = "success") => {
    setToastMsg(msg);
    setToastType(type);
    setTimeout(() => setToastMsg(""), 3000);
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const activeFilterCount = [
    filters.status,
    filters.year,
    filters.month,
    debouncedSearch,
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#eef0f5] font-sans text-gray-900 px-3 sm:px-5 lg:px-6 py-5 sm:py-7">
      {/* Toast */}
      {toastMsg && (
        <div
          className={`fixed top-4 right-4 z-[400] flex items-center gap-2 text-sm font-medium px-4 py-3 rounded-xl shadow-lg max-w-[calc(100vw-2rem)]
            ${toastType === "error" ? "bg-white border border-red-200 text-red-600" : "bg-white border border-emerald-200 text-emerald-600"}`}
          style={{ animation: "slideIn .25s ease" }}
        >
          {toastType === "error" ? (
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
          <span className="truncate">{toastMsg}</span>
        </div>
      )}

      <style>{`
        @keyframes slideIn    { from { opacity:0; transform:translateX(14px); } to { opacity:1; transform:none; } }
        @keyframes fadeUp     { from { opacity:0; transform:translateY(6px);  } to { opacity:1; transform:none; } }
        @keyframes shimmer    { 0%,100% { opacity:.5; } 50% { opacity:1; } }
        @keyframes spin       { to { transform:rotate(360deg); } }
        @keyframes backdropIn { from { opacity:0; } to { opacity:1; } }
        @keyframes modalIn    { from { opacity:0; transform:translateY(20px) scale(.97); } to { opacity:1; transform:none; } }
        .fade-up { animation: fadeUp .3s ease both; }
        .shimmer { animation: shimmer 1.4s ease infinite; }
      `}</style>

      <div className="max-w-[1180px] mx-auto">
        {/* Header */}
        <div className="mb-5 sm:mb-6 fade-up">
          <nav className="flex items-center gap-1.5 mb-3 text-xs font-medium text-gray-400">
            <span>Admin</span>
            <svg
              className="w-3 h-3"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
            <span className="text-indigo-600">Orders</span>
          </nav>
          <div className="flex items-end justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                <svg
                  className="w-5 h-5 text-indigo-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                    Orders
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-semibold">
                    {total} total
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Manage and track all customer orders
                </p>
              </div>
            </div>
            <button
              onClick={fetchOrders}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-200 rounded-lg shadow-sm hover:border-indigo-400 hover:text-indigo-600 transition-all duration-150 disabled:opacity-60"
            >
              <svg
                className="w-3.5 h-3.5"
                style={{
                  animation: loading ? "spin 1s linear infinite" : "none",
                }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              Refresh
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div
          className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 shadow-sm fade-up"
          style={{ animationDelay: "40ms" }}
        >
          <div className="relative w-full sm:flex-1 sm:min-w-[180px]">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search by ID, user, email…"
              value={filters.search}
              onChange={(e) =>
                setFilters((f) => ({ ...f, search: e.target.value }))
              }
              className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all"
            />
          </div>
          <div className="flex flex-wrap gap-2 sm:contents">
            <div className="hidden sm:block w-px h-7 bg-gray-200 shrink-0" />
            <FilterSelect
              value={filters.status}
              onChange={(e) =>
                setFilters((f) => ({ ...f, status: e.target.value }))
              }
            >
              <option value="">All Statuses</option>
              {Object.entries(STATUS_META).map(([k, m]) => (
                <option key={k} value={k}>
                  {m.label}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect
              value={filters.year}
              onChange={(e) =>
                setFilters((f) => ({ ...f, year: e.target.value }))
              }
            >
              <option value="">All Years</option>
              {[2026, 2025, 2024, 2023].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect
              value={filters.month}
              onChange={(e) =>
                setFilters((f) => ({ ...f, month: e.target.value }))
              }
            >
              <option value="">All Months</option>
              {MONTHS.map((m, i) => (
                <option key={i + 1} value={i + 1}>
                  {m}
                </option>
              ))}
            </FilterSelect>
          </div>
          {activeFilterCount > 0 && (
            <div className="flex items-center gap-2 sm:ml-auto">
              <span className="text-xs text-gray-400">
                {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}{" "}
                active
              </span>
              <button
                onClick={() =>
                  setFilters({ status: "", year: "", month: "", search: "" })
                }
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
              >
                <svg
                  className="w-2.5 h-2.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden fade-up" style={{ animationDelay: "80ms" }}>
          {loading &&
            Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-gray-200 rounded-xl p-4 mb-3 flex items-center gap-3"
              >
                <div
                  className="w-12 h-12 rounded-lg bg-gray-100 shimmer shrink-0"
                  style={{ animationDelay: `${i * 60}ms` }}
                />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-28 rounded-md bg-gray-100 shimmer" />
                  <div className="h-2.5 w-20 rounded-md bg-gray-100 shimmer" />
                </div>
                <div className="h-4 w-16 rounded-md bg-gray-100 shimmer" />
              </div>
            ))}
          {!loading && orders.length === 0 && (
            <div className="bg-white border border-gray-200 rounded-xl py-16 text-center">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-base font-semibold text-gray-700 mb-1">
                No orders found
              </p>
              <p className="text-sm text-gray-400">
                Try adjusting your filters
              </p>
            </div>
          )}
          {!loading &&
            orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onOpenDetail={openOrderDetail}
              />
            ))}
        </div>

        {/* Desktop Table */}
        <div
          className="hidden lg:block bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm fade-up"
          style={{ animationDelay: "80ms" }}
        >
          <div className="grid grid-cols-[100px_1fr_130px_140px_70px_120px] px-5 py-2.5 bg-gray-50 border-b border-gray-200 text-[11px] font-bold tracking-widest text-gray-400 uppercase">
            <span>Order</span>
            <span>Customer</span>
            <span>Date</span>
            <span>Status</span>
            <span>Items</span>
            <span>Total</span>
            {/* <span className="text-right">Action</span> */}
          </div>

          {loading &&
            Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="grid grid-cols-[100px_1fr_130px_140px_70px_120px] px-5 py-4 border-b border-gray-100 items-center gap-2"
              >
                {[88, 180, 100, 90, 36, 70, 76].map((w, j) => (
                  <div
                    key={j}
                    className="h-3 rounded-md bg-gray-100 shimmer"
                    style={{ width: w, animationDelay: `${i * 60}ms` }}
                  />
                ))}
              </div>
            ))}

          {!loading && orders.length === 0 && (
            <div className="py-20 text-center">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-base font-semibold text-gray-700 mb-1">
                No orders found
              </p>
              <p className="text-sm text-gray-400">
                Try adjusting your filters
              </p>
            </div>
          )}

          {!loading &&
            orders.map((order, idx) => {
              const firstItem = order.items?.[0];
              const src = imgUrl(firstItem?.image);
              return (
                <div
                  key={order.id}
                  onClick={() => openOrderDetail(order)}
                  className="grid grid-cols-[100px_1fr_130px_140px_70px_120px] px-5 py-3.5 border-b border-gray-100 items-center cursor-pointer hover:bg-indigo-50/40 transition-colors duration-100"
                  style={{ animation: `fadeUp .28s ease ${idx * 20}ms both` }}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
                      <ProductImage
                        src={src}
                        alt=""
                        className="w-full h-full"
                      />
                    </div>
                    <span className="font-mono text-xs text-indigo-600 font-semibold">
                      #{order.id}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${avatarColor(order.user_detail?.username)}`}
                    >
                      {(order.user_detail?.username || "?")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {order.user_detail?.username}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {order.user_detail?.email}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(order.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <StatusBadge status={order.status} />
                  <span className="text-sm text-gray-500">
                    {order.items_count}
                  </span>
                  <span className="font-mono text-sm font-semibold text-gray-800">
                    {fmtCurrency(order.total_amount || order.total)}
                  </span>
                  {/* <div
                    className="flex justify-end"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <StatusDropdown
                      orderId={order.id}
                      current={order.status}
                      onUpdate={handleStatusUpdate}
                    />
                  </div> */}
                </div>
              );
            })}
        </div>

        {/* Pagination */}
        {!loading && totalPages > 0 && (
          <div
            className="flex flex-col-reverse sm:flex-row justify-between items-center mt-4 gap-3 fade-up"
            style={{ animationDelay: "120ms" }}
          >
            <p className="text-sm text-gray-500">
              Showing{" "}
              <span className="font-semibold text-gray-800">
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)}
              </span>{" "}
              of <span className="font-semibold text-gray-800">{total}</span>{" "}
              orders
            </p>
            <Pagination page={page} totalPages={totalPages} onPage={setPage} />
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {modalOrder && (
        <OrderDetailModal
          order={modalOrder}
          onClose={() => setModalOrder(null)}
          onUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
}
