// src/pages/Layout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";

function Layout() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <Header />

      {/* Main content */}
      <main className="flex-1 container mx-auto p-2 lg:p-4">
        <Outlet /> {/* This renders the page component based on route */}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default Layout;
