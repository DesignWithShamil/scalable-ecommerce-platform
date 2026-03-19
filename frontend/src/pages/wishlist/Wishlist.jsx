import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { getWishlist, deleteWishlist } from "../../services/api/wishlistApi";
import { getProducts } from "../../services/api/productAddApi";
import {
  setWishlist,
  removeFromWishlist,
} from "../../features/wishlist/wishlistSlice";

// ─── Icons ────────────────────────────────────────────────────────────────────

const HeartIcon = ({ filled, size = "w-4 h-4" }) => (
  <svg
    className={size}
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
const ShoppingBagIcon = () => (
  <svg
    className="w-12 h-12"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    viewBox="0 0 24 24"
  >
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);

// ─── Product Card ─────────────────────────────────────────────────────────────

function ProductCard({ product, wishlistItemId, onRemove, removing, layout = "grid" }) {
  const [hovered, setHovered] = useState(false);
  const [imgBLoaded, setImgBLoaded] = useState(false);
  const navigate = useNavigate(); // ✅ ADDED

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

  // ✅ Safe navigation — only navigate if variants exist
  const goToProduct = () => {
    if (product?.sku && product?.variants?.[0]?.sku) {
      navigate(`/products/${product.sku}/${product.variants[0].sku}`);
    }
  };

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

      {/* ✅ Heart button — removes from wishlist */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove(wishlistItemId);
        }}
        disabled={removing}
        className={`absolute z-10 w-8 h-8 rounded-full flex items-center justify-center bg-white shadow transition-all duration-200
          ${isLimitedStock ? "top-9 left-2" : "top-2 left-2"}
          ${removing
            ? "opacity-50 cursor-not-allowed text-red-300"
            : "opacity-100 text-red-500 hover:bg-red-50"
          }`}
      >
        <HeartIcon filled />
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
                ${hovered && imgBLoaded && !isOutOfStock
                  ? "opacity-100 scale-100"
                  : "opacity-0 scale-105"
                }`}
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
          {/* ✅ Cart button navigates to product page */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              goToProduct();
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
          <span className={`font-bold text-gray-900 ${large ? "text-base" : "text-sm"}`}>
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
        <p className="text-[11px] font-semibold text-red-500 mt-0.5">Out of stock</p>
      );
    if (isLimitedStock)
      return (
        <p className="text-[11px] font-semibold text-amber-600 mt-0.5">
          Only {totalStock} left
        </p>
      );
    return null;
  };

  // ── Grid layout ──
  if (layout === "grid") {
    return (
      <article
        className={`group cursor-pointer transition-all duration-300 ${
          removing ? "opacity-40 scale-95 pointer-events-none" : ""
        }`}
        onClick={goToProduct} // ✅ ADDED
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="relative w-full" style={{ paddingBottom: "133.33%" }}>
          <div className="absolute inset-0">
            <ImageBlock cls="w-full h-full rounded-none" showHoverOverlay />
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
              {variantCount} variants
            </p>
          )}
        </div>
      </article>
    );
  }

  // ── List layout ──
  return (
    <article
      className={`group cursor-pointer flex gap-4 bg-white rounded-2xl border border-gray-100 p-3 hover:shadow-md transition-all duration-300
        ${removing ? "opacity-40 scale-[0.99] pointer-events-none" : ""}`}
      onClick={goToProduct} // ✅ ADDED
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex-shrink-0 w-36 sm:w-44">
        <div className="relative w-full" style={{ paddingBottom: "100%" }}>
          <div className="absolute inset-0">
            <ImageBlock cls="w-full h-full rounded-xl" showHoverOverlay={false} />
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
            <p className="text-[10px] text-gray-400 mt-1">{variantCount} variants</p>
          )}
        </div>
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          {/* ✅ Remove from wishlist */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove(wishlistItemId);
            }}
            disabled={removing}
            className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-200
              bg-red-50 border-red-200 text-red-500 hover:bg-red-100
              ${removing ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <HeartIcon filled />
          </button>

          {/* ✅ Add to Cart — navigates to product page */}
          <button
            disabled={isOutOfStock}
            onClick={(e) => {
              e.stopPropagation();
              if (!isOutOfStock) goToProduct();
            }}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-colors
              ${isOutOfStock
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-gray-900 hover:bg-gray-700 text-white"
              }`}
          >
            <CartIcon /> {isOutOfStock ? "Out of Stock" : "Add to Cart"}
          </button>

          {/* ✅ Eye / view button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              goToProduct();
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

// ─── Skeleton loader ──────────────────────────────────────────────────────────

function SkeletonCard({ layout }) {
  if (layout === "list") {
    return (
      <div className="flex gap-4 bg-white rounded-2xl border border-gray-100 p-3">
        <div className="flex-shrink-0 w-36 sm:w-44 aspect-square bg-gray-100 rounded-xl animate-pulse" />
        <div className="flex-1 py-1 space-y-2">
          <div className="h-3 w-1/4 bg-gray-100 rounded animate-pulse" />
          <div className="h-4 w-3/4 bg-gray-100 rounded animate-pulse" />
          <div className="h-3 w-1/2 bg-gray-100 rounded animate-pulse" />
        </div>
      </div>
    );
  }
  return (
    <div className="group">
      <div
        className="relative w-full bg-gray-100 rounded-none animate-pulse"
        style={{ paddingBottom: "133.33%" }}
      />
      <div className="pt-2 space-y-1.5">
        <div className="h-2.5 w-1/3 bg-gray-100 rounded animate-pulse" />
        <div className="h-3.5 w-2/3 bg-gray-100 rounded animate-pulse" />
        <div className="h-3 w-1/2 bg-gray-100 rounded animate-pulse" />
      </div>
    </div>
  );
}

// ─── Main Wishlist Page ───────────────────────────────────────────────────────

export default function Wishlist() {
  // ✅ enrichedItems now includes productId for Redux sync
  const [enrichedItems, setEnrichedItems] = useState([]); // [{ wishlistId, productId, product }]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [layout, setLayout] = useState("grid");
  const [removingIds, setRemovingIds] = useState(new Set());

  const dispatch = useDispatch(); // ✅ ADDED

  const fetchWishlist = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getWishlist();
      const data = res.data ?? res;
      const list = data?.results ?? (Array.isArray(data) ? data : []);

      if (list.length === 0) {
        setEnrichedItems([]);
        dispatch(setWishlist([])); // ✅ sync Redux when empty
        return;
      }

      const firstProduct = list[0]?.product;
      const isAlreadyObject =
        typeof firstProduct === "object" && firstProduct !== null;

      let enriched = [];

      if (isAlreadyObject) {
        // API returns nested product objects
        enriched = list.map((item) => ({
          wishlistId: item.id,
          productId: item.product.id, // ✅ store productId
          product: item.product,
        }));
      } else {
        // API returns product IDs — fetch each product
        const productIds = list.map((item) => item.product ?? item.product_id);

        const productResults = await Promise.all(
          productIds.map(async (id) => {
            try {
              const r = await getProducts({ id });
              const d = r.data ?? r;
              const results = d?.results ?? (Array.isArray(d) ? d : []);
              return results[0] ?? null;
            } catch {
              return null;
            }
          }),
        );

        enriched = list
          .map((item, i) => ({
            wishlistId: item.id,
            productId: item.product ?? item.product_id, // ✅ store productId
            product: productResults[i],
          }))
          .filter((e) => e.product !== null);
      }

      setEnrichedItems(enriched);

      // ✅ Sync fetched wishlist into Redux so header count is always correct
      dispatch(
        setWishlist(
          enriched.map((e) => ({
            productId: e.productId,
            wishlistItemId: e.wishlistId,
          })),
        ),
      );
    } catch {
      setError("Failed to load wishlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  // ✅ Optimistic remove — updates local state AND Redux
  const handleRemove = async (wishlistItemId) => {
    const item = enrichedItems.find((e) => e.wishlistId === wishlistItemId);
    if (!item) return;

    setRemovingIds((prev) => new Set(prev).add(wishlistItemId));
    const snapshot = [...enrichedItems];

    // Optimistic UI updates
    setEnrichedItems((prev) =>
      prev.filter((e) => e.wishlistId !== wishlistItemId),
    );
    dispatch(removeFromWishlist(item.productId)); // ✅ updates header count immediately

    try {
      await deleteWishlist(wishlistItemId);
    } catch {
      // Revert both on error
      setEnrichedItems(snapshot);
      dispatch(
        setWishlist(
          snapshot.map((e) => ({
            productId: e.productId,
            wishlistItemId: e.wishlistId,
          })),
        ),
      );
    } finally {
      setRemovingIds((prev) => {
        const n = new Set(prev);
        n.delete(wishlistItemId);
        return n;
      });
    }
  };

  // ✅ Clear all — updates local state AND Redux
  const handleClearAll = async () => {
    const snapshot = [...enrichedItems];
    setEnrichedItems([]);
    dispatch(setWishlist([])); // ✅ zeroes header count immediately

    try {
      await Promise.all(snapshot.map((e) => deleteWishlist(e.wishlistId)));
    } catch {
      // Revert both on error
      setEnrichedItems(snapshot);
      dispatch(
        setWishlist(
          snapshot.map((e) => ({
            productId: e.productId,
            wishlistItemId: e.wishlistId,
          })),
        ),
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Sticky header ── */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <span className="text-red-400">
              <HeartIcon filled size="w-5 h-5" />
            </span>
            <h1 className="text-base font-bold text-gray-900 tracking-tight">
              Wishlist
            </h1>
            {!loading && (
              <span className="px-2 py-0.5 bg-red-50 text-red-500 text-[11px] font-bold rounded-full">
                {enrichedItems.length} item
                {enrichedItems.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* Layout toggle */}
          <div className="hidden sm:flex items-center gap-1 bg-gray-100 rounded-xl p-1 flex-shrink-0">
            <button
              onClick={() => setLayout("grid")}
              className={`p-1.5 rounded-lg transition-colors ${
                layout === "grid"
                  ? "bg-white shadow-sm text-indigo-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <GridIcon />
            </button>
            <button
              onClick={() => setLayout("list")}
              className={`p-1.5 rounded-lg transition-colors ${
                layout === "list"
                  ? "bg-white shadow-sm text-indigo-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <ListIcon />
            </button>
          </div>

          <button
            onClick={fetchWishlist}
            className="p-2.5 border border-gray-200 rounded-xl text-gray-400 hover:bg-gray-50 hover:text-indigo-500 transition-colors flex-shrink-0"
          >
            <RefreshIcon />
          </button>

          {enrichedItems.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-xs font-bold text-red-400 hover:text-red-600 px-3 py-2.5 border border-red-100 hover:border-red-300 rounded-xl transition-colors flex-shrink-0"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* ── Body ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {loading ? (
          <>
            <div className="h-4 w-28 bg-gray-100 rounded animate-pulse mb-5" />
            <div
              className={
                layout === "list"
                  ? "flex flex-col gap-4"
                  : "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8"
              }
            >
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} layout={layout} />
              ))}
            </div>
          </>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-32 gap-3">
            <p className="text-sm text-red-500 font-semibold">{error}</p>
            <button
              onClick={fetchWishlist}
              className="text-xs text-indigo-600 hover:underline font-bold"
            >
              Try again
            </button>
          </div>
        ) : enrichedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <span className="text-gray-200">
              <ShoppingBagIcon />
            </span>
            <div className="text-center">
              <p className="text-base font-bold text-gray-400">
                Your wishlist is empty
              </p>
              <p className="text-sm text-gray-300 mt-1">
                Save items you love and find them here
              </p>
            </div>
            <a
              href="/products"
              className="mt-2 px-5 py-2.5 bg-gray-900 hover:bg-gray-700 text-white text-xs font-bold rounded-xl transition-colors"
            >
              Browse Products
            </a>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-5">
              <span className="font-semibold text-gray-800">
                {enrichedItems.length}
              </span>{" "}
              saved item{enrichedItems.length !== 1 ? "s" : ""}
            </p>
            <div
              className={
                layout === "list"
                  ? "flex flex-col gap-4"
                  : "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8"
              }
            >
              {enrichedItems.map(({ wishlistId, product }) => (
                <ProductCard
                  key={wishlistId}
                  product={product}
                  wishlistItemId={wishlistId}
                  onRemove={handleRemove}
                  removing={removingIds.has(wishlistId)}
                  layout={layout}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}