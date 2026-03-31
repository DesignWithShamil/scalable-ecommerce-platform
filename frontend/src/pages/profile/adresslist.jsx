import React, { useState, useEffect, useCallback } from "react";
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../../services/api/order/adressApi";
import { useNavigate } from "react-router-dom";

// ─── Indian States ────────────────────────────────────────────────────────────
const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu & Kashmir",
  "Ladakh",
  "Puducherry",
  "Chandigarh",
  "Andaman & Nicobar",
  "Dadra & Nagar Haveli",
  "Lakshadweep",
];

const EMPTY_FORM = {
  name: "",
  phone: "",
  address_line: "",
  city: "",
  state: "",
  pincode: "",
  is_default: false,
};

// ─── Toast / Alert Modal ──────────────────────────────────────────────────────
function Toast({ toasts, removeToast }) {
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 w-[90vw] max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-3 p-4 rounded-xl shadow-2xl border text-sm font-medium
            transition-all duration-300 animate-slide-in
            ${
              t.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : t.type === "error"
                  ? "bg-red-50 border-red-200 text-red-800"
                  : "bg-blue-50 border-blue-200 text-blue-800"
            }`}
        >
          <span className="text-lg mt-0.5 shrink-0">
            {t.type === "success" ? "✅" : t.type === "error" ? "❌" : "ℹ️"}
          </span>
          <p className="flex-1 leading-relaxed">{t.message}</p>
          <button
            onClick={() => removeToast(t.id)}
            className="text-current opacity-50 hover:opacity-100 shrink-0"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────
function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmLabel = "Confirm",
  danger = false,
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
    
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-scale-in">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4
          ${danger ? "bg-red-100" : "bg-amber-100"}`}
        >
          <span className="text-2xl">{danger ? "🗑️" : "⚠️"}</span>
        </div>
        <h3 className="text-lg font-bold text-slate-800 text-center mb-2">
          {title}
        </h3>
        <p className="text-slate-500 text-sm text-center mb-6 leading-relaxed">
          {message}
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600
              font-semibold text-sm hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-sm text-white transition-colors
              ${
                danger
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-amber-500 hover:bg-amber-600"
              }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Address Form Modal ───────────────────────────────────────────────────────
