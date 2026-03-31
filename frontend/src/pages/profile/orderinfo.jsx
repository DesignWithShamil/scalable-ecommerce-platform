import React, { useState, useEffect, useCallback } from "react";
import { getOrders, cancelOrder } from "../../services/api/order/ordersApi";
import { useNavigate } from "react-router-dom";

// ─────────────────────────────────────────────────────────────────────────────
// STATUS CONFIG
// ─────────────────────────────────────────────────────────────────────────────
const STATUS_META = {
  pending: { label: "Pending", step: 1, badge: "bg-amber-100 text-amber-600" },
  confirmed: {
    label: "Confirmed",
    step: 2,
    badge: "bg-blue-100 text-blue-600",
  },
  shipped: {
    label: "Shipped",
    step: 3,
    badge: "bg-violet-100 text-violet-600",
  },
  delivered: {
    label: "Delivered",
    step: 4,
    badge: "bg-emerald-100 text-emerald-600",
  },
  cancelled: { label: "Cancelled", step: 0, badge: "bg-red-100 text-red-500" },
};

const CANCEL_ALLOWED = ["pending", "confirmed"];
const STATUS_FILTERS = [
  "all",
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];
const PAGE_SIZE = 5;
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from(
  { length: CURRENT_YEAR - 2021 },
  (_, i) => CURRENT_YEAR - i,
);
const MONTHS = [
  { value: 1, label: "Jan" },
  { value: 2, label: "Feb" },
  { value: 3, label: "Mar" },
  { value: 4, label: "Apr" },
  { value: 5, label: "May" },
  { value: 6, label: "Jun" },
  { value: 7, label: "Jul" },
  { value: 8, label: "Aug" },
  { value: 9, label: "Sep" },
  { value: 10, label: "Oct" },
  { value: 11, label: "Nov" },
  { value: 12, label: "Dec" },
];

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
const normalizeStatus = (s) => (s ?? "pending").toString().toLowerCase();

