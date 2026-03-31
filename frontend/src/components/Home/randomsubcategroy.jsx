import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

import { getProducts } from "../../services/api/productAddApi";
import { getSubCategories } from "./../../services/api/subcategoryApi";
import {
  getWishlist,
  createWishlist,
  deleteWishlist,
} from "../../services/api/wishlistApi";
import {
  setWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../../features/wishlist/wishlistSlice";

// ─── Icons ────────────────────────────────────────────────────────────────────

const HeartIcon = ({ filled }) => (
  <svg
    className="w-[18px] h-[18px]"
    fill={filled ? "#ef4444" : "none"}
    stroke={filled ? "#ef4444" : "white"}
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M5 12h14M12 5l7 7-7 7"
    />
  </svg>
);

const ShuffleIcon = () => (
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
      d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
    />
  </svg>
);

// ─── Product Card (same design as NewStockCard) ───────────────────────────────

function ProductCard({ product, wishlisted, onWishlistToggle }) {
  const [hovered, setHovered] = useState(false);
  const [imgBLoaded, setImgBLoaded] = useState(false);
  const navigate = useNavigate();

  const images = product.media?.filter((m) => m.media_type === "image") || [];
  const imgA = images[0]?.file || null;
  const imgB = images[1]?.file || null;

  const firstVariant = product.variants?.[0] || null;
  const price = firstVariant ? Number(firstVariant.price) : null;
  const mrp = firstVariant ? Number(firstVariant.mrp) : null;
  const hasDiscount = price && mrp && mrp > price;
  const discountPct = hasDiscount ? Math.round((1 - price / mrp) * 100) : null;
  const variantCount = product.variants?.length || 0;

  const totalStock = (product.variants || []).reduce(
    (s, v) => s + (Number(v.stock) || 0),
    0,
  );
  const isOutOfStock = totalStock === 0;

  const handleClick = () => {
    if (firstVariant) navigate(`/products/${product.sku}/${firstVariant.sku}`);
  };

  return (
    <article
      className="group cursor-pointer"
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image block */}
      <div
        className="relative w-full overflow-hidden bg-gray-100"
        style={{ paddingBottom: "125%" }}
      >
        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-20 bg-black/40 flex items-center justify-center pointer-events-none">
            <span className="bg-white text-gray-900 text-[11px] font-bold px-4 py-1.5 uppercase tracking-widest">
              Out of Stock
            </span>
          </div>
        )}

        {/* SAVE badge */}
        {discountPct && !isOutOfStock && (
          <div className="absolute top-0 right-0 z-10">
            <span
              className="block bg-red-500 text-white text-[11px] font-bold px-2.5 py-[5px] uppercase tracking-wide"
              style={{ borderBottomLeftRadius: "6px" }}
            >
              SAVE {discountPct}%
            </span>
          </div>
        )}

        {/* Wishlist button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onWishlistToggle(product.id);
          }}
          className={`absolute top-2 left-2 z-10 w-8 h-8 rounded-full flex items-center justify-center
            bg-black/30 backdrop-blur-sm transition-all duration-200
            ${wishlisted ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
        >
          <HeartIcon filled={wishlisted} />
        </button>

        {/* Images — crossfade on hover */}
        {imgA ? (
          <>
            <img
              src={imgA}
              alt={product.name}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out
                ${imgB && hovered && !isOutOfStock ? "opacity-0 scale-[1.04]" : "opacity-100 scale-100"}`}
            />
            {imgB && (
              <img
                src={imgB}
                alt={product.name}
                onLoad={() => setImgBLoaded(true)}
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out
                  ${hovered && imgBLoaded && !isOutOfStock ? "opacity-100 scale-100" : "opacity-0 scale-[1.04]"}`}
              />
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <span className="text-5xl opacity-20">📦</span>
          </div>
        )}

        {/* Quick-view bar */}
        {!isOutOfStock && (
          <div
            className={`absolute bottom-0 left-0 right-0 z-10 transition-all duration-300
              ${hovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-full"}`}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClick();
              }}
              className="w-full py-2.5 bg-gray-900 hover:bg-black text-white text-[11px] font-bold uppercase tracking-widest transition-colors"
            >
              Quick View
            </button>
          </div>
        )}
      </div>

      {/* Info block */}
      <div className="pt-2.5 pb-1">
        {product.subcategory_name && (
          <p className="text-[11px] text-gray-400 uppercase tracking-widest font-medium mb-0.5 truncate">
            {product.subcategory_name}
          </p>
        )}
        <h3 className="text-[13px] font-bold text-gray-900 uppercase tracking-wide leading-snug line-clamp-1 group-hover:text-gray-500 transition-colors">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2 mt-1 flex-wrap">
          {price ? (
            <>
              <span className="text-[13px] font-bold text-gray-900">
                Rs. {price.toLocaleString()}
              </span>
              {hasDiscount && (
                <span className="text-[12px] text-gray-400 line-through font-normal">
                  Rs. {mrp.toLocaleString()}
                </span>
              )}
            </>
          ) : (
            <span className="text-xs text-gray-400">No price</span>
          )}
        </div>
        {variantCount > 1 && (
          <p className="text-[11px] text-gray-400 mt-0.5">
            {variantCount} variants
          </p>
        )}
        {isOutOfStock && (
          <p className="text-[11px] text-red-400 font-semibold mt-0.5 uppercase tracking-wide">
            Out of stock
          </p>
        )}
      </div>
    </article>
  );
}

