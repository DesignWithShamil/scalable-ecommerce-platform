import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getTypes } from "../../../services/api/typeApi";
import { getCategories } from "../../../services/api/categoryApi";
import { getSubCategories } from "../../../services/api/subcategoryApi";
import {
  getProducts,
  deleteProduct,
  updateProduct,
} from "../../../services/api/productAddApi";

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
const EditIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const TrashIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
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
const ChevronIcon = ({ dir = "down" }) => (
  <svg
    className={`w-4 h-4 transition-transform ${dir === "up" ? "rotate-180" : ""}`}
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const FilterIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);
const PlusIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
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
const CloseIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const SpecIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
    <rect x="9" y="3" width="6" height="4" rx="1" />
    <line x1="9" y1="12" x2="15" y2="12" />
    <line x1="9" y1="16" x2="13" y2="16" />
  </svg>
);

// ─── Delete Modal ─────────────────────────────────────────────────────────────

function DeleteModal({ product, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4 text-red-500">
          <TrashIcon />
        </div>
        <h3 className="text-lg font-bold text-gray-800 text-center mb-1">
          Delete Product?
        </h3>
        <p className="text-sm text-gray-500 text-center mb-6">
          <span className="font-semibold text-gray-700">"{product?.name}"</span>{" "}
          and all its variants will be permanently deleted.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 rounded-xl text-sm font-bold text-white transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Product Detail Drawer ────────────────────────────────────────────────────

function ProductDrawer({ product, onClose, onEdit }) {
  if (!product) return null;

  const specs = product.specifications || [];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-full max-w-md bg-white shadow-2xl overflow-y-auto flex flex-col">
        {/* Drawer header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-4 sm:px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-lg font-bold text-gray-800">Product Detail</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(product);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-xs font-bold transition-colors"
            >
              <EditIcon /> Edit
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-6 flex-1">
          {/* Media grid */}
          {product.media && product.media.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {product.media.map((m, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200"
                >
                  {m.media_type === "video" ? (
                    <video
                      src={m.file}
                      controls
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={m.file}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Core info */}
          <div className="space-y-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Name
              </p>
              <p className="text-base font-semibold text-gray-800 mt-0.5">
                {product.name}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  SubCategory
                </p>
                <p className="text-sm text-gray-700 mt-0.5">
                  {product.subcategory_name || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Status
                </p>
                <span
                  className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-xs font-bold ${product.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
                >
                  {product.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
            {product.description && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Description
                </p>
                <p className="text-sm text-gray-600 mt-0.5">
                  {product.description}
                </p>
              </div>
            )}
          </div>

          {/* ── Specifications ──────────────────────────────────────────── */}
          {specs.length > 0 && (
            <div>
              {/* Section header */}
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-indigo-50 text-indigo-500">
                  <SpecIcon />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                  Specifications
                </p>
                <span className="ml-auto px-2 py-0.5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-full">
                  {specs.length}
                </span>
              </div>

              {/* Spec table */}
              <div className="rounded-xl border border-gray-200 overflow-hidden">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-3 py-2 text-left font-bold text-gray-500 w-2/5">
                        Key
                      </th>
                      <th className="px-3 py-2 text-left font-bold text-gray-500">
                        Value
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {specs.map((spec, i) => (
                      <tr
                        key={spec.id ?? i}
                        className={`border-b border-gray-100 last:border-0 ${i % 2 === 0 ? "bg-white" : "bg-gray-50/60"}`}
                      >
                        <td className="px-3 py-2.5 font-semibold text-gray-600 align-top whitespace-nowrap">
                          {spec.key}
                        </td>
                        <td className="px-3 py-2.5 text-gray-700 break-words">
                          {spec.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Badge cloud — quick-scan view */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {specs.map((spec, i) => (
                  <span
                    key={spec.id ?? i}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-xs"
                  >
                    <span className="font-bold text-indigo-700">
                      {spec.key}:
                    </span>
                    <span className="text-indigo-500">{spec.value}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                Variants ({product.variants.length})
              </p>
              <div className="rounded-xl border border-gray-200 overflow-x-auto">
                <table className="min-w-full text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-3 py-2 text-left font-bold text-gray-500">
                        SKU
                      </th>
                      <th className="px-3 py-2 text-left font-bold text-gray-500">
                        Price
                      </th>
                      <th className="px-3 py-2 text-left font-bold text-gray-500">
                        MRP
                      </th>
                      <th className="px-3 py-2 text-left font-bold text-gray-500">
                        Stock
                      </th>
                      <th className="px-3 py-2 text-left font-bold text-gray-500">
                        Attributes
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.variants.map((v, i) => (
                      <tr
                        key={v.id ?? i}
                        className="border-b border-gray-100 last:border-0"
                      >
                        <td className="px-3 py-2 font-mono text-gray-600">
                          {v.sku || "—"}
                        </td>
                        <td className="px-3 py-2 text-gray-700">₹{v.price}</td>
                        <td className="px-3 py-2 text-gray-400 line-through">
                          {v.mrp ? `₹${v.mrp}` : "—"}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`font-semibold ${v.stock === 0 ? "text-red-500" : "text-gray-700"}`}
                          >
                            {v.stock}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          {(v.attributes_details || []).length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {v.attributes_details.map((a) => (
                                <span
                                  key={a.id}
                                  className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium"
                                >
                                  {a.name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Mobile Product Card ──────────────────────────────────────────────────────

function ProductCard({
  product,
  onView,
  onEdit,
  onDelete,
  onToggle,
  togglingId,
}) {
  const thumbnail = product.media?.find((m) => m.media_type === "image");
  const variantCount = product.variants?.length ?? 0;
  const mediaCount = product.media?.length ?? 0;
  const specCount = product.specifications?.length ?? 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 space-y-3">
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0">
          {thumbnail ? (
            <img
              src={thumbnail.file}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl">
              📦
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-gray-800 leading-tight truncate">
              {product.name}
            </p>
            <span
              className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-bold ${product.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
            >
              {product.is_active ? "Active" : "Inactive"}
            </span>
          </div>
          {product.subcategory_name && (
            <span className="inline-block mt-1 px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-semibold rounded-lg">
              {product.subcategory_name}
            </span>
          )}
          {product.description && (
            <p className="text-xs text-gray-400 mt-1 line-clamp-1">
              {product.description}
            </p>
          )}
        </div>
      </div>

      {/* Stats badges — now includes specs */}
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`text-xs font-bold px-2 py-1 rounded-full ${variantCount > 0 ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"}`}
        >
          {variantCount} variant{variantCount !== 1 ? "s" : ""}
        </span>
        <span
          className={`text-xs font-bold px-2 py-1 rounded-full ${mediaCount > 0 ? "bg-purple-100 text-purple-600" : "bg-gray-100 text-gray-400"}`}
        >
          {mediaCount} file{mediaCount !== 1 ? "s" : ""}
        </span>
        {/* ── Specifications badge ── */}
        <span
          className={`text-xs font-bold px-2 py-1 rounded-full ${specCount > 0 ? "bg-indigo-100 text-indigo-600" : "bg-gray-100 text-gray-400"}`}
        >
          {specCount} spec{specCount !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Inline spec preview — first 2 specs shown as pills */}
      {specCount > 0 && (
        <div className="flex flex-wrap gap-1.5 px-0.5">
          {(product.specifications || []).slice(0, 2).map((spec, i) => (
            <span
              key={spec.id ?? i}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-100 text-xs"
            >
              <span className="font-bold text-indigo-700">{spec.key}:</span>
              <span className="text-indigo-500 truncate max-w-[80px]">
                {spec.value}
              </span>
            </span>
          ))}
          {specCount > 2 && (
            <button
              onClick={() => onView(product)}
              className="text-xs text-indigo-400 font-semibold hover:text-indigo-600 transition-colors"
            >
              +{specCount - 2} more
            </button>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggle(product)}
            disabled={togglingId === product.id}
            className={`relative w-10 h-5 rounded-full transition-colors ${product.is_active ? "bg-green-500" : "bg-gray-300"} ${togglingId === product.id ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${product.is_active ? "translate-x-5" : "translate-x-0"}`}
            />
          </button>
          <span className="text-xs text-gray-400">
            {product.is_active ? "Active" : "Inactive"}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onView(product)}
            className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          >
            <EyeIcon />
          </button>
          <button
            onClick={() => onEdit(product)}
            className="p-2 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
          >
            <EditIcon />
          </button>
          <button
            onClick={() => onDelete(product)}
            className="p-2 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <TrashIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Pagination Bar ───────────────────────────────────────────────────────────

function PaginationBar({
  page,
  totalPages,
  setPage,
  totalItems,
  pageSize,
  compact = false,
}) {
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
    .reduce((acc, n, i, arr) => {
      if (i > 0 && n - arr[i - 1] > 1) acc.push("...");
      acc.push(n);
      return acc;
    }, []);

  return (
    <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-t border-gray-100 bg-gray-50">
      <p className="text-xs text-gray-400">
        {compact
          ? `Page ${page} of ${totalPages}`
          : `Showing ${start}–${end} of ${totalItems}`}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-lg border border-gray-200 text-gray-500 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          ← Prev
        </button>
        {!compact &&
          pageNumbers.map((n, i) =>
            n === "..." ? (
              <span key={`d${i}`} className="px-1 text-gray-300 text-xs">
                …
              </span>
            ) : (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-8 h-8 text-xs font-bold rounded-lg transition-colors ${page === n ? "bg-green-500 text-white shadow" : "border border-gray-200 text-gray-500 hover:bg-white"}`}
              >
                {n}
              </button>
            ),
          )}
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-lg border border-gray-200 text-gray-500 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Next →
        </button>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ProductList({ onAddNew }) {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [types, setTypes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);

  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterSubCategory, setFilterSubCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const [sortField, setSortField] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewProduct, setViewProduct] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const searchTimer = useRef(null);

  const handleEdit = useCallback(
    (product) => {
      navigate(`/admin/productsedit/${product.id}`);
    },
    [navigate],
  );

  const buildParams = useCallback(() => {
    const p = {};
    if (filterType) p.type = filterType;
    if (filterCategory) p.category = filterCategory;
    if (filterSubCategory) p.subcategory = filterSubCategory;
    if (filterStatus === "active") p.is_active = "true";
    if (filterStatus === "inactive") p.is_active = "false";
    if (search.trim()) p.search = search.trim();
    return p;
  }, [filterType, filterCategory, filterSubCategory, filterStatus, search]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getProducts(buildParams());
      const list = res.data?.results ?? res.data ?? res;
      setProducts(Array.isArray(list) ? list : []);
    } catch {
      setError("Failed to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  useEffect(() => {
    setPage(1);
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterType, filterCategory, filterSubCategory, filterStatus]);

  useEffect(() => {
    setPage(1);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(fetchProducts, 400);
    return () => clearTimeout(searchTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    getTypes()
      .then((r) => setTypes(r.data || r))
      .catch(console.error);
  }, []);

  useEffect(() => {
    setCategories([]);
    setFilterCategory("");
    setFilterSubCategory("");
    if (!filterType) return;
    getCategories(filterType)
      .then((r) => setCategories(r.data || r))
      .catch(console.error);
  }, [filterType]);

  useEffect(() => {
    setSubCategories([]);
    setFilterSubCategory("");
    if (!filterType) return;
    getSubCategories(filterType, filterCategory)
      .then((r) => setSubCategories(r.data || r))
      .catch(console.error);
  }, [filterType, filterCategory]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProduct(deleteTarget.id);
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    } catch {
      alert("Failed to delete product. Please try again.");
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleToggleActive = async (product) => {
    setTogglingId(product.id);
    const newStatus = !product.is_active;
    try {
      await updateProduct(product.id, { is_active: newStatus });
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, is_active: newStatus } : p,
        ),
      );
      setViewProduct((v) =>
        v?.id === product.id ? { ...v, is_active: newStatus } : v,
      );
    } catch {
      alert("Failed to update product status. Please try again.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    setPage(1);
  };

  const sorted = [...products].sort((a, b) => {
    let av = a[sortField] ?? "";
    let bv = b[sortField] ?? "";
    if (typeof av === "string") av = av.toLowerCase();
    if (typeof bv === "string") bv = bv.toLowerCase();
    if (av < bv) return sortDir === "asc" ? -1 : 1;
    if (av > bv) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const activeCount = products.filter((p) => p.is_active).length;
  const hasActiveFilters =
    filterType || filterCategory || filterSubCategory || filterStatus;

  const clearAll = () => {
    setFilterType("");
    setFilterCategory("");
    setFilterSubCategory("");
    setFilterStatus("");
    setSearch("");
    setPage(1);
  };

  const SortTh = ({ field, children }) => (
    <th
      onClick={() => handleSort(field)}
      className="px-4 py-3 text-left text-xs font-bold uppercase tracking-widest text-gray-500 cursor-pointer select-none hover:text-gray-800 transition-colors whitespace-nowrap"
    >
      <div className="flex items-center gap-1">
        {children}
        {sortField === field && (
          <ChevronIcon dir={sortDir === "asc" ? "down" : "up"} />
        )}
      </div>
    </th>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8 px-3 sm:px-4">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
              Products
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 mt-0.5">
              {products.length} total · {activeCount} active ·{" "}
              {products.length - activeCount} inactive
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchProducts}
              className="p-2 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
              title="Refresh"
            >
              <RefreshIcon />
            </button>
            {onAddNew && (
              <button
                onClick={onAddNew}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-xs sm:text-sm font-bold rounded-xl shadow transition-colors"
              >
                <PlusIcon /> Add Product
              </button>
            )}
          </div>
        </div>

        {/* Search + Filter Bar */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-3 sm:p-4 space-y-3 sm:space-y-4">
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <div className="relative flex-1 min-w-40">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300">
                <SearchIcon />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products…"
                className="w-full pl-9 pr-3 py-2 sm:py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2 sm:px-3 py-2 sm:py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-400"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              onClick={() => setShowFilters((s) => !s)}
              className={`flex items-center gap-1.5 px-3 py-2 sm:py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                showFilters || hasActiveFilters
                  ? "bg-green-50 border-green-300 text-green-700"
                  : "bg-white border-gray-200 text-gray-500 hover:border-green-300"
              }`}
            >
              <FilterIcon />
              <span className="hidden sm:inline">Filters</span>
              {hasActiveFilters && (
                <span className="bg-green-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {
                    [filterType, filterCategory, filterSubCategory].filter(
                      Boolean,
                    ).length
                  }
                </span>
              )}
            </button>

            {(hasActiveFilters || search) && (
              <button
                onClick={clearAll}
                className="px-3 py-2 text-xs font-bold text-red-400 hover:text-red-600 border border-red-100 hover:border-red-300 rounded-xl transition-colors"
              >
                Clear All
              </button>
            )}
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 pt-2 border-t border-gray-100">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
                  Type
                </label>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-400"
                >
                  <option value="">All Types</option>
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
                  Category
                </label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  disabled={!filterType}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-400 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {filterType ? "All Categories" : "Select a Type first"}
                  </option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">
                  SubCategory
                </label>
                <select
                  value={filterSubCategory}
                  onChange={(e) => setFilterSubCategory(e.target.value)}
                  disabled={!filterType}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-400 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {filterType ? "All SubCategories" : "Select a Type first"}
                  </option>
                  {subCategories.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center justify-center py-24 gap-3">
            <div className="w-8 h-8 border-4 border-green-200 border-t-green-500 rounded-full animate-spin" />
            <p className="text-sm text-gray-400 font-medium">
              Loading products…
            </p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center justify-center py-24 gap-3">
            <p className="text-sm text-red-500 font-semibold">{error}</p>
            <button
              onClick={fetchProducts}
              className="text-xs text-green-600 hover:underline font-bold"
            >
              Try again
            </button>
          </div>
        ) : paginated.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center justify-center py-24 gap-2">
            <span className="text-5xl">📦</span>
            <p className="text-sm font-semibold text-gray-400">
              No products found
            </p>
            {(search || hasActiveFilters) && (
              <button
                onClick={clearAll}
                className="mt-1 text-xs text-green-600 hover:underline font-bold"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-widest text-gray-500 w-10">
                        #
                      </th>
                      <SortTh field="name">Product</SortTh>
                      <SortTh field="subcategory_name">SubCategory</SortTh>
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-widest text-gray-500">
                        Variants
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-widest text-gray-500">
                        Specs
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-widest text-gray-500">
                        Media
                      </th>
                      <SortTh field="is_active">Status</SortTh>
                      <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-widest text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((product, idx) => {
                      const variantCount = product.variants?.length ?? 0;
                      const mediaCount = product.media?.length ?? 0;
                      const specCount = product.specifications?.length ?? 0;
                      const thumbnail = product.media?.find(
                        (m) => m.media_type === "image",
                      );
                      const rowNum = (page - 1) * PAGE_SIZE + idx + 1;

                      return (
                        <tr
                          key={product.id}
                          className="border-b border-gray-50 hover:bg-green-50/30 transition-colors"
                        >
                          <td className="px-4 py-3 text-xs text-gray-300 font-mono">
                            {rowNum}
                          </td>

                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0">
                                {thumbnail ? (
                                  <img
                                    src={thumbnail.file}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-lg">
                                    📦
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-800 leading-tight truncate max-w-xs">
                                  {product.name}
                                </p>
                                {product.description && (
                                  <p className="text-xs text-gray-400 mt-0.5 line-clamp-1 max-w-xs">
                                    {product.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3">
                            <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-lg whitespace-nowrap">
                              {product.subcategory_name || "—"}
                            </span>
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className={`text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap ${variantCount > 0 ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"}`}
                            >
                              {variantCount} variant
                              {variantCount !== 1 ? "s" : ""}
                            </span>
                          </td>

                          {/* ── Specs column ── */}
                          <td className="px-4 py-3">
                            {specCount > 0 ? (
                              <div className="flex flex-col gap-1">
                                <span className="text-xs font-bold px-2 py-1 rounded-full bg-indigo-100 text-indigo-600 whitespace-nowrap w-fit">
                                  {specCount} spec{specCount !== 1 ? "s" : ""}
                                </span>
                                {/* Show first spec as a hint */}
                                {product.specifications?.[0] && (
                                  <span className="text-xs text-gray-400 truncate max-w-[120px]">
                                    {product.specifications[0].key}:{" "}
                                    {product.specifications[0].value}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs text-gray-300">—</span>
                            )}
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className={`text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap ${mediaCount > 0 ? "bg-purple-100 text-purple-600" : "bg-gray-100 text-gray-400"}`}
                            >
                              {mediaCount} file{mediaCount !== 1 ? "s" : ""}
                            </span>
                          </td>

                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleToggleActive(product)}
                              disabled={togglingId === product.id}
                              title={
                                product.is_active
                                  ? "Click to deactivate"
                                  : "Click to activate"
                              }
                              className={`relative w-10 h-5 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-green-400 ${product.is_active ? "bg-green-500" : "bg-gray-300"} ${togglingId === product.id ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                            >
                              <span
                                className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${product.is_active ? "translate-x-5" : "translate-x-0"}`}
                              />
                            </button>
                          </td>

                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => setViewProduct(product)}
                                title="View details"
                                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                              >
                                <EyeIcon />
                              </button>
                              <button
                                onClick={() => handleEdit(product)}
                                title="Edit product"
                                className="p-1.5 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                              >
                                <EditIcon />
                              </button>
                              <button
                                onClick={() => setDeleteTarget(product)}
                                title="Delete product"
                                className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {sorted.length > PAGE_SIZE && (
                <PaginationBar
                  page={page}
                  totalPages={totalPages}
                  setPage={setPage}
                  totalItems={sorted.length}
                  pageSize={PAGE_SIZE}
                />
              )}

              <div className="px-6 py-2 border-t border-gray-100 bg-white">
                <p className="text-xs text-gray-300">
                  {sorted.length} result{sorted.length !== 1 ? "s" : ""}
                  {sorted.length !== products.length &&
                    ` (filtered from ${products.length})`}
                </p>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {paginated.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onView={setViewProduct}
                  onEdit={handleEdit}
                  onDelete={setDeleteTarget}
                  onToggle={handleToggleActive}
                  togglingId={togglingId}
                />
              ))}

              {sorted.length > PAGE_SIZE && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                  <PaginationBar
                    page={page}
                    totalPages={totalPages}
                    setPage={setPage}
                    totalItems={sorted.length}
                    pageSize={PAGE_SIZE}
                    compact
                  />
                </div>
              )}

              <p className="text-xs text-gray-300 text-center pb-2">
                {sorted.length} result{sorted.length !== 1 ? "s" : ""}
              </p>
            </div>
          </>
        )}
      </div>

      {deleteTarget && (
        <DeleteModal
          product={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {viewProduct && (
        <ProductDrawer
          product={viewProduct}
          onClose={() => setViewProduct(null)}
          onEdit={handleEdit}
        />
      )}
    </div>
  );
}