const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";
const resolveImage = (url) => {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${BASE_URL}${url}`;
};

// ── Fixed formatAddress: handles JSON string, plain object, and broken Python repr ──
const formatAddress = (address) => {
  if (!address) return "No address provided";

  let obj = address;

  if (typeof address === "string") {
    // Try proper JSON first
    try {
      obj = JSON.parse(address);
    } catch {
      // Fix Python repr (single quotes) and try again
      try {
        const fixed = address
          .replace(/'/g, '"')
          .replace(/\bNone\b/g, "null")
          .replace(/\bTrue\b/g, "true")
          .replace(/\bFalse\b/g, "false");
        obj = JSON.parse(fixed);
      } catch {
        return address; // last resort: show raw
      }
    }
  }

  if (typeof obj === "object" && obj !== null) {
    const { name, phone, address_line, city, state, pincode } = obj;
    return [
      name,
      address_line,
      [city, state].filter(Boolean).join(", "),
      pincode,
      phone,
    ]
      .filter(Boolean)
      .join("\n");
  }

  return String(address);
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

// ─────────────────────────────────────────────────────────────────────────────
// ITEM IMAGE — with graceful fallback
// ─────────────────────────────────────────────────────────────────────────────
function ItemImage({ src, alt, size = "md" }) {
  const [err, setErr] = useState(false);
  const resolved = resolveImage(src);
  const dim = size === "sm" ? "w-12 h-12" : "w-14 h-14";

  return (
    <div
      className={`${dim} rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center flex-shrink-0 overflow-hidden`}
    >
      {resolved && !err ? (
        <img
          src={resolved}
          alt={alt || "product"}
          className="w-full h-full object-cover"
          onError={() => setErr(true)}
        />
      ) : (
        <span className={size === "sm" ? "text-xl" : "text-2xl"}>📦</span>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEPPER
// ─────────────────────────────────────────────────────────────────────────────
function OrderStepper({ status }) {
  const steps = ["Pending", "Confirmed", "Shipped", "Delivered"];
  const normalized = normalizeStatus(status);
  const current = STATUS_META[normalized]?.step ?? 0;

  if (normalized === "cancelled")
    return (
      <div className="flex items-center gap-2 py-3">
        <span className="text-red-500 font-bold text-lg">✕</span>
        <span className="text-red-500 font-semibold text-sm font-mono">
          Order Cancelled
        </span>
      </div>
    );

  return (
    <div className="flex items-center overflow-x-auto py-3">
      {steps.map((s, i) => {
        const done = i + 1 < current;
        const active = i + 1 === current;
        return (
          <React.Fragment key={s}>
            <div className="flex flex-col items-center min-w-[64px]">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all
                ${done ? "bg-emerald-500 text-white" : active ? "bg-[#1a1a2e] text-white ring-4 ring-[#1a1a2e]/20" : "bg-gray-200 text-gray-400"}`}
              >
                {done ? "✓" : i + 1}
              </div>
              <span
                className={`text-[10px] mt-1 whitespace-nowrap
                ${active ? "text-[#1a1a2e] font-bold" : done ? "text-emerald-500" : "text-gray-400"}`}
              >
                {s}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 min-w-[16px] transition-all ${done ? "bg-emerald-500" : "bg-gray-200"}`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TOAST
// ─────────────────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    if (msg) {
      const t = setTimeout(onClose, 3500);
      return () => clearTimeout(t);
    }
  }, [msg, onClose]);

  if (!msg) return null;
  return (
    <div
      className={`fixed bottom-6 right-4 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl text-white text-sm font-mono
      ${type === "success" ? "bg-emerald-500" : "bg-red-500"}`}
    >
      <span>{type === "success" ? "✓" : "✕"}</span>
      <span>{msg}</span>
      <button
        onClick={onClose}
        className="ml-1 text-white/70 hover:text-white text-lg leading-none cursor-pointer bg-transparent border-none"
      >
        ×
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CANCEL CONFIRM MODAL
// ─────────────────────────────────────────────────────────────────────────────
function CancelConfirmModal({ order, onConfirm, onClose, loading }) {
  if (!order) return null;
  return (
    <div
      className="fixed inset-0 z-[1100] bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl"
      >
        <div className="text-5xl text-center">🛑</div>
        <h3 className="text-center mt-3 mb-2 text-[#1a1a2e] text-lg font-extrabold">
          Cancel Order #{order.id}?
        </h3>
        <p className="text-center text-gray-500 text-sm mb-6">
          This will restore stock for all items. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-bold text-sm hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Keep Order
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 py-3 rounded-xl text-white font-bold text-sm transition-colors ${loading ? "bg-red-300 cursor-not-allowed" : "bg-red-500 hover:bg-red-600 cursor-pointer"}`}
          >
            {loading ? "Cancelling…" : "Yes, Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ORDER DETAIL MODAL
// ─────────────────────────────────────────────────────────────────────────────
function OrderDetailModal({ order, onClose, onCancelRequest }) {
  if (!order) return null;
  const normalized = normalizeStatus(order.status);
  const meta = STATUS_META[normalized] || STATUS_META.pending;
  const canCancel = CANCEL_ALLOWED.includes(normalized);

  return (
    <div
      className="fixed inset-0 z-[1000] bg-[rgba(15,15,30,0.65)] backdrop-blur-sm flex items-end justify-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-t-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
        style={{ animation: "slideModalUp 0.35s cubic-bezier(0.16,1,0.3,1)" }}
      >
        {/* Drag handle */}
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mt-3" />

        {/* Header */}
        <div className="flex justify-between items-start px-6 pt-5">
          <div>
            <p className="text-xs text-gray-400 font-mono tracking-wider">
              ORDER
            </p>
            <h2 className="text-2xl font-black text-[#1a1a2e] mt-0.5 mb-1">
              #{order.id}
            </h2>
            <span
              className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold tracking-wide ${meta.badge}`}
            >
              {meta.label}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 text-lg transition-colors cursor-pointer border-none"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pb-8">
          <OrderStepper status={order.status} />

          {/* Meta grid */}
          <div className="bg-gray-50 rounded-2xl p-4 grid grid-cols-2 gap-3 mb-5">
            <div>
              <p className="text-[11px] text-gray-400 font-semibold tracking-wider">
                PLACED ON
              </p>
              <p className="font-bold text-[#1a1a2e] text-sm mt-0.5">
                {formatDate(order.created_at)}
              </p>
              <p className="text-xs text-gray-500">
                {formatTime(order.created_at)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-400 font-semibold tracking-wider">
                TOTAL
              </p>
              <p className="text-xl font-black text-[#1a1a2e] mt-0.5">
                ₹{parseFloat(order.total_amount).toLocaleString("en-IN")}
              </p>
            </div>

            {/* ── Fixed address display ── */}
            <div className="col-span-2">
              <p className="text-[11px] text-gray-400 font-semibold tracking-wider mb-1">
                DELIVERY ADDRESS
              </p>
              <div className="flex items-start gap-2">
                <span className="text-gray-400 mt-0.5">📍</span>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {formatAddress(order.address)}
                </p>
              </div>
            </div>
          </div>

          {/* ── Items with images ── */}
          <p className="font-extrabold text-[#1a1a2e] mb-3">
            Items ({order.items?.length})
          </p>
          <div className="flex flex-col gap-3 mb-6">
            {order.items?.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 items-center border border-gray-100 rounded-2xl p-3.5"
              >
                {/* ── Image using ItemImage component ── */}
                <ItemImage src={item.image} alt={item.product_name} size="md" />

                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#1a1a2e] text-sm truncate">
                    {item.product_name}
                  </p>
                  {item.variant_sku && (
                    <p className="text-[11px] text-gray-400 font-mono mt-0.5">
                      {item.variant_sku}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Qty: {item.quantity}
                  </p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="font-extrabold text-[#1a1a2e]">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                  {item.mrp > item.price && (
                    <p className="text-xs text-gray-400 line-through">
                      ₹{(item.mrp * item.quantity).toLocaleString("en-IN")}
                    </p>
                  )}
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    ₹{parseFloat(item.price).toLocaleString("en-IN")} each
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Cancel CTA */}
          {canCancel ? (
            <button
              onClick={() => onCancelRequest(order)}
              className="w-full py-4 rounded-2xl border-2 border-red-500 text-red-500 font-extrabold text-sm hover:bg-red-50 transition-colors cursor-pointer bg-transparent"
            >
              Cancel This Order
            </button>
          ) : normalized !== "cancelled" ? (
            <p className="text-center text-xs text-gray-400">
              Orders can only be cancelled before shipment.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ORDER CARD — also uses ItemImage
// ─────────────────────────────────────────────────────────────────────────────
function OrderCard({ order, onClick }) {
  const normalized = normalizeStatus(order.status);
  const meta = STATUS_META[normalized] || STATUS_META.pending;
  const preview = order.items?.[0];
  const extra = (order.items?.length ?? 1) - 1;

  return (
    <div
      onClick={() => onClick(order)}
      className="bg-white rounded-2xl p-4 border border-gray-100 cursor-pointer shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
    >
      <div className="flex justify-between items-start mb-3.5">
        <div>
          <p className="text-[11px] text-gray-400 font-mono tracking-wide">
            ORDER #{order.id}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {formatDate(order.created_at)}
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-[11px] font-bold tracking-wide ${meta.badge}`}
        >
          {meta.label}
        </span>
      </div>

      <div className="flex gap-3 items-center">
        <ItemImage src={preview?.image} alt={preview?.product_name} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="font-bold text-[#1a1a2e] text-sm truncate">
            {preview?.product_name}
          </p>
          {extra > 0 && (
            <p className="text-xs text-gray-400 mt-0.5">
              +{extra} more item{extra > 1 ? "s" : ""}
            </p>
          )}
        </div>
        <div className="text-right flex-shrink-0">
          <p className="font-black text-[#1a1a2e] text-base">
            ₹{parseFloat(order.total_amount).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className="mt-3.5 flex justify-end">
        <span className="text-xs text-gray-400 flex items-center gap-1">
          View details <span className="text-base">›</span>
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGINATION
// ─────────────────────────────────────────────────────────────────────────────
function Pagination({ page, totalCount, pageSize, onPageChange }) {
  const totalPages = Math.ceil(totalCount / pageSize);
  if (totalPages <= 1) return null;

  const getPages = () => {
    const pages = [];
    const left = Math.max(2, page - 1);
    const right = Math.min(totalPages - 1, page + 1);
    pages.push(1);
    if (left > 2) pages.push("…left");
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages - 1) pages.push("…right");
    if (totalPages > 1) pages.push(totalPages);
    return pages;
  };

  const btn =
    "flex items-center justify-center w-9 h-9 rounded-xl text-sm font-bold transition-all duration-150 cursor-pointer border-none select-none";

  return (
    <div className="flex items-center justify-center gap-1.5 pt-6 pb-2">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className={`${btn} ${page === 1 ? "text-gray-300 bg-white cursor-not-allowed" : "text-gray-500 bg-white hover:bg-gray-100 shadow-sm"}`}
      >
        ‹
      </button>

      {getPages().map((p) =>
        typeof p === "string" ? (
          <span
            key={p}
            className="w-9 h-9 flex items-center justify-center text-gray-400 text-sm"
          >
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`${btn} ${p === page ? "bg-[#1a1a2e] text-white shadow-lg scale-105" : "bg-white text-gray-600 hover:bg-gray-100 shadow-sm"}`}
          >
            {p}
          </button>
        ),
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className={`${btn} ${page === totalPages ? "text-gray-300 bg-white cursor-not-allowed" : "text-gray-500 bg-white hover:bg-gray-100 shadow-sm"}`}
      >
        ›
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function OrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "success" });
  const [statusFilter, setStatusFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [page, setPage] = useState(1);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, page_size: PAGE_SIZE };
      if (statusFilter !== "all") params.status = statusFilter;
      if (yearFilter) params.year = Number(yearFilter);
      if (monthFilter) params.month = Number(monthFilter);

      const res = await getOrders(params);

      if (Array.isArray(res)) {
        setOrders(res);
        setTotalCount(res.length);
      } else if (res?.results) {
        setOrders(res.results);
        setTotalCount(res.count ?? res.results.length);
      } else {
        setOrders([]);
        setTotalCount(0);
      }
    } catch (err) {
      setToast({ msg: err?.message || "Failed to load orders", type: "error" });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, yearFilter, monthFilter, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);
  useEffect(() => {
    setPage(1);
  }, [statusFilter, yearFilter, monthFilter]);

  async function handleCancel() {
    if (!cancelTarget) return;
    setCancelLoading(true);
    try {
      await cancelOrder(cancelTarget.id);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === cancelTarget.id ? { ...o, status: "cancelled" } : o,
        ),
      );
      if (selectedOrder?.id === cancelTarget.id)
        setSelectedOrder((o) => ({ ...o, status: "cancelled" }));
      setToast({ msg: "Order cancelled successfully", type: "success" });
      setCancelTarget(null);
    } catch (err) {
      setToast({
        msg: err?.message || err?.detail || "Failed to cancel order",
        type: "error",
      });
    } finally {
      setCancelLoading(false);
    }
  }

  function handleYearChange(val) {
    setYearFilter(val);
    if (!val) setMonthFilter("");
  }

  const hasActiveFilters = statusFilter !== "all" || yearFilter || monthFilter;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');
        @keyframes slideUp      { from { transform:translateY(20px); opacity:0 } to { transform:translateY(0); opacity:1 } }
        @keyframes slideModalUp { from { transform:translateY(100%) }             to { transform:translateY(0) } }
        body, * { font-family: 'Nunito', sans-serif; }
        .font-mono { font-family: 'DM Mono', monospace !important; }
        ::-webkit-scrollbar { width:4px; height:4px }
        ::-webkit-scrollbar-thumb { background:#d1d5db; border-radius:99px }
        .scrollbar-none::-webkit-scrollbar { display:none }
        .scrollbar-none { -ms-overflow-style:none; scrollbar-width:none }
        select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 10px center;
          padding-right: 28px !important;
        }
      `}</style>

      <div className="min-h-screen bg-[#F7F8FC]">
        {/* Back button (mobile) */}
        <div className="py-3 px-4 lg:hidden">
          <button
            onClick={() => navigate("/profile")}
            className="flex items-center gap-2 rounded-full bg-white border border-stone-200 shadow-sm px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 active:scale-95 transition-all duration-150"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 14L4 9L9 4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 9H14.5C17 9 20 10.5 20 15C20 19 17 20 14.5 20H12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back
          </button>
        </div>

        {/* Topbar */}
        <div className="bg-[#1a1a2e] shadow-lg">
          <div className="max-w-2xl mx-auto px-6 py-5 flex items-center gap-3">
            <span className="text-2xl">🛍️</span>
            <h1 className="text-white text-xl font-black tracking-tight">
              My Orders
            </h1>
            {!loading && (
              <span className="ml-auto bg-white/10 text-white/70 rounded-full px-3 py-0.5 text-xs font-mono">
                {totalCount} total
              </span>
            )}
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-4 pt-5 pb-20">
          {/* Status filter pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 mb-3 scrollbar-none">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-[13px] font-semibold transition-all duration-200 border-none outline-none cursor-pointer
                  ${statusFilter === f ? "bg-[#1a1a2e] text-white shadow-lg" : "bg-white text-gray-500 shadow-sm hover:bg-gray-50"}`}
              >
                {f === "all" ? "All" : STATUS_META[f]?.label}
              </button>
            ))}
          </div>

          {/* Year / Month selects */}
          <div className="flex gap-2 mb-5">
            <select
              value={yearFilter}
              onChange={(e) => handleYearChange(e.target.value)}
              className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700 shadow-sm cursor-pointer outline-none focus:ring-2 focus:ring-[#1a1a2e]/20"
            >
              <option value="">All years</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              disabled={!yearFilter}
              className={`flex-1 border rounded-xl px-3 py-2.5 text-sm font-semibold shadow-sm outline-none transition-opacity
                ${yearFilter ? "bg-white border-gray-200 text-gray-700 cursor-pointer focus:ring-2 focus:ring-[#1a1a2e]/20" : "bg-gray-100 border-gray-100 text-gray-400 cursor-not-allowed opacity-60"}`}
            >
              <option value="">All months</option>
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                onClick={() => {
                  setStatusFilter("all");
                  setYearFilter("");
                  setMonthFilter("");
                }}
                className="flex-shrink-0 px-3 py-2.5 rounded-xl bg-white border border-gray-200 text-xs text-gray-500 font-bold shadow-sm hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex flex-col gap-3.5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl h-28 animate-pulse bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100"
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-6xl">📭</div>
              <p className="text-gray-400 mt-3 text-base">
                {!hasActiveFilters
                  ? "No orders yet"
                  : "No orders match these filters"}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={() => {
                    setStatusFilter("all");
                    setYearFilter("");
                    setMonthFilter("");
                  }}
                  className="mt-4 px-5 py-2 rounded-full bg-[#1a1a2e] text-white text-sm font-bold cursor-pointer border-none"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {orders.map((order, i) => (
                <div
                  key={order.id}
                  style={{
                    animation: "slideUp 0.4s ease both",
                    animationDelay: `${i * 0.07}s`,
                  }}
                >
                  <OrderCard order={order} onClick={setSelectedOrder} />
                </div>
              ))}

              {totalCount > PAGE_SIZE && (
                <p className="text-center text-xs text-gray-400 font-mono pt-2">
                  Showing {(page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, totalCount)} of {totalCount}{" "}
                  orders
                </p>
              )}

              <Pagination
                page={page}
                totalCount={totalCount}
                pageSize={PAGE_SIZE}
                onPageChange={(p) => {
                  setPage(p);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          )}
        </div>
      </div>

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onCancelRequest={setCancelTarget}
        />
      )}

      <CancelConfirmModal
        order={cancelTarget}
        onConfirm={handleCancel}
        onClose={() => setCancelTarget(null)}
        loading={cancelLoading}
      />
      <Toast
        msg={toast.msg}
        type={toast.type}
        onClose={() => setToast({ msg: "" })}
      />
    </>
  );
}
