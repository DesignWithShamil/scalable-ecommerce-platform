import React, { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { getProducts } from "../../services/api/productAddApi";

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
    <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
  </svg>
);

const HeartIcon = ({ filled = false }) => (
  <svg
    className="w-5 h-5"
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
    />
  </svg>
);

const CartIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"
    />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path strokeLinecap="round" d="M16 10a4 4 0 01-8 0" />
  </svg>
);

const UserIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"
    />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const MenuIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 6h16M4 12h16M4 18h16"
    />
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
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);

const SpinnerIcon = () => (
  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth={4}
    />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
  </svg>
);

const ChevronRight = () => (
  <svg
    className="w-4 h-4 flex-shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
  </svg>
);

// ─── Nav Links ─────────────────────────────────────────────────────────────────

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Products", to: "/Products" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

// ─── Search Box ───────────────────────────────────────────────────────────────
// Used in both desktop header and mobile full-screen overlay.

function SearchBox({ isMobile = false, onClose }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [error, setError] = useState(false);

  const debounceRef = useRef(null);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Auto-focus with a small delay so any parent animation finishes first
  useEffect(() => {
    if (isMobile) {
      const t = setTimeout(() => inputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [isMobile]);

  // Close dropdown when clicking outside the search wrapper
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchResults = useCallback(async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const data = await getProducts({ search: searchQuery });
      const list = Array.isArray(data)
        ? data
        : (data?.data?.results ?? data?.results ?? []);
      setResults(list.slice(0, 6));
      setShowDropdown(true);
    } catch (err) {
      console.error("Search error:", err);
      setError(true);
      setResults([]);
      setShowDropdown(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setActiveIndex(-1);
    clearTimeout(debounceRef.current);
    if (!val.trim()) {
      setResults([]);
      setShowDropdown(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(() => fetchResults(val), 400);
  };

  const handleKeyDown = (e) => {
    if (!showDropdown) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && results[activeIndex])
        goToProduct(results[activeIndex]);
      else if (query.trim()) goToSearch();
    } else if (e.key === "Escape") {
      setShowDropdown(false);
      setActiveIndex(-1);
    }
  };

  const goToProduct = (product) => {
    setShowDropdown(false);
    setQuery("");
    if (onClose) onClose();
    navigate(`/products/${product.sku}/${product.variants[0].sku}`);
  };

  const goToSearch = () => {
    setShowDropdown(false);
    if (onClose) onClose();
    navigate(`/Products?search=${encodeURIComponent(query.trim())}`);
  };

  const clearQuery = () => {
    setQuery("");
    setResults([]);
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  const highlight = (text = "", term = "") => {
    if (!term.trim()) return text;
    const regex = new RegExp(
      `(${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
      "gi",
    );
    return text.split(regex).map((part, i) =>
      regex.test(part) ? (
        <span key={i} className="text-blue-600 font-bold">
          {part}
        </span>
      ) : (
        part
      ),
    );
  };

  const getLowestPrice = (variants = []) => {
    if (!variants.length) return null;
    return Math.min(...variants.map((v) => parseFloat(v.price)));
  };

  const getImage = (media = []) => {
    const img = media.find((m) => m.media_type === "image");
    return img?.file ?? null;
  };

  return (
    // KEY FIX: no overflow-hidden here — that's what was clipping the dropdown on mobile
    <div ref={wrapperRef} className="relative w-full">
      {/* ── Input field ── */}
      <div className="relative group">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none transition-colors group-focus-within:text-blue-500">
          {loading ? <SpinnerIcon /> : <SearchIcon />}
        </span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() =>
            query.trim() && results.length > 0 && setShowDropdown(true)
          }
          placeholder="Search products, brands…"
          autoComplete="off"
          className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-blue-50 border-2 border-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.15)] transition-all duration-200"
        />
        {query && (
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              clearQuery();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-500 transition-colors"
          >
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Dropdown ──
          Uses position:absolute — works fine on desktop.
          On mobile this component lives inside a fixed overlay so it's never clipped. */}
      {showDropdown && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-white rounded-2xl shadow-xl shadow-blue-100/60 border border-blue-100 overflow-hidden z-[9999]">
          {/* Error state */}
          {error && (
            <div className="px-4 py-4 text-sm text-red-500 text-center">
              ⚠️ Something went wrong. Please try again.
            </div>
          )}

          {/* Empty state */}
          {!error && !loading && results.length === 0 && (
            <div className="px-4 py-6 text-center">
              <div className="text-3xl mb-2">🔍</div>
              <p className="text-sm text-slate-500">
                No results for{" "}
                <span className="font-semibold text-slate-700">"{query}"</span>
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Try a different keyword
              </p>
            </div>
          )}

          {/* Results */}
          {!error && results.length > 0 && (
            <>
              <div className="px-4 pt-3 pb-1">
                <p className="text-[11px] font-semibold text-blue-400 uppercase tracking-widest">
                  Products
                </p>
              </div>

              <ul className="pb-1 max-h-64 overflow-y-auto">
                {results.map((product, index) => {
                  const image = getImage(product.media);
                  const price = getLowestPrice(product.variants);
                  const mrp = product.variants?.length
                    ? Math.min(
                        ...product.variants.map((v) => parseFloat(v.mrp)),
                      )
                    : null;
                  const discount =
                    price && mrp
                      ? Math.round(((mrp - price) / mrp) * 100)
                      : null;

                  return (
                    <li key={product.id || index}>
                      <button
                        onMouseDown={() => goToProduct(product)}
                        onMouseEnter={() => setActiveIndex(index)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors duration-150 ${
                          activeIndex === index
                            ? "bg-blue-50"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        {/* Thumbnail */}
                        {image ? (
                          <img
                            src={image}
                            alt={product.name}
                            className="w-10 h-10 rounded-xl object-cover border border-blue-100 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                            <span className="text-lg">👕</span>
                          </div>
                        )}

                        {/* Name + category */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800 truncate">
                            {highlight(product.name, query)}
                          </p>
                          <p className="text-xs text-slate-400 capitalize truncate">
                            {product.subcategory_name || ""}
                          </p>
                        </div>

                        {/* Price */}
                        {price != null && (
                          <div className="flex-shrink-0 text-right">
                            <p className="text-sm font-bold text-blue-600">
                              ₹{price.toFixed(0)}
                            </p>
                            {mrp && mrp > price && (
                              <p className="text-[10px] text-slate-400 line-through">
                                ₹{mrp.toFixed(0)}
                              </p>
                            )}
                            {discount && (
                              <span className="text-[10px] font-bold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                                -{discount}%
                              </span>
                            )}
                          </div>
                        )}
                        <ChevronRight />
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* See all footer */}
              <button
                onMouseDown={goToSearch}
                className="w-full px-4 py-3 text-sm font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 border-t border-blue-100 flex items-center justify-center gap-2 transition-colors duration-150"
              >
                <SearchIcon />
                See all results for "{query}"
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Mobile Search Overlay ────────────────────────────────────────────────────
// ROOT FIX: The original code put the SearchBox inside a div with
// `overflow-hidden` and animated `max-h`, which clipped the dropdown.
// Solution: render a position:fixed full-screen overlay that sits completely
// outside the sticky header's stacking context — the dropdown can never clip.

function MobileSearchOverlay({ open, onClose }) {
  // Prevent body scroll while overlay is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col">
      {/* Dimmed backdrop — tap to close */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* White search panel pinned to top */}
      <div className="relative z-10 bg-white px-4 pt-4 pb-5 shadow-xl">
        {/* Top row: label + close */}
        <div className="flex items-center justify-between mb-3">
          <p className="text-base font-bold text-slate-800">Search</p>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            aria-label="Close search"
          >
            <CloseIcon />
          </button>
        </div>

        {/* SearchBox — dropdown renders freely, not clipped by anything */}
        <SearchBox isMobile onClose={onClose} />
      </div>
    </div>
  );
}

// ─── Mobile Quick Panel ───────────────────────────────────────────────────────

function MobileQuickPanel({ type, count, items, onClose }) {
  const isWishlist = type === "wishlist";

  return (
    <div className="mx-3 mb-3 rounded-2xl overflow-hidden border border-blue-100 shadow-lg bg-white">
      {/* Coloured header */}
      <div
        className={`px-4 py-3 flex items-center justify-between ${isWishlist ? "bg-blue-500" : "bg-blue-600"}`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white flex-shrink-0">
            {isWishlist ? <HeartIcon filled /> : <CartIcon />}
          </div>
          <div>
            <p className="text-white font-bold text-sm">
              {isWishlist ? "My Wishlist" : "My Cart"}
            </p>
            <p className="text-blue-100 text-xs">
              {count} {count === 1 ? "item" : "items"}
            </p>
          </div>
        </div>
        <span className="bg-white/25 text-white text-xs font-bold px-2.5 py-0.5 rounded-full flex-shrink-0">
          {count}
        </span>
      </div>

      {/* Item list */}
      {items && items.length > 0 ? (
        <div className="divide-y divide-slate-50 max-h-48 overflow-y-auto">
          {items.slice(0, 3).map((item, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-2.5">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-10 h-10 rounded-xl object-cover border border-blue-100 flex-shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 text-lg">
                  👕
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {item.name || "Product"}
                </p>
                {item.price && (
                  <p className="text-xs text-blue-600 font-bold">
                    ₹{item.price}
                  </p>
                )}
              </div>
            </div>
          ))}
          {items.length > 3 && (
            <p className="text-xs text-slate-400 text-center py-2">
              +{items.length - 3} more items
            </p>
          )}
        </div>
      ) : (
        <div className="py-5 text-center">
          <div className="text-3xl mb-1">{isWishlist ? "🤍" : "🛒"}</div>
          <p className="text-sm text-slate-400">
            {isWishlist ? "Your wishlist is empty" : "Your cart is empty"}
          </p>
        </div>
      )}

      {/* CTA button */}
      <div className="p-3">
        <Link
          to={isWishlist ? "/wishlist" : "/cart"}
          onClick={onClose}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white transition-all active:scale-95 ${
            isWishlist
              ? "bg-blue-500 hover:bg-blue-600"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {isWishlist ? <HeartIcon /> : <CartIcon />}
          {isWishlist ? "View Wishlist" : "Go to Cart"}
        </Link>
      </div>
    </div>
  );
}

// ─── Header ───────────────────────────────────────────────────────────────────

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobilePanel, setMobilePanel] = useState(null); // "wishlist" | "cart" | null

  const wishlistItems = useSelector((state) => state.wishlist.items);
  const cartItems = useSelector((state) => state.cart.items);
  const wishlistCount = wishlistItems.length;
  const cartCount = cartItems.length;

  // Scroll shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Reset mobile states on desktop resize
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false);
        setMobilePanel(null);
        setSearchOpen(false);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const closeMenu = () => setIsMenuOpen(false);
  const openSearch = () => {
    setSearchOpen(true);
    setIsMenuOpen(false);
    setMobilePanel(null);
  };
  const togglePanel = (panel) => {
    setMobilePanel((prev) => (prev === panel ? null : panel));
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* ── Announcement bar ── */}
      <div className="bg-blue-600 text-white py-2 px-4">
        <p className="text-center text-xs font-semibold leading-snug">
          ✨ Free shipping on orders above ₹999 &nbsp;·&nbsp; Code&nbsp;
          <span className="inline-block bg-white/20 px-2 py-0.5 rounded-full font-bold tracking-wider">
            SAVE10
          </span>
          &nbsp;for 10% off 🎉
        </p>
      </div>

      {/* ── Mobile search overlay (fixed, fully outside sticky header) ── */}
      <MobileSearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />

      {/* ── Sticky header ── */}
      <header
        className={`sticky top-0 z-50 bg-white transition-all duration-300 ${
          scrolled
            ? "shadow-md shadow-blue-100/60 border-b border-blue-100"
            : "border-b border-slate-100"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          {/* ── Main row ── */}
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-2 flex-shrink-0 group"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-200 group-hover:scale-105 transition-transform duration-200">
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                </svg>
              </div>
              <span className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                Shop<span className="text-blue-600">Hub</span>
              </span>
            </Link>

            {/* Desktop search — inline, dropdown is position:absolute so it works fine */}
            <div className="hidden md:flex flex-1 max-w-lg">
              <SearchBox />
            </div>

            {/* Desktop nav links */}
            <nav className="hidden md:flex items-center gap-0.5">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-sm font-semibold text-slate-500 hover:text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-xl transition-all duration-200"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Action icons */}
            <div className="flex items-center gap-0.5 flex-shrink-0">
              {/* Mobile: search button → opens fixed overlay */}
              <button
                onClick={openSearch}
                className="md:hidden p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                aria-label="Search"
              >
                <SearchIcon />
              </button>

              {/* Desktop: wishlist */}
              <Link
                to="/wishlist"
                className="hidden md:flex relative p-2.5 rounded-xl text-slate-500 hover:text-blue-500 hover:bg-blue-50 transition-colors"
              >
                <HeartIcon />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-blue-500 text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 border-2 border-white">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Desktop: cart */}
              <Link
                to="/cart"
                className="hidden md:flex relative p-2.5 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <CartIcon />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-blue-600 text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 border-2 border-white">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Mobile: wishlist */}
              <button
                onClick={() => togglePanel("wishlist")}
                className="md:hidden relative p-2 rounded-xl text-slate-500 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                aria-label="Wishlist"
              >
                <HeartIcon />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[15px] h-[15px] bg-blue-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white leading-none">
                    {wishlistCount}
                  </span>
                )}
              </button>

              {/* Mobile: cart */}
              <button
                onClick={() => togglePanel("cart")}
                className="md:hidden relative p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                aria-label="Cart"
              >
                <CartIcon />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[15px] h-[15px] bg-blue-600 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white leading-none">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Desktop: profile pill */}
              <Link
                to="/profile/info"
                className="hidden md:flex items-center gap-2 ml-2 pl-1.5 pr-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 hover:border-blue-400 hover:shadow-sm transition-all duration-200 group"
              >
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white">
                  <UserIcon />
                </div>
                <span className="text-sm font-bold text-slate-700 group-hover:text-blue-700 transition-colors">
                  Profile
                </span>
              </Link>

              {/* Mobile: hamburger */}
              <button
                className="md:hidden p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                onClick={() => {
                  setIsMenuOpen((v) => !v);
                  setMobilePanel(null);
                }}
                aria-label="Toggle menu"
              >
                {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile: wishlist / cart panel ── */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            mobilePanel ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          {mobilePanel === "wishlist" && (
            <MobileQuickPanel
              type="wishlist"
              count={wishlistCount}
              items={wishlistItems}
              onClose={() => setMobilePanel(null)}
            />
          )}
          {mobilePanel === "cart" && (
            <MobileQuickPanel
              type="cart"
              count={cartCount}
              items={cartItems}
              onClose={() => setMobilePanel(null)}
            />
          )}
        </div>

        {/* ── Mobile: nav drawer ── */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isMenuOpen ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <nav className="px-3 py-4 bg-white border-t border-blue-100">
            {/* 2-col nav grid */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMenu}
                  className="text-sm font-semibold text-slate-600 hover:text-blue-600 bg-blue-50 hover:bg-blue-100 px-4 py-3 rounded-xl text-center transition-all duration-200"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="h-px bg-blue-100 my-3" />

            {/* Profile link */}
            <Link
              to="/profile/info"
              onClick={closeMenu}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-200 transition-all active:scale-95"
            >
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <UserIcon />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold">My Profile</p>
                <p className="text-xs text-blue-200">Account &amp; orders</p>
              </div>
              <ChevronRight />
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}

export default Header;