// ─── Skeleton Cards ───────────────────────────────────────────────────────────

function SkeletonCards() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div
            className="bg-gray-100 w-full"
            style={{ paddingBottom: "125%" }}
          />
          <div className="mt-2.5 space-y-1.5">
            <div className="h-2.5 bg-gray-100 rounded w-2/5" />
            <div className="h-3.5 bg-gray-200 rounded w-4/5" />
            <div className="h-3 bg-gray-100 rounded w-1/2" />
            <div className="h-2.5 bg-gray-100 rounded w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── RandomSubcategory Section ────────────────────────────────────────────────

export default function RandomSubcategory() {
  const [subcategories, setSubcategories] = useState([]);
  const [activeSubcat, setActiveSubcat] = useState(null); // { id, name }
  const [products, setProducts] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingProds, setLoadingProds] = useState(false);
  const [shuffling, setShuffling] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const isWishlisted = (id) => wishlistItems.some((i) => i.productId === id);
  const getWishlistItemId = (id) =>
    wishlistItems.find((i) => i.productId === id)?.wishlistItemId;

  // ── Pick a random subcategory from the list (avoid repeating current) ──
  const pickRandom = useCallback((list, currentId) => {
    if (!list.length) return null;
    const pool =
      list.length > 1 ? list.filter((s) => s.id !== currentId) : list;
    return pool[Math.floor(Math.random() * pool.length)];
  }, []);

  // ── Fetch all subcategories once ──
  useEffect(() => {
    getSubcategories()
      .then((res) => {
        const data = res.data ?? res;
        const list = data?.results ?? (Array.isArray(data) ? data : []);
        const active = list.filter((s) => s.is_active !== false);
        setSubcategories(active);
        if (active.length) {
          const picked = active[Math.floor(Math.random() * active.length)];
          setActiveSubcat(picked);
        }
      })
      .catch(console.error)
      .finally(() => setLoadingCats(false));
  }, []);

  // ── Fetch products when activeSubcat changes ──
  useEffect(() => {
    if (!activeSubcat) return;
    setLoadingProds(true);
    setProducts([]);
    getProducts({
      subcategory: activeSubcat.id,
      ordering: "-id",
      page_size: 10,
      page: 1,
    })
      .then((res) => {
        const data = res.data ?? res;
        const raw = data?.results ?? (Array.isArray(data) ? data : []);
        setProducts(raw.filter((p) => p.is_active !== false));
      })
      .catch(console.error)
      .finally(() => setLoadingProds(false));
  }, [activeSubcat]);

  // ── Sync wishlist ──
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

  // ── Wishlist toggle ──
  const toggleWishlist = async (productId) => {
    if (isWishlisted(productId)) {
      const wishlistItemId = getWishlistItemId(productId);
      dispatch(removeFromWishlist(productId));
      try {
        await deleteWishlist(wishlistItemId);
      } catch {
        dispatch(addToWishlist({ productId, wishlistItemId }));
      }
    } else {
      dispatch(addToWishlist({ productId, wishlistItemId: -1 }));
      try {
        const res = await createWishlist({ product: productId });
        const newItem = res.data ?? res;
        dispatch(removeFromWishlist(productId));
        dispatch(addToWishlist({ productId, wishlistItemId: newItem.id }));
      } catch {
        dispatch(removeFromWishlist(productId));
      }
    }
  };

  // ── Shuffle: pick a different random subcategory ──
  const handleShuffle = () => {
    if (shuffling || subcategories.length < 2) return;
    setShuffling(true);
    const next = pickRandom(subcategories, activeSubcat?.id);
    setActiveSubcat(next);
    setTimeout(() => setShuffling(false), 600);
  };

  // ── Pill click ──
  const handlePillClick = (subcat) => {
    if (subcat.id === activeSubcat?.id) return;
    setActiveSubcat(subcat);
  };

  // Don't render until subcategories are loaded
  if (loadingCats) return null;
  if (!subcategories.length) return null;

  // Hide section if this subcategory has no products (after loading)
  if (!loadingProds && products.length === 0) return null;

  return (
    <section className="py-10 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* ── Header ── */}
        <div className="flex items-start sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-[3px] h-6 bg-gray-900 flex-shrink-0" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-0.5">
                Explore by Category
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight tracking-tight flex items-center gap-2">
                {activeSubcat?.name ?? "Loading..."}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Shuffle button */}
            <button
              onClick={handleShuffle}
              disabled={shuffling || subcategories.length < 2}
              title="Show a different category"
              className={`w-9 h-9 border border-gray-300 bg-white text-gray-600 hover:bg-gray-900 hover:border-gray-900 hover:text-white
                flex items-center justify-center transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed
                ${shuffling ? "animate-spin" : ""}`}
            >
              <ShuffleIcon />
            </button>
            {/* Prev */}
            <button
              className="rsc-prev w-9 h-9 border border-gray-300 bg-white hover:bg-gray-900 hover:border-gray-900 hover:text-white text-gray-600 flex items-center justify-center transition-all duration-200"
              aria-label="Previous"
            >
              <ChevronLeftIcon />
            </button>
            {/* Next */}
            <button
              className="rsc-next w-9 h-9 border border-gray-300 bg-white hover:bg-gray-900 hover:border-gray-900 hover:text-white text-gray-600 flex items-center justify-center transition-all duration-200"
              aria-label="Next"
            >
              <ChevronRightIcon />
            </button>
            {/* View All */}
            {activeSubcat && (
              <button
                onClick={() =>
                  navigate(`/Products?subcategory=${activeSubcat.id}`)
                }
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 bg-gray-900 hover:bg-black text-white text-xs font-bold uppercase tracking-widest transition-colors ml-1"
              >
                View All
                <ArrowRightIcon />
              </button>
            )}
          </div>
        </div>

        {/* ── Category pills (top 8) ── */}
        {subcategories.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {subcategories.slice(0, 8).map((s) => (
              <button
                key={s.id}
                onClick={() => handlePillClick(s)}
                className={`text-[11px] font-bold uppercase tracking-widest px-3 py-1.5 border transition-all duration-200
                  ${
                    activeSubcat?.id === s.id
                      ? "bg-gray-900 border-gray-900 text-white"
                      : "bg-white border-gray-200 text-gray-500 hover:border-gray-500 hover:text-gray-900"
                  }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        {/* ── Products ── */}
        {loadingProds ? (
          <SkeletonCards />
        ) : (
          <Swiper
            key={activeSubcat?.id} // re-mount swiper on category change
            modules={[Navigation, Autoplay]}
            navigation={{ prevEl: ".rsc-prev", nextEl: ".rsc-next" }}
            autoplay={{
              delay: 3800,
              disableOnInteraction: true,
              pauseOnMouseEnter: true,
            }}
            loop={products.length > 4}
            grabCursor={true}
            spaceBetween={16}
            slidesPerView={1.4}
            slidesPerGroup={1}
            breakpoints={{
              480: { slidesPerView: 2, spaceBetween: 16, slidesPerGroup: 1 },
              640: { slidesPerView: 3, spaceBetween: 18, slidesPerGroup: 1 },
              900: { slidesPerView: 4, spaceBetween: 20, slidesPerGroup: 1 },
              1280: { slidesPerView: 4, spaceBetween: 24, slidesPerGroup: 1 },
            }}
            className="!overflow-visible"
          >
            {products.map((product) => (
              <SwiperSlide key={product.id}>
                <ProductCard
                  product={product}
                  wishlisted={isWishlisted(product.id)}
                  onWishlistToggle={toggleWishlist}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        )}

        {/* ── Mobile View All ── */}
        {activeSubcat && !loadingProds && products.length > 0 && (
          <div className="mt-6 flex sm:hidden justify-center">
            <button
              onClick={() =>
                navigate(`/Products?subcategory=${activeSubcat.id}`)
              }
              className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 hover:bg-black text-white text-sm font-bold uppercase tracking-widest transition-colors"
            >
              View All in {activeSubcat.name}
              <ArrowRightIcon />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
