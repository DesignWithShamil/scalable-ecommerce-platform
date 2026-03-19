// Layout.jsx
import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Header from "../../components/Admin/Layout/Header";
import Sidebar from "../../components/Admin/Layout/Sidebar";

function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const toggleCollapse = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={toggleCollapse}
      />

      {/* Main Content Area */}
      <div
        className={`
          flex-1 transition-all duration-300 ease-in-out
          ${!isMobile && !isSidebarCollapsed ? "lg:ml-64" : ""}
          ${!isMobile && isSidebarCollapsed ? "lg:ml-20" : ""}
          ${isMobile ? "ml-0" : ""}
        `}
      >
        {/* Header with menu button - removed isSidebarOpen prop */}
        <Header toggleSidebar={toggleSidebar} />

        {/* Main content */}
        <main className="p-4 md:p-6">
          <div className="container mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default Layout;
