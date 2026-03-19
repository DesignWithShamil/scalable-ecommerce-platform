// Header.jsx
import { Menu, Bell, User, LogOut, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
function Header({ toggleSidebar }) {

  const navigate = useNavigate();
  return (
    <header className="bg-white lg:bg-transparent border-b border-gray-200 sticky top-0 z-30">
      <div className="px-4 md:px-6 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Mobile Menu Button */}
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg hover:bg-gray-100 lg:hidden focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification Bell */}
            <button className="p-2 rounded-lg hover:bg-gray-100 relative focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => navigate("/admin/profile")}
                className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-100 transition w-full"
              >
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-indigo-600" />
                </div>

                <span className="text-sm font-medium text-gray-700">
                  Profile
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