function AddressFormModal({ isOpen, onClose, onSubmit, editData, saving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(editData ? { ...EMPTY_FORM, ...editData } : EMPTY_FORM);
      setErrors({});
    }
  }, [isOpen, editData]);

  const set = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    setErrors((p) => ({ ...p, [key]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!/^\d{10}$/.test(form.phone))
      e.phone = "Enter a valid 10-digit phone number";
    if (!form.address_line.trim()) e.address_line = "Address line is required";
    if (!form.city.trim()) e.city = "City is required";
    if (!form.state) e.state = "Please select a state";
    if (!/^\d{6}$/.test(form.pincode))
      e.pincode = "Enter a valid 6-digit pincode";
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    onSubmit(form);
  };

  if (!isOpen) return null;

  const Field = ({ label, id, children, error }) => (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide"
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
          <span>⚠</span>
          {error}
        </p>
      )}
    </div>
  );

  const inputCls = (err) =>
    `w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-800 bg-slate-50 outline-none
     transition-all focus:bg-white focus:ring-2 focus:ring-offset-0
     ${err ? "border-red-300 focus:ring-red-200" : "border-slate-200 focus:ring-indigo-200 focus:border-indigo-400"}`;

  return (
    <div className="fixed inset-0 z-[998] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              {editData ? "Edit Address" : "Add New Address"}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {editData
                ? "Update your delivery address"
                : "Save a new delivery address"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100
              text-slate-400 hover:text-slate-600 transition-colors text-lg"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto flex-1 px-6 py-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Full Name *" id="name" error={errors.name}>
              <input
                id="name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Rahul Sharma"
                className={inputCls(errors.name)}
              />
            </Field>
            <Field label="Phone Number *" id="phone" error={errors.phone}>
              <input
                id="phone"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="9876543210"
                maxLength={10}
                className={inputCls(errors.phone)}
              />
            </Field>
          </div>

          <Field
            label="Address Line *"
            id="address_line"
            error={errors.address_line}
          >
            <textarea
              id="address_line"
              value={form.address_line}
              onChange={(e) => set("address_line", e.target.value)}
              placeholder="House / Flat No., Building, Street, Area"
              rows={2}
              className={`${inputCls(errors.address_line)} resize-none`}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="City *" id="city" error={errors.city}>
              <input
                id="city"
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                placeholder="Kochi"
                className={inputCls(errors.city)}
              />
            </Field>
            <Field label="Pincode *" id="pincode" error={errors.pincode}>
              <input
                id="pincode"
                value={form.pincode}
                onChange={(e) => set("pincode", e.target.value)}
                placeholder="682001"
                maxLength={6}
                className={inputCls(errors.pincode)}
              />
            </Field>
          </div>

          <Field label="State *" id="state" error={errors.state}>
            <select
              id="state"
              value={form.state}
              onChange={(e) => set("state", e.target.value)}
              className={inputCls(errors.state)}
            >
              <option value="">— Select State —</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>

          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={form.is_default}
                onChange={(e) => set("is_default", e.target.checked)}
                className="sr-only peer"
              />
              <div
                className="w-10 h-5 bg-slate-200 rounded-full peer-checked:bg-indigo-500
                transition-colors duration-200"
              />
              <div
                className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow
                transition-transform duration-200 peer-checked:translate-x-5"
              />
            </div>
            <div>
              <span className="text-sm font-semibold text-slate-700">
                Set as default address
              </span>
              <p className="text-xs text-slate-400">
                Use this address for all future orders
              </p>
            </div>
          </label>
        </form>

        {/* Footer */}
        <div className="px-6 pb-6 pt-4 border-t border-slate-100 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600
              font-semibold text-sm hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700
              text-white font-semibold text-sm transition-colors disabled:opacity-60
              disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? (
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
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Saving…
              </>
            ) : editData ? (
              "Update Address"
            ) : (
              "Save Address"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Address Card ─────────────────────────────────────────────────────────────
function AddressCard({
  addr,
  selected,
  onToggle,
  onEdit,
  onDelete,
  onSetDefault,
  isSettingDefault,
  isDeleting,
}) {
  return (
    <div
      className={`relative rounded-2xl border-2 transition-all duration-200 bg-white
      ${selected ? "border-indigo-400 shadow-lg shadow-indigo-100" : "border-slate-200 hover:border-slate-300 hover:shadow-md"}
      ${addr.is_default ? "ring-2 ring-emerald-400 ring-offset-1" : ""}`}
    >
      {/* Default Badge */}
      {addr.is_default && (
        <div className="absolute -top-3 left-4">
          <span
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold
            bg-emerald-500 text-white shadow-sm"
          >
            ✓ Default
          </span>
        </div>
      )}

      <div className="p-4 sm:p-5">
        {/* Top row: checkbox + name */}
        <div className="flex items-start gap-3">
          <button
            onClick={() => onToggle(addr.id)}
            className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center
              shrink-0 transition-colors
              ${
                selected
                  ? "bg-indigo-600 border-indigo-600 text-white"
                  : "border-slate-300 hover:border-indigo-400"
              }`}
          >
            {selected && (
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-slate-800 text-sm">{addr.name}</h3>
              <span className="text-xs text-slate-400 font-medium">
                {addr.phone}
              </span>
            </div>
            <p className="text-slate-600 text-sm mt-1 leading-relaxed">
              {addr.address_line}
            </p>
            <p className="text-slate-500 text-sm">
              {addr.city}, {addr.state} — {addr.pincode}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 flex-wrap">
          {!addr.is_default && (
            <button
              onClick={() => onSetDefault(addr.id)}
              disabled={isSettingDefault}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors
                disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSettingDefault ? (
                <svg
                  className="w-3 h-3 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              ) : (
                "⭐"
              )}
              Set Default
            </button>
          )}
          <button
            onClick={() => onEdit(addr)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
              bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
          >
            ✏️ Edit
          </button>
          <button
            onClick={() => onDelete(addr.id)}
            disabled={isDeleting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
              bg-red-50 text-red-600 hover:bg-red-100 transition-colors
              disabled:opacity-60 disabled:cursor-not-allowed ml-auto"
          >
            {isDeleting ? (
              <svg
                className="w-3 h-3 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            ) : (
              "🗑️"
            )}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AddressList() {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);

  // Form modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [saving, setSaving] = useState(false);

  // Confirm modal state
  const [confirm, setConfirm] = useState({
    open: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  // Loading states
  const [deletingIds, setDeletingIds] = useState([]);
  const [settingDefaultId, setSettingDefaultId] = useState(null);

  // Toasts
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000);
  }, []);
  const removeToast = (id) => setToasts((p) => p.filter((t) => t.id !== id));

  // ── Fetch ────────────────────────────────────────────────────
  const fetchAddresses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAddresses();
      setAddresses(res.data || res || []);
    } catch {
      addToast("Failed to load addresses. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  // ── Form submit ──────────────────────────────────────────────
  const handleFormSubmit = async (formData) => {
    setSaving(true);
    try {
      if (editData?.id) {
        await updateAddress(editData.id, formData);
        addToast("Address updated successfully! 🎉", "success");
      } else {
        await addAddress(formData);
        addToast("New address added successfully! 🏠", "success");
      }
      await fetchAddresses();
      setFormOpen(false);
      setEditData(null);
    } catch {
      addToast(
        editData
          ? "Failed to update address. Please try again."
          : "Failed to add address. Please try again.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  // ── Delete single ────────────────────────────────────────────
  const handleDelete = (id) => {
    setConfirm({
      open: true,
      title: "Delete Address",
      message:
        "Are you sure you want to delete this address? This action cannot be undone.",
      danger: true,
      confirmLabel: "Delete",
      onConfirm: async () => {
        setConfirm((p) => ({ ...p, open: false }));
        setDeletingIds((p) => [...p, id]);
        try {
          await deleteAddress(id);
          setAddresses((p) => p.filter((a) => a.id !== id));
          setSelected((p) => p.filter((s) => s !== id));
          addToast("Address deleted successfully.", "success");
        } catch {
          addToast("Failed to delete address. Please try again.", "error");
        } finally {
          setDeletingIds((p) => p.filter((d) => d !== id));
        }
      },
    });
  };

  // ── Delete selected ──────────────────────────────────────────
  const handleDeleteSelected = () => {
    if (!selected.length) return;
    setConfirm({
      open: true,
      title: `Delete ${selected.length} Address${selected.length > 1 ? "es" : ""}`,
      message: `You're about to delete ${selected.length} address${selected.length > 1 ? "es" : ""}. This cannot be undone.`,
      danger: true,
      confirmLabel: `Delete ${selected.length}`,
      onConfirm: async () => {
        setConfirm((p) => ({ ...p, open: false }));
        setDeletingIds(selected);
        try {
          await Promise.all(selected.map((id) => deleteAddress(id)));
          setAddresses((p) => p.filter((a) => !selected.includes(a.id)));
          addToast(
            `${selected.length} address${selected.length > 1 ? "es" : ""} deleted.`,
            "success",
          );
          setSelected([]);
        } catch {
          addToast("Some addresses could not be deleted.", "error");
        } finally {
          setDeletingIds([]);
        }
      },
    });
  };

  // ── Set default ──────────────────────────────────────────────
  const handleSetDefault = async (id) => {
    setSettingDefaultId(id);
    try {
      await setDefaultAddress(id);
      setAddresses((p) => p.map((a) => ({ ...a, is_default: a.id === id })));
      addToast("Default address updated! ✅", "success");
    } catch {
      addToast("Failed to set default address.", "error");
    } finally {
      setSettingDefaultId(null);
    }
  };

  // ── Select ───────────────────────────────────────────────────
  const toggleSelect = (id) =>
    setSelected((p) =>
      p.includes(id) ? p.filter((s) => s !== id) : [...p, id],
    );

  const allSelected =
    addresses.length > 0 && selected.length === addresses.length;
  const someSelected = selected.length > 0 && !allSelected;

  const toggleSelectAll = () =>
    setSelected(allSelected ? [] : addresses.map((a) => a.id));

  // ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      <div className="py-3 px-4">
        <button
          onClick={() => navigate("/profile")}
          className="  lg:hidden flex items-center gap-2 rounded-full bg-white border border-stone-200 shadow-sm px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50 active:scale-95 transition-all duration-150"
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
      <style>{`
        @keyframes slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes scale-in {
          from { transform: scale(0.93); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-slide-in { animation: slide-in 0.28s ease-out; }
        .animate-scale-in { animation: scale-in 0.22s ease-out; }
      `}</style>

      {/* Toast notifications */}
      <Toast toasts={toasts} removeToast={removeToast} />

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={confirm.open}
        title={confirm.title}
        message={confirm.message}
        danger={confirm.danger}
        confirmLabel={confirm.confirmLabel}
        onConfirm={confirm.onConfirm}
        onCancel={() => setConfirm((p) => ({ ...p, open: false }))}
      />

      {/* Address Form Modal */}
      <AddressFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditData(null);
        }}
        onSubmit={handleFormSubmit}
        editData={editData}
        saving={saving}
      />

      {/* Page Content */}
      <div className="max-w-3xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
              My Addresses
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              {addresses.length} saved address
              {addresses.length !== 1 ? "es" : ""}
            </p>
          </div>
          <button
            onClick={() => {
              setEditData(null);
              setFormOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600
              hover:bg-indigo-700 active:scale-95 text-white font-semibold text-sm
              shadow-lg shadow-indigo-200 transition-all duration-150 shrink-0"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span className="hidden sm:inline">Add Address</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>

        {/* Bulk action toolbar */}
        {addresses.length > 0 && (
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-4 transition-all duration-200
            ${
              selected.length > 0
                ? "bg-indigo-50 border border-indigo-200"
                : "bg-white border border-slate-200"
            }`}
          >
            <button
              onClick={toggleSelectAll}
              className={`w-5 h-5 rounded-md border-2 flex items-center justify-center
                transition-colors shrink-0
                ${
                  allSelected
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : someSelected
                      ? "bg-indigo-200 border-indigo-400"
                      : "border-slate-300 hover:border-indigo-400"
                }`}
            >
              {allSelected && (
                <svg
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
              {someSelected && !allSelected && (
                <div className="w-2 h-0.5 bg-indigo-600 rounded" />
              )}
            </button>

            <span className="text-sm text-slate-500 font-medium flex-1">
              {selected.length > 0
                ? `${selected.length} of ${addresses.length} selected`
                : "Select all"}
            </span>

            {selected.length > 0 && (
              <button
                onClick={handleDeleteSelected}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold
                  bg-red-500 hover:bg-red-600 text-white transition-colors"
              >
                🗑️ Delete ({selected.length})
              </button>
            )}
          </div>
        )}

        {/* States */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-1">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border-2 border-slate-100 p-5 animate-pulse"
              >
                <div className="flex gap-3">
                  <div className="w-5 h-5 bg-slate-200 rounded-md mt-0.5" />
                  <div className="flex-1 space-y-2.5">
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-2/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : addresses.length === 0 ? (
          <div className="text-center py-20 px-4">
            <div className="w-20 h-20 rounded-full bg-indigo-50 flex items-center justify-center mx-auto mb-5">
              <span className="text-4xl">📦</span>
            </div>
            <h3 className="text-lg font-bold text-slate-700 mb-2">
              No addresses yet
            </h3>
            <p className="text-slate-400 text-sm mb-6">
              Add your first delivery address to get started
            </p>
            <button
              onClick={() => {
                setEditData(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600
                hover:bg-indigo-700 text-white font-semibold text-sm shadow-lg shadow-indigo-200
                transition-colors"
            >
              + Add Your First Address
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {addresses.map((addr) => (
              <AddressCard
                key={addr.id}
                addr={addr}
                selected={selected.includes(addr.id)}
                onToggle={toggleSelect}
                onEdit={(a) => {
                  setEditData(a);
                  setFormOpen(true);
                }}
                onDelete={handleDelete}
                onSetDefault={handleSetDefault}
                isSettingDefault={settingDefaultId === addr.id}
                isDeleting={deletingIds.includes(addr.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
