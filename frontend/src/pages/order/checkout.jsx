import React, { useState, useEffect, useCallback, memo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getCart } from "../../services/api/order/cartApi";
import { getAddresses } from "../../services/api/order/adressApi";
import { placeOrder } from "../../services/api/order/ordersApi";
import { useDispatch } from "react-redux";
import { clearCartState } from "../../features/cart/cartSlice";
import { getProductVariant } from "../../services/api/productAddApi";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";
const toAbsUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
};

/* ─── Global Styles ─────────────────────────────────────────────────────── */
const GlobalStyle = memo(() => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    *, *::before, *::after { font-family:'Inter',sans-serif; box-sizing:border-box; }
    @keyframes fadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
    @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
    @keyframes scaleIn { from{opacity:0;transform:scale(.95)} to{opacity:1;transform:scale(1)} }
    @keyframes spin    { to{transform:rotate(360deg)} }
    @keyframes shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
    .anim-up    { animation:fadeUp  .4s cubic-bezier(.16,1,.3,1) both }
    .anim-in    { animation:fadeIn  .3s ease both }
    .anim-scale { animation:scaleIn .32s cubic-bezier(.16,1,.3,1) both }
    .spin-me    { animation:spin .65s linear infinite }
    .skeleton   {
      background:linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%);
      background-size:600px 100%; animation:shimmer 1.4s infinite;
    }
    .addr-cell { flex:0 0 185px; scroll-snap-align:start; }
    @media(min-width:480px){ .addr-cell { flex:0 0 200px; } }
    @media(min-width:640px){ .addr-cell { flex:0 0 215px; } }
    .add-cell  { flex:0 0 110px; scroll-snap-align:start; }
    @media(min-width:480px){ .add-cell { flex:0 0 120px; } }
    input, textarea { -webkit-appearance:none; }
  `}</style>
));

/* ─── Icons ──────────────────────────────────────────────────────────────── */
const Ic = {
  Bolt: () => (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Back: () => (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
    >
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  Tick: () => (
    <svg
      width={9}
      height={9}
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth={3.5}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Plus: () => (
    <svg
      width={15}
      height={15}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Edit: () => (
    <svg
      width={11}
      height={11}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Trash: () => (
    <svg
      width={11}
      height={11}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  ),
  Pin: () => (
    <svg
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Bag: () => (
    <svg
      width={15}
      height={15}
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
      width={11}
      height={11}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  ),
  Shield: () => (
    <svg
      width={11}
      height={11}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#9ca3af"
      strokeWidth={2}
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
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
  Lock: () => (
    <svg
      width={9}
      height={9}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  ChevDown: () => (
    <svg
      width={13}
      height={13}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
};

/* ─── Step Bar ───────────────────────────────────────────────────────────── */
function StepBar({ step }) {
  return (
    <div className="flex items-center mb-7">
      {["Address", "Payment", "Review"].map((label, i) => {
        const idx = i + 1,
          done = step > idx,
          active = step === idx;
        return (
          <React.Fragment key={label}>
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-[30px] h-[30px] rounded-full flex items-center justify-center text-[11px] font-bold transition-all
                ${done || active ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-400"}`}
              >
                {done ? <Ic.Tick /> : idx}
              </div>
              <span
                className={`text-[9px] font-semibold tracking-[.07em] uppercase
                ${active ? "text-gray-900" : done ? "text-emerald-500" : "text-gray-400"}`}
              >
                {label}
              </span>
            </div>
            {i < 2 && (
              <div
                className={`flex-1 h-[2px] mx-1.5 rounded transition-all duration-300 ${done ? "bg-emerald-400" : "bg-gray-200"}`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ─── Controlled Input ───────────────────────────────────────────────────── */
const AddrInput = memo(
  ({ label, value, onChange, placeholder, error, inputProps = {} }) => (
    <div>
      {label && (
        <label className="block text-[11px] font-medium text-gray-500 mb-1">
          {label}
        </label>
      )}
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete="off"
        {...inputProps}
        className={`w-full px-3 py-2.5 text-[13px] text-gray-900 rounded-lg border outline-none transition-all
        placeholder:text-gray-400 focus:ring-2 focus:ring-blue-300 focus:border-blue-400
        ${error ? "border-red-400 bg-red-50" : "border-gray-200 bg-white hover:border-gray-300"}`}
      />
      {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
    </div>
  ),
);
AddrInput.displayName = "AddrInput";

/* ─── Address Form ───────────────────────────────────────────────────────── */
function AddressForm({ initial = {}, onSave, onCancel, saving }) {
  const [form, setForm] = useState({
    full_name: initial.full_name || "",
    phone: initial.phone || "",
    line1: initial.line1 || "",
    line2: initial.line2 || "",
    city: initial.city || "",
    state: initial.state || "",
    pincode: initial.pincode || "",
  });
  const [errs, setErrs] = useState({});

  const setField = useCallback(
    (k) => (e) => {
      const v = e.target.value;
      setForm((p) => ({ ...p, [k]: v }));
      setErrs((p) => ({ ...p, [k]: undefined }));
    },
    [],
  );

  const validate = () => {
    const e = {};
    if (!form.full_name.trim()) e.full_name = "Required";
    if (!/^\d{10}$/.test(form.phone.trim()))
      e.phone = "Enter valid 10-digit number";
    if (!form.line1.trim()) e.line1 = "Required";
    if (!form.city.trim()) e.city = "Required";
    if (!form.state.trim()) e.state = "Required";
    if (!/^\d{6}$/.test(form.pincode.trim()))
      e.pincode = "Enter valid 6-digit pincode";
    setErrs(e);
    return !Object.keys(e).length;
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <AddrInput
          label="Full Name *"
          value={form.full_name}
          onChange={setField("full_name")}
          placeholder="John Doe"
          error={errs.full_name}
        />
        <AddrInput
          label="Phone *"
          value={form.phone}
          onChange={setField("phone")}
          placeholder="10-digit mobile"
          error={errs.phone}
          inputProps={{ maxLength: 10, inputMode: "numeric" }}
        />
      </div>
      <AddrInput
        label="Address Line 1 *"
        value={form.line1}
        onChange={setField("line1")}
        placeholder="House no., Street, Area"
        error={errs.line1}
      />
      <AddrInput
        label={
          <span>
            Address Line 2{" "}
            <span className="text-gray-400 font-normal">(optional)</span>
          </span>
        }
        value={form.line2}
        onChange={setField("line2")}
        placeholder="Landmark, Apartment"
      />
      <div className="grid grid-cols-3 gap-2">
        <AddrInput
          label="City *"
          value={form.city}
          onChange={setField("city")}
          placeholder="City"
          error={errs.city}
        />
        <AddrInput
          label="State *"
          value={form.state}
          onChange={setField("state")}
          placeholder="State"
          error={errs.state}
        />
        <AddrInput
          label="Pincode *"
          value={form.pincode}
          onChange={setField("pincode")}
          placeholder="Pincode"
          error={errs.pincode}
          inputProps={{ maxLength: 6, inputMode: "numeric" }}
        />
      </div>
      <div className="flex gap-2.5 pt-1">
        <button
          type="button"
          disabled={saving}
          onClick={() => validate() && onSave(form)}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-gray-900 text-white
            text-[11px] font-semibold tracking-wider uppercase cursor-pointer hover:bg-gray-800 transition-colors disabled:opacity-50"
        >
          {saving ? (
            <span className="spin-me w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white block" />
          ) : (
            "Save Address"
          )}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-lg border border-gray-200 text-gray-600 text-[11px] font-medium cursor-pointer hover:border-gray-400 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Address Card ───────────────────────────────────────────────────────── */
function AddressCard({ addr, selected, fromDb, onSelect, onEdit, onDelete }) {
  return (
    <div className="addr-cell">
      <div
        onClick={onSelect}
        className={`relative h-full max-h-[120px] rounded-xl border-2 p-2 my-2 cursor-pointer transition-all duration-150 select-none flex flex-col
          ${
            selected
              ? "border-blue-500 bg-blue-50/50 shadow-[0_0_0_3px_rgba(59,130,246,.15)]"
              : "border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm"
          }`}
      >
        {selected && (
          <div className="absolute -top-2.5 -right-2.5 w-[22px] h-[22px] rounded-full bg-blue-500 flex items-center justify-center shadow-md z-10">
            <Ic.Tick />
          </div>
        )}
        <div className="flex items-center justify-between mb-2">
          {fromDb ? (
            <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
              <Ic.Lock /> saved
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
              new
            </span>
          )}
          {!fromDb && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="inline-flex items-center gap-0.5 text-[10px] font-medium text-gray-400 hover:text-blue-500 bg-transparent border-none cursor-pointer transition-colors"
            >
              <Ic.Edit /> Edit
            </button>
          )}
        </div>
        <p className="text-[13px] font-bold text-gray-900 leading-tight truncate mb-1">
          {addr.full_name || "—"}
        </p>
        <div className="flex-1">
          {(addr.line1 || addr.line2) && (
            <p className="text-[11px] text-gray-500 leading-[1.55] line-clamp-2">
              {[addr.line1, addr.line2].filter(Boolean).join(", ")}
            </p>
          )}
          <p className="text-[11px] text-gray-500 leading-[1.55]">
            {[addr.city, addr.state].filter(Boolean).join(", ")}
            {addr.pincode ? ` - ${addr.pincode}` : ""}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">{addr.phone}</p>
        </div>
        {!fromDb && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="mt-2 self-start inline-flex items-center gap-1 text-[10px] text-red-400 hover:text-red-600 bg-transparent border-none cursor-pointer transition-colors"
          >
            <Ic.Trash /> Remove
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Add Address Tile ───────────────────────────────────────────────────── */
function AddTile({ onClick }) {
  return (
    <div className="add-cell">
      <div
        onClick={onClick}
        className="p-5 rounded-xl border-2 my-2 border-dashed border-gray-300 bg-gray-50
          flex flex-col items-center justify-center gap-2 cursor-pointer
          hover:border-blue-400 hover:bg-blue-50 transition-all duration-150"
      >
        <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
          <Ic.Plus />
        </div>
        <span className="text-[11px] font-semibold text-gray-500 text-center px-2 leading-tight">
          Add New
        </span>
      </div>
    </div>
  );
}

/* ─── Razorpay Payment Panel ─────────────────────────────────────────────── */
function RazorpayPanel() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100">
        <p className="text-[11px] font-bold text-gray-400 tracking-widest uppercase">
          Payment Method
        </p>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-3.5 p-4 rounded-xl border-2 border-blue-500 bg-blue-50/40 shadow-[0_0_0_3px_rgba(59,130,246,.1)]">
          <div className="w-10 h-10 rounded-lg bg-[#072654] flex items-center justify-center flex-shrink-0 text-white">
            <Ic.Bolt />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-bold text-gray-900">Razorpay</p>
            <p className="text-[10px] text-gray-400 mt-0.5">
              UPI · Cards · Net Banking · Wallets
            </p>
          </div>
          <div className="w-[18px] h-[18px] rounded-full border-2 border-blue-500 bg-blue-500 flex items-center justify-center flex-shrink-0">
            <span className="w-[7px] h-[7px] rounded-full bg-white block" />
          </div>
        </div>
        <div className="mt-3 flex items-center justify-center gap-1.5">
          <Ic.Shield />
          <span className="text-[10px] text-gray-400">
            Powered by Razorpay · 256-bit SSL secured
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─── Order Item Row ─────────────────────────────────────────────────────── */
function OrderItemRow({ item }) {
  const name = item.product_name ?? "Product";
  const qty = +(item.quantity ?? 1);
  const price = +(item.price ?? 0);
  const mrp = +(item.mrp ?? 0);
  const variantSku = item.variant_sku ?? null;
  const productSku = item.product_sku ?? null;
  const imgSrc = toAbsUrl(item.image);
  const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  return (
    <div className="flex items-start gap-3">
      <div className="w-[58px] h-[58px] rounded-lg border border-gray-200 bg-gray-100 overflow-hidden flex-shrink-0">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={name}
            className="w-full h-full object-cover block"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              e.currentTarget.parentNode.innerHTML = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:20px">📦</div>`;
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[20px]">
            📦
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-gray-900 leading-snug line-clamp-2">
          {name}
        </p>
        <div className="flex flex-wrap gap-1.5 mt-1">
          {variantSku && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-600 border border-blue-100">
              {variantSku}
            </span>
          )}
          {productSku && (
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-gray-100 text-gray-500">
              {productSku}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[11px] text-gray-400">Qty: {qty}</span>
          {discount > 0 && (
            <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded">
              {discount}% off
            </span>
          )}
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-[13px] font-bold text-gray-900">
          ₹{(price * qty).toLocaleString()}
        </p>
        {mrp > price && (
          <p className="text-[11px] text-gray-400 line-through">
            ₹{(mrp * qty).toLocaleString()}
          </p>
        )}
        {qty > 1 && (
          <p className="text-[10px] text-gray-400">
            ₹{price.toLocaleString()} × {qty}
          </p>
        )}
      </div>
    </div>
  );
}

/* ─── Panel ──────────────────────────────────────────────────────────────── */
function Panel({ title, rightEl, children }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <p className="text-[11px] font-bold text-gray-400 tracking-widest uppercase">
          {title}
        </p>
        {rightEl}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

/* ─── Mobile Summary ─────────────────────────────────────────────────────── */
function MobileSummary({ items, subtotal, totalDiscount, delivery, grand }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden bg-white border border-gray-200 rounded-xl overflow-hidden mb-4">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full px-4 py-3 flex items-center justify-between cursor-pointer bg-transparent border-none"
      >
        <div className="flex items-center gap-2">
          <p className="text-[11px] font-bold text-gray-400 tracking-widest uppercase">
            Order Summary
          </p>
          <span className="text-[11px] text-gray-400">
            {items.length} item{items.length !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-bold text-gray-900">
            ₹{grand.toLocaleString()}
          </span>
          <span
            className={`text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            <Ic.ChevDown />
          </span>
        </div>
      </button>
      {open && (
        <div className="border-t border-gray-100">
          <div className="p-4 flex flex-col gap-4 max-h-[260px] overflow-y-auto">
            {items.length === 0 ? (
              <p className="text-[12px] text-gray-400 text-center py-4">
                No items in cart
              </p>
            ) : (
              items.map((item, i) => (
                <OrderItemRow key={item.id ?? i} item={item} />
              ))
            )}
          </div>
          <div className="px-4 pb-4 border-t border-gray-100 flex flex-col gap-2 pt-3">
            {[
              ["Subtotal", `₹${subtotal.toLocaleString()}`, "text-gray-900"],
              ...(totalDiscount > 0
                ? [
                    [
                      "Discount",
                      `−₹${totalDiscount.toLocaleString()}`,
                      "text-emerald-600",
                    ],
                  ]
                : []),
              [
                "Delivery",
                delivery === 0 ? "FREE" : `₹${delivery}`,
                delivery === 0 ? "text-emerald-600" : "text-gray-900",
              ],
            ].map(([lbl, val, cls]) => (
              <div key={lbl} className="flex justify-between">
                <span className="text-[12px] text-gray-500">{lbl}</span>
                <span className={`text-[12px] font-semibold ${cls}`}>
                  {val}
                </span>
              </div>
            ))}
            <div className="flex justify-between items-center pt-2 border-t border-gray-100 mt-1">
              <span className="text-[13px] font-semibold text-gray-900">
                Total
              </span>
              <span className="text-[16px] font-bold text-gray-900">
                ₹{grand.toLocaleString()}
              </span>
            </div>
            {totalDiscount > 0 && (
              <p className="text-center text-[10px] text-emerald-600 font-semibold">
                You save ₹{totalDiscount.toLocaleString()} on this order 🎉
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Desktop Summary ────────────────────────────────────────────────────── */
function DesktopSummary({ items, subtotal, totalDiscount, delivery, grand }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <p className="text-[11px] font-bold text-gray-400 tracking-widest uppercase">
          Order Summary
        </p>
        <span className="text-[11px] text-gray-400">
          {items.length} item{items.length !== 1 ? "s" : ""}
        </span>
      </div>
      <div
        className="p-4 flex flex-col gap-4 max-h-[260px] overflow-y-auto"
        style={{ scrollbarWidth: "none" }}
      >
        {items.length === 0 ? (
          <p className="text-[12px] text-gray-400 text-center py-4">
            No items in cart
          </p>
        ) : (
          items.map((item, i) => (
            <OrderItemRow key={item.id ?? i} item={item} />
          ))
        )}
      </div>
      <div className="px-4 py-4 border-t border-gray-100 flex flex-col gap-2">
        {[
          ["Subtotal", `₹${subtotal.toLocaleString()}`, "text-gray-900"],
          ...(totalDiscount > 0
            ? [
                [
                  "Discount",
                  `−₹${totalDiscount.toLocaleString()}`,
                  "text-emerald-600",
                ],
              ]
            : []),
          [
            "Delivery",
            delivery === 0 ? "FREE" : `₹${delivery}`,
            delivery === 0 ? "text-emerald-600" : "text-gray-900",
          ],
        ].map(([lbl, val, cls]) => (
          <div key={lbl} className="flex justify-between">
            <span className="text-[12px] text-gray-500">{lbl}</span>
            <span className={`text-[12px] font-semibold ${cls}`}>{val}</span>
          </div>
        ))}
        {delivery > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-2 bg-amber-50 border border-amber-200 rounded-lg">
            <Ic.Tag />
            <p className="text-[10px] text-amber-700">
              Add ₹{(500 - subtotal).toLocaleString()} more for free delivery
            </p>
          </div>
        )}
        <div className="flex justify-between items-center pt-2 border-t border-gray-100 mt-1">
          <span className="text-[13px] font-semibold text-gray-900">Total</span>
          <span className="text-[18px] font-bold text-gray-900">
            ₹{grand.toLocaleString()}
          </span>
        </div>
        {totalDiscount > 0 && (
          <p className="text-center text-[10px] text-emerald-600 font-semibold">
            You save ₹{totalDiscount.toLocaleString()} on this order 🎉
          </p>
        )}
      </div>
      <div className="px-4 pb-4 flex items-center justify-center gap-1.5">
        <Ic.Shield />
        <span className="text-[9px] text-gray-400 tracking-wide">
          Secure & encrypted checkout
        </span>
      </div>
    </div>
  );
}

/* ─── Success Modal ──────────────────────────────────────────────────────── */
function SuccessModal({ orderId, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 anim-in"
      style={{ background: "rgba(0,0,0,.45)", backdropFilter: "blur(4px)" }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 text-center anim-scale">
        <div className="w-[68px] h-[68px] rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center mx-auto mb-5">
          <svg
            width={34}
            height={34}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#10b981"
            strokeWidth={1.8}
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="9 12 11 14 15 10" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Order Placed!</h2>
        <p className="text-[13px] text-gray-500 leading-relaxed mb-1">
          Your order has been confirmed.
        </p>
        {orderId && (
          <p className="text-[11px] text-gray-400 font-mono mb-6">
            Order ID: #{orderId}
          </p>
        )}
        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-gray-900 text-white text-[12px] font-semibold tracking-wider uppercase hover:bg-gray-800 transition-colors cursor-pointer"
        >
          View My Orders
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN CHECKOUT
══════════════════════════════════════════════════════════════════════════ */
export default function Checkout() {
  const nav = useNavigate();
  const dispatch = useDispatch();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [items, setItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selAddr, setSelAddr] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editIdx, setEditIdx] = useState(null);
  const [addrSaving] = useState(false);
  const [params] = useSearchParams();

  // FIX: Parse query params with correct types
  const directBuy = params.get("direct") === "true";
  const variantId = params.get("variantId"); // keep as string for URL; cast to Number when needed
  const qty = Math.max(1, Number(params.get("qty")) || 1);

  /* ── Boot: single useEffect, no duplicate fetching ── */
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        if (directBuy && variantId) {
          // ── DIRECT BUY FLOW ──
          const res = await getProductVariant(variantId);
          const v = res.data ?? res;

          // Normalize fields — handle different API response shapes
          setItems([
            {
              id: v.id,
              product_name:
                v.product_name ?? v.product?.name ?? v.name ?? "Product",
              price: v.price,
              mrp: v.mrp ?? v.compare_price ?? 0,
              image: v.image ?? v.images?.[0]?.image ?? null,
              variant_sku: v.sku ?? v.variant_sku ?? null,
              quantity: qty,
            },
          ]);
        } else {
          // ── CART FLOW ──
          const cartRes = await getCart();
          const cartData = cartRes.data ?? cartRes;
          const all =
            cartData?.results ??
            cartData?.items ??
            (Array.isArray(cartData) ? cartData : []);

          setItems(
            all.filter((i) => {
              const s = i.stock ?? i.variant_details?.stock;
              return s === undefined || +s > 0;
            }),
          );
        }

        // ── Addresses (common to both flows) ──
        const addrRes = await getAddresses();
        const raw =
          addrRes?.addresses ??
          addrRes?.results ??
          addrRes?.data?.addresses ??
          addrRes?.data?.results ??
          (Array.isArray(addrRes?.data) ? addrRes.data : null) ??
          (Array.isArray(addrRes) ? addrRes : []);

        const saved = raw.map((a) => ({
          ...a,
          full_name: a.full_name || a.name || "",
          line1: a.line1 || a.address_line || a.address || "",
          _fromDb: true,
        }));

        setAddresses(saved);
        setSelAddr(0);
        if (!saved.length) setShowForm(true);
      } catch (err) {
        console.error("Checkout load error:", err);
        setError("Failed to load checkout data.");
      } finally {
        setLoading(false);
      }
    })();
  }, [directBuy, variantId, qty]);

  /* ── Totals ── */
  const subtotal = items.reduce(
    (a, i) => a + +(i.price ?? 0) * +(i.quantity ?? 1),
    0,
  );
  const mrpTotal = items.reduce(
    (a, i) => a + +(i.mrp ?? 0) * +(i.quantity ?? 1),
    0,
  );
  const totalDiscount = mrpTotal > subtotal ? mrpTotal - subtotal : 0;
  const delivery = subtotal > 0 && subtotal < 500 ? 49 : 0;
  const grand = subtotal + delivery;

  /* ── Address handlers ── */
  const saveNew = (form) => {
    setAddresses((p) => {
      const n = [...p, { ...form, _fromDb: false }];
      setSelAddr(n.length - 1);
      return n;
    });
    setShowForm(false);
  };

  const saveEdit = (form) => {
    setAddresses((p) =>
      p.map((a, i) => (i === editIdx ? { ...form, _fromDb: false } : a)),
    );
    setEditIdx(null);
  };

  const deleteLocal = (idx) => {
    setAddresses((p) => p.filter((_, i) => i !== idx));
    setSelAddr((p) => (p >= idx && p > 0 ? p - 1 : 0));
  };

  /* ── Place Order ── */
  const handlePlaceOrder = async () => {
    setSubmitting(true);
    setError("");

    try {
      const selectedAddress = addresses[selAddr];
      if (!selectedAddress) {
        setError("Please select a delivery address");
        return;
      }

      const payload = {
        address: {
          name: selectedAddress.full_name,
          phone: selectedAddress.phone,
          address_line: [selectedAddress.line1, selectedAddress.line2]
            .filter(Boolean)
            .join(", "),
          city: selectedAddress.city,
          state: selectedAddress.state,
          pincode: selectedAddress.pincode,
        },
      };

      // FIX: Cast to Number — backend expects IntegerField, not string
      if (directBuy && variantId) {
        payload.variant_id = Number(variantId);
        payload.quantity = Number(qty);
      }

      const res = await placeOrder(payload);
      const orderId = res?.order_id ?? res?.data?.order_id;

      if (!orderId) {
        throw new Error("Order ID missing in response");
      }

      setSuccess({ orderId });
      dispatch(clearCartState());
    } catch (err) {
      console.error("Order Error:", err);

      // Normalise error message from various response shapes
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.non_field_errors?.[0] ||
        err?.response?.data?.stock_errors?.[0] ||
        err?.detail ||
        err?.message ||
        (typeof err === "object" ? Object.values(err)[0] : null) ||
        "Order failed. Please try again.";

      setError(String(msg));
    } finally {
      setSubmitting(false);
    }
  };

  const canProceed = addresses.length > 0 && !showForm && editIdx === null;
  const summaryProps = { items, subtotal, totalDiscount, delivery, grand };

  /* ── Skeleton ── */
  if (loading)
    return (
      <div className="bg-gray-50 min-h-screen p-4 sm:p-6">
        <GlobalStyle />
        <div className="max-w-5xl mx-auto">
          <div className="skeleton h-3 w-40 rounded mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_308px] gap-5">
            <div className="flex flex-col gap-3">
              <div className="skeleton h-[56px] rounded-xl" />
              <div className="skeleton h-[200px] rounded-xl" />
            </div>
            <div className="skeleton h-80 rounded-xl hidden lg:block" />
          </div>
        </div>
      </div>
    );

  return (
    <div className="bg-gray-50 min-h-screen">
      <GlobalStyle />
      {success && (
        <SuccessModal
          orderId={success.orderId}
          onClose={() => nav("/profile/orders")}
        />
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pt-5 pb-32 sm:pb-16">
        {/* Header */}
        <div className="mb-5">
          <button
            onClick={() => nav(directBuy ? -1 : "/cart")}
            className="inline-flex items-center gap-1.5 text-[10px] font-medium text-gray-400 tracking-widest uppercase hover:text-gray-700 transition-colors bg-transparent border-none cursor-pointer mb-2"
          >
            <Ic.Back /> {directBuy ? "Back" : "Back to Cart"}
          </button>
          <h1 className="text-[1.6rem] sm:text-[1.8rem] font-bold text-gray-900 tracking-tight">
            Checkout
          </h1>
        </div>

        {/* Error banner */}
        {error && (
          <div className="anim-in flex items-center gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl mb-5">
            <span className="text-[12px] font-medium text-red-600 flex-1">
              {error}
            </span>
            <button
              onClick={() => setError("")}
              className="text-red-400 hover:text-red-600 bg-transparent border-none cursor-pointer"
            >
              <Ic.Close />
            </button>
          </div>
        )}

        <StepBar step={step} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* ════ LEFT ════ */}
          <div className="flex flex-col gap-4">
            <MobileSummary {...summaryProps} />

            {/* ── STEP 1 — ADDRESS ── */}
            {step === 1 && (
              <div className="anim-up">
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-[11px] font-bold text-gray-400 tracking-widest uppercase">
                      Delivery Address
                    </p>
                    {addresses.length > 0 && (
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {addresses.length} address
                        {addresses.length > 1 ? "es" : ""} · swipe to view all
                      </p>
                    )}
                  </div>

                  <div className="p-3 sm:p-4 flex flex-col gap-3">
                    {!showForm && editIdx === null && (
                      <div className="w-full overflow-hidden">
                        <Swiper
                          spaceBetween={12}
                          slidesPerView={"auto"}
                          grabCursor={true}
                        >
                          <SwiperSlide style={{ width: "180px" }}>
                            <AddTile onClick={() => setShowForm(true)} />
                          </SwiperSlide>
                          {addresses.map((addr, i) => (
                            <SwiperSlide
                              key={addr.id ?? `addr-${i}`}
                              style={{ width: "180px" }}
                            >
                              <AddressCard
                                addr={addr}
                                selected={selAddr === i}
                                fromDb={addr._fromDb === true}
                                onSelect={() => setSelAddr(i)}
                                onEdit={() => setEditIdx(i)}
                                onDelete={() => deleteLocal(i)}
                              />
                            </SwiperSlide>
                          ))}
                        </Swiper>

                        {addresses[selAddr] && (
                          <div className="mt-2 flex items-center gap-2.5 px-3 py-2.5 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                              <Ic.Tick />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[12px] font-semibold text-blue-700 truncate">
                                {addresses[selAddr].full_name}
                              </p>
                              <p className="text-[11px] text-blue-500 truncate">
                                {[
                                  addresses[selAddr].line1,
                                  addresses[selAddr].city,
                                  addresses[selAddr].pincode,
                                ]
                                  .filter(Boolean)
                                  .join(", ")}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {editIdx !== null && (
                      <div className="anim-scale border border-blue-300 rounded-xl p-4 bg-blue-50/30">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-[11px] font-bold text-blue-700 tracking-widest uppercase">
                            Edit Address
                          </p>
                          <button
                            onClick={() => setEditIdx(null)}
                            className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer"
                          >
                            <Ic.Close />
                          </button>
                        </div>
                        <AddressForm
                          initial={addresses[editIdx]}
                          onSave={saveEdit}
                          onCancel={() => setEditIdx(null)}
                          saving={addrSaving}
                        />
                      </div>
                    )}

                    {showForm && (
                      <div className="anim-scale border border-blue-300 rounded-xl p-4 bg-blue-50/30">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-[11px] font-bold text-blue-700 tracking-widest uppercase">
                            New Address
                          </p>
                          {addresses.length > 0 && (
                            <button
                              onClick={() => setShowForm(false)}
                              className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer"
                            >
                              <Ic.Close />
                            </button>
                          )}
                        </div>
                        <AddressForm
                          onSave={saveNew}
                          onCancel={
                            addresses.length > 0
                              ? () => setShowForm(false)
                              : null
                          }
                          saving={addrSaving}
                        />
                      </div>
                    )}

                    {!addresses.length && !showForm && (
                      <div className="text-center py-10">
                        <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-3 text-blue-400">
                          <Ic.Pin />
                        </div>
                        <p className="text-[12px] text-gray-500 mb-3">
                          No saved addresses yet.
                        </p>
                        <button
                          onClick={() => setShowForm(true)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gray-900 text-white text-[11px] font-semibold cursor-pointer hover:bg-gray-800 transition-colors"
                        >
                          <Ic.Plus /> Add Address
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  disabled={!canProceed}
                  onClick={() => setStep(2)}
                  className="mt-4 w-full py-3.5 rounded-xl bg-gray-900 text-white text-[12px] font-semibold tracking-wider uppercase
                    cursor-pointer hover:bg-gray-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Continue to Payment
                </button>
              </div>
            )}

            {/* ── STEP 2 — PAYMENT ── */}
            {step === 2 && (
              <div className="anim-up">
                <RazorpayPanel />

                {addresses[selAddr] && (
                  <div className="mt-3.5 bg-white border border-gray-200 rounded-xl px-4 py-3.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[9px] font-semibold tracking-widest uppercase text-gray-400 mb-1">
                        Delivering to
                      </p>
                      <p className="text-[13px] font-bold text-gray-900">
                        {addresses[selAddr].full_name}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                        {[
                          addresses[selAddr].line1,
                          addresses[selAddr].city,
                          addresses[selAddr].pincode,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                    <button
                      onClick={() => setStep(1)}
                      className="text-[11px] font-semibold text-blue-500 bg-transparent border-none cursor-pointer hover:underline flex-shrink-0"
                    >
                      Change
                    </button>
                  </div>
                )}

                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => setStep(1)}
                    className="px-5 py-3.5 rounded-xl border border-gray-200 text-gray-600 text-[11px] font-medium cursor-pointer hover:border-gray-400 transition-colors"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-1 py-3.5 rounded-xl bg-gray-900 text-white text-[12px] font-semibold tracking-wider uppercase cursor-pointer hover:bg-gray-800 transition-colors"
                  >
                    Review Order
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 3 — REVIEW ── */}
            {step === 3 && (
              <div className="anim-up flex flex-col gap-3.5">
                <Panel
                  title="Delivery Address"
                  rightEl={
                    <button
                      onClick={() => setStep(1)}
                      className="text-[11px] font-semibold text-blue-500 bg-transparent border-none cursor-pointer hover:underline"
                    >
                      Edit
                    </button>
                  }
                >
                  {addresses[selAddr] &&
                    (() => {
                      const a = addresses[selAddr];
                      return (
                        <div>
                          <p className="text-[13px] font-bold text-gray-900 mb-0.5">
                            {a.full_name}{" "}
                            <span className="font-normal text-gray-500 text-[12px]">
                              · {a.phone}
                            </span>
                          </p>
                          <p className="text-[12px] text-gray-600 leading-relaxed">
                            {[a.line1, a.line2, a.city, a.state, a.pincode]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        </div>
                      );
                    })()}
                </Panel>

                <Panel
                  title="Payment"
                  rightEl={
                    <button
                      onClick={() => setStep(2)}
                      className="text-[11px] font-semibold text-blue-500 bg-transparent border-none cursor-pointer hover:underline"
                    >
                      Edit
                    </button>
                  }
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#072654] flex items-center justify-center text-white">
                      <Ic.Bolt />
                    </div>
                    <p className="text-[13px] font-semibold text-gray-900">
                      Razorpay
                    </p>
                  </div>
                </Panel>

                <Panel title={`Items (${items.length})`}>
                  <div className="flex flex-col gap-4">
                    {items.map((item, i) => (
                      <OrderItemRow key={item.id ?? i} item={item} />
                    ))}
                  </div>
                </Panel>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(2)}
                    className="px-5 py-3.5 rounded-xl border border-gray-200 text-gray-600 text-[11px] font-medium cursor-pointer hover:border-gray-400 transition-colors"
                  >
                    ← Back
                  </button>
                  <button
                    disabled={submitting}
                    onClick={handlePlaceOrder}
                    onMouseEnter={(e) => {
                      if (!submitting)
                        e.currentTarget.style.boxShadow =
                          "0 8px 20px rgba(0,0,0,.18)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = "none";
                    }}
                    className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gray-900 text-white
                      text-[12px] font-semibold tracking-wider uppercase cursor-pointer hover:bg-gray-800 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <span className="spin-me w-4 h-4 rounded-full border-2 border-white/30 border-t-white block" />{" "}
                        Placing Order…
                      </>
                    ) : (
                      <>
                        <Ic.Bag /> Place Order · ₹{grand.toLocaleString()}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ════ RIGHT — Desktop Summary ════ */}
          <div className="hidden lg:block sticky top-5">
            <DesktopSummary {...summaryProps} />
          </div>
        </div>
      </div>

      {/* ── Mobile bottom bar ── */}
      <div
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 pt-3 z-40 lg:hidden"
        style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom))" }}
      >
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] text-gray-500 font-medium">
            {items.length} item{items.length !== 1 ? "s" : ""} · Total
          </span>
          <span className="text-[15px] font-bold text-gray-900">
            ₹{grand.toLocaleString()}
          </span>
        </div>
        {step === 1 && (
          <button
            disabled={!canProceed}
            onClick={() => setStep(2)}
            className="w-full py-3 rounded-xl bg-gray-900 text-white text-[12px] font-semibold tracking-wider uppercase cursor-pointer disabled:opacity-40"
          >
            Continue to Payment
          </button>
        )}
        {step === 2 && (
          <div className="flex gap-2">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-3 rounded-xl border border-gray-200 text-gray-600 text-[11px] font-medium cursor-pointer"
            >
              ← Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="flex-1 py-3 rounded-xl bg-gray-900 text-white text-[11px] font-semibold uppercase cursor-pointer"
            >
              Review Order
            </button>
          </div>
        )}
        {step === 3 && (
          <div className="flex gap-2">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-3 rounded-xl border border-gray-200 text-gray-600 text-[11px] font-medium cursor-pointer"
            >
              ← Back
            </button>
            <button
              disabled={submitting}
              onClick={handlePlaceOrder}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-900 text-white text-[11px] font-semibold uppercase cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="spin-me w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white block" />{" "}
                  Placing…
                </>
              ) : (
                <>
                  <Ic.Bag /> Place Order
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
