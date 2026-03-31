// Sidebar.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

import {
  Layers,
  Grid3X3,
  Boxes,
  SlidersHorizontal,
  List,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  Settings,
  Tag,
  Truck,
  CreditCard,
  MessageSquare,
  HelpCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Store,
  FileText,
  X,
  Menu,
} from "lucide-react";

function Sidebar({ isOpen, toggleSidebar, isCollapsed, toggleCollapse }) {
  const [activeItem, setActiveItem] = React.useState("dashboard");
  const [touchStart, setTouchStart] = React.useState(null);
  const [touchEnd, setTouchEnd] = React.useState(null);
  const [isMobile, setIsMobile] = React.useState(false);
  const navigate = useNavigate();

  // Check if mobile on mount and resize
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    // Close sidebar on left swipe when open
    if (isLeftSwipe && isOpen) {
      toggleSidebar();
    }

    // Open sidebar on right swipe from left edge (only on mobile)
    if (isRightSwipe && !isOpen && touchStart < 30) {
      toggleSidebar();
    }
  };

  // Handle body scroll lock when sidebar is open on mobile
  React.useEffect(() => {
    if (isOpen && isMobile) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, isMobile]);

  // Handle escape key to close sidebar
  React.useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && isOpen) {
        toggleSidebar();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, toggleSidebar]);

  const menuItems = [
    {
      section: "Main",
      items: [
        {
          id: "dashboard",
          icon: LayoutDashboard,
          label: "Dashboard",
          href: "#",
        },

        {
          id: "productslist",
          icon: Package,
          label: "Products List",
          href: "/admin/productslist",
          badge: "23",
        },
        {
          id: "orders",
          icon: ShoppingCart,
          label: "Orders",
          href: "/admin/orders",
          badge: "12",
        },
        {
          id: "customers",
          icon: Users,
          label: "userlist",
          href: "/admin/Customerlist",
          badge: "1.2k",
        },
      ],
    },
    {
      section: "Management",
      items: [
        {
          id: "types",
          icon: Layers,
          label: "Types",
          href: "/admin/types",
        },
        {
          id: "categories",
          icon: Grid3X3,
          label: "Categories",
          href: "/admin/categories",
        },
        {
          id: "subcategories",
          icon: Boxes,
          label: "Subcategories",
          href: "/admin/subcategories",
        },
        {
          id: "attribute-types",
          icon: SlidersHorizontal,
          label: "Attribute Types",
          href: "/admin/attribute-types",
        },
        {
          id: "attribute-values",
          icon: List,
          label: "Attribute Values",
          href: "/admin/attribute-values",
        },
        {
          id: "productsAdd",
          icon: List,
          label: "ProductAdd",
          href: "/admin/products",
        },
        {
          id: "inventory",
          icon: Truck,
          label: "Inventory",
          href: "/admin/inventory",
          badge: "Low",
        },
        {
          id: "payments",
          icon: CreditCard,
          label: "Payments",
          href: "/admin/payments",
        },
        {
          id: "reviews",
          icon: MessageSquare,
          label: "Reviews",
          href: "/admin/reviews",
          badge: "5",
        },
      ],
    },
    {
      section: "Analytics",
      items: [
        { id: "reports", icon: BarChart3, label: "Reports", href: "#" },
        { id: "analytics", icon: FileText, label: "Analytics", href: "#" },
      ],
    },
    {
      section: "Settings",
      items: [
        { id: "settings", icon: Settings, label: "Settings", href: "#" },
        { id: "help", icon: HelpCircle, label: "Help & Support", href: "#" },
      ],
    },
  ];

  // Determine if we should show text labels
  const showTextLabels = !isCollapsed || isMobile;

  return (
    <>
      {/* Mobile Menu Button - Only visible on mobile when sidebar is closed */}
      {!isOpen && isMobile && (
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-2 bg-indigo-600 text-white rounded-lg shadow-lg hover:bg-indigo-700 active:bg-indigo-800 transition-colors touch-manipulation"
          aria-label="Open menu"
          style={{ WebkitTapHighlightColor: "transparent" }}
        >
          <Menu className="w-6 h-6" />
        </button>
      )}

      {/* Swipe detection area (only on mobile) */}
      {isMobile && (
        <div
          className="fixed left-0 top-0 w-10 h-full z-20"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        />
      )}

      {/* Mobile Overlay with blur effect */}
      {isOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-30 transition-opacity duration-300"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-40
          transition-all duration-300 ease-in-out shadow-xl
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          ${!isMobile && !isCollapsed ? "lg:w-64" : ""}
          ${!isMobile && isCollapsed ? "lg:w-20" : ""}
          ${isMobile ? "w-64" : ""}
          lg:translate-x-0
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo Area */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Store className="w-8 h-8 text-indigo-600" />
              {showTextLabels && (
                <span className="text-xl font-bold text-gray-800">
                  StoreAdmin
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {/* Mobile Close Button */}
              {isMobile && isOpen && (
                <button
                  onClick={toggleSidebar}
                  className="p-1.5 rounded-lg hover:bg-gray-100 lg:hidden"
                  aria-label="Close sidebar"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              )}
              {/* Desktop Collapse Button */}
              {!isMobile && (
                <button
                  onClick={toggleCollapse}
                  className="p-1.5 rounded-lg hover:bg-gray-100"
                  aria-label={
                    isCollapsed ? "Expand sidebar" : "Collapse sidebar"
                  }
                >
                  {isCollapsed ? (
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                  ) : (
                    <ChevronLeft className="w-4 h-4 text-gray-600" />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 overflow-y-auto scrollbar-hidden py-4 overflow-x-hidden">
            {menuItems.map((section) => (
              <div key={section.section} className="mb-4">
                {showTextLabels && (
                  <h3 className="px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    {section.section}
                  </h3>
                )}
                <ul className="space-y-1">
                  {section.items.map((item) => (
                    <li key={item.id}>
                      <button
                        onClick={() => {
                          setActiveItem(item.id);
                          navigate(item.href); // ✅ This changes page
                          if (isMobile) {
                            toggleSidebar();
                          }
                        }}
                        className={`
    flex items-center mx-2 px-3 py-2 rounded-lg transition-colors w-full
    ${!showTextLabels ? "justify-center" : "justify-start"}
    ${
      activeItem === item.id
        ? "bg-indigo-50 text-indigo-600"
        : "text-gray-700 hover:bg-gray-100"
    }
    relative
  `}
                      >
                        <item.icon
                          className={`
      w-5 h-5 flex-shrink-0
      ${activeItem === item.id ? "text-indigo-600" : "text-gray-500"}
    `}
                        />

                        {showTextLabels && (
                          <>
                            <span className="ml-3 flex-1 text-sm font-medium">
                              {item.label}
                            </span>

                            {item.badge && (
                              <span
                                className={`
            px-2 py-0.5 text-xs font-medium rounded-full
            ${
              item.badge === "Low"
                ? "bg-red-100 text-red-600"
                : "bg-gray-100 text-gray-600"
            }
          `}
                              >
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          {/* Footer */}
          <div className="border-t border-gray-200 p-4">
            <button
              className={`
                flex items-center w-full px-3 py-2 text-sm text-gray-700 rounded-lg hover:bg-gray-100
                ${!showTextLabels ? "justify-center" : "justify-start"}
              `}
              onClick={() => {
                console.log("Logout");
                if (isMobile) {
                  toggleSidebar();
                }
              }}
            >
              <LogOut className="w-5 h-5 text-gray-500" />
              {showTextLabels && <span className="ml-3">Logout</span>}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
