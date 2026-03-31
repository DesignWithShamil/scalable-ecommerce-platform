import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

import { getProducts } from "../../services/api/productAddApi";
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

// ─── Product Card ─────────────────────────────────────────────────────────────

function NewStockCard({ product, wishlisted, onWishlistToggle }) {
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
      {/* ── Image block ── */}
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

        {/* SAVE badge — top-right corner, sharp left-bottom radius like screenshot */}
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

        {/* Wishlist — top-left, visible on hover / when active */}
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
                  ${
                    hovered && imgBLoaded && !isOutOfStock
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-[1.04]"
                  }`}
              />
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <span className="text-5xl opacity-20">📦</span>
          </div>
        )}

        {/* Quick-view bar — slides up from bottom on hover */}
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

      {/* ── Info block — mirrors screenshot layout ── */}
      <div className="pt-2.5 pb-1">
        {/* Subcategory label */}
        {product.subcategory_name && (
          <p className="text-[11px] text-gray-400 uppercase tracking-widest font-medium mb-0.5 truncate">
            {product.subcategory_name}
          </p>
        )}

        {/* Product name */}
        <h3 className="text-[13px] font-bold text-gray-900 uppercase tracking-wide leading-snug line-clamp-1 group-hover:text-gray-500 transition-colors">
          {product.name}
        </h3>

        {/* Price row: bold current + strikethrough MRP */}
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

        {/* Variant count */}
        {variantCount > 1 && (
          <p className="text-[11px] text-gray-400 mt-0.5">
            {variantCount} variants
          </p>
        )}

        {/* Out-of-stock note in info area */}
        {isOutOfStock && (
          <p className="text-[11px] text-red-400 font-semibold mt-0.5 uppercase tracking-wide">
            Out of stock
          </p>
        )}
      </div>
    </article>
  );
}

// ─── NewStock Section ─────────────────────────────────────────────────────────

export default function NewStock() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const isWishlisted = (productId) =>
    wishlistItems.some((i) => i.productId === productId);

  const getWishlistItemId = (productId) =>
    wishlistItems.find((i) => i.productId === productId)?.wishlistItemId;

  useEffect(() => {
    setLoading(true);
    getProducts({ ordering: "-id", page_size: 10, page: 1 })
      .then((res) => {
        const data = res.data ?? res;
        const raw = data?.results ?? (Array.isArray(data) ? data : []);
        setProducts(raw.filter((p) => p.is_active !== false));
      })
      .catch(() => setError("Failed to load new arrivals."))
      .finally(() => setLoading(false));
  }, []);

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

  // ── Skeleton ──
  if (loading) {
    return (
      <section className="py-10 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="h-7 w-40 bg-gray-100 rounded animate-pulse" />
          <div className="h-9 w-24 bg-gray-100 rounded animate-pulse" />
        </div>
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
      </section>
    );
  }

  if (error || products.length === 0) return null;

  return (
    <section className="py-10 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-[3px] h-6 bg-gray-900" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-0.5">
                Just Dropped
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight tracking-tight">
                New Arrivals
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="new-stock-prev w-9 h-9 border border-gray-300 bg-white hover:bg-gray-900 hover:border-gray-900 hover:text-white text-gray-600 flex items-center justify-center transition-all duration-200"
              aria-label="Previous"
            >
              <ChevronLeftIcon />
            </button>
            <button
              className="new-stock-next w-9 h-9 border border-gray-300 bg-white hover:bg-gray-900 hover:border-gray-900 hover:text-white text-gray-600 flex items-center justify-center transition-all duration-200"
              aria-label="Next"
            >
              <ChevronRightIcon />
            </button>
            <button
              onClick={() => navigate("/Products?ordering=-id")}
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 bg-gray-900 hover:bg-black text-white text-xs font-bold uppercase tracking-widest transition-colors ml-1"
            >
              View All
              <ArrowRightIcon />
            </button>
          </div>
        </div>

        {/* ── Swiper — exactly 4 cards on desktop, swipe 1 at a time ── */}
        <Swiper
          modules={[Navigation, Autoplay]}
          navigation={{
            prevEl: ".new-stock-prev",
            nextEl: ".new-stock-next",
          }}
          autoplay={{
            delay: 3500,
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
              <NewStockCard
                product={product}
                wishlisted={isWishlisted(product.id)}
                onWishlistToggle={toggleWishlist}
              />
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Mobile View All */}
        <div className="mt-6 flex sm:hidden justify-center">
          <button
            onClick={() => navigate("/Products?ordering=-id")}
            className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 hover:bg-black text-white text-sm font-bold uppercase tracking-widest transition-colors"
          >
            View All New Arrivals
            <ArrowRightIcon />
          </button>
        </div>
      </div>
    </section>
  );
}
