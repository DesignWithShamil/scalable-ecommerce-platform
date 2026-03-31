import { NavLink, Outlet, useLocation } from "react-router-dom";

export default function ProfileLayout() {
  const location = useLocation();

  // Detect main profile page
  const isRootProfile = location.pathname === "/profile";

  return (
    <div className="bg-gray-100 min-h-screen  lg:p-6">
      <div className="max-w-6xl mx-auto">
        {/* ✅ MOBILE VIEW */}
        <div className="lg:hidden">
          {isRootProfile ? (
            <>
              {/* Header */}
              <div className="flex items-center gap-3 bg-white p-4 rounded-xl shadow mb-4">
                <img
                  src="https://i.pravatar.cc/100"
                  alt="user"
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <h2 className="font-semibold">John Doe</h2>
                  <p className="text-sm text-gray-500">john@gmail.com</p>
                </div>
              </div>

              {/* Menu Cards */}
              <div className="space-y-3">
                <MobileCard to="/profile/info" label="Account Information" />
                <MobileCard to="/profile/orders" label="My Orders" />
                <MobileCard to="/profile/address" label="Address Management" />
                
              </div>
            </>
          ) : (
            // ✅ Sub pages (FULL SCREEN)
            <div className="bg-white min-h-screen lg:p-4">
              <Outlet />
            </div>
          )}
        </div>

        {/* ✅ DESKTOP VIEW */}
        <div className="hidden lg:flex gap-4">
          {/* Sidebar */}
          <div className="w-1/4 bg-white p-4 rounded-xl shadow">
            <h2 className="font-semibold mb-4">My Account</h2>

            <nav className="flex flex-col gap-2">
              <NavItem to="/profile/info" label="Profile Info" />
              <NavItem to="/profile/orders" label="My Orders" />
              <NavItem to="/profile/address" label="Address" />
            </nav>
          </div>

          {/* Content */}
          <div className="w-3/4 bg-white lg:p-4 rounded-xl shadow">
            
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

/* Sidebar Link */
function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `px-4 py-2 rounded-md ${
          isActive
            ? "bg-blue-500 text-white"
            : "text-gray-600 hover:bg-gray-100"
        }`
      }
    >
      {label}
    </NavLink>
  );
}

/* Mobile Card */
function MobileCard({ to, label }) {
  return (
    <NavLink
      to={to}
      className="flex justify-between items-center bg-white p-4 rounded-xl shadow"
    >
      <span>{label}</span>
      <span>›</span>
    </NavLink>
  );
}
