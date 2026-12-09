"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import AdminHeaderWrapper from "@/Component/AdminSidebar/AdminHeaderWrapper";
import { FiMenu, FiX } from "react-icons/fi";

const AdminMobileHeader = () => {
  const [showMenu, setShowMenu] = useState(false);

  const closeMenu = () => {
    setTimeout(() => {
      setShowMenu(false);
    }, 1000);
  };

  return (
    <header className="relative z-40 border-b border-[#E1E5DC] bg-[#FAF9F6] md:hidden">
      {/* Top bar with logo + burger */}
      <div className="flex h-16 items-center justify-between px-5">
        {/* Logo */}
        <div className="relative w-16 h-20">
          <Image
            loading="lazy"
            src="/logo.png"
            alt="logo"
            fill
            className="object-contain"
          />
        </div>

        {/* Burger / Cross */}
        {showMenu ? (
          <span className="mr-2">
            <button
              onClick={() => setShowMenu(false)}
              className="relative text-[#315C50]"
            >
              <FiX size={23} />
            </button>
          </span>
        ) : (
          <button
            onClick={() => setShowMenu(true)}
            className="text-[#315C50] focus:outline-none"
          >
            <FiMenu size={23} aria-label="Open menu" />
          </button>
        )}
      </div>

      {/* Admin Slide-down Menu */}
      {showMenu && (
        <div className="absolute left-0 top-16 z-50 w-full border-b border-[#E1E5DC] bg-[#FAF9F6] shadow-lg animate-slideDown">
          <nav className="flex flex-col items-center justify-center gap-4 p-6 text-base font-medium">
            <Link
              href="/AdminDashboard"
              className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
              onClick={closeMenu}
            >
              Home
            </Link>

            <Link
              href="/AdminDashboard/FeatureAnalytics"
              className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
              onClick={closeMenu}
            >
              FeatureAnalytics
            </Link>

            <Link
              href="/AdminDashboard/AiUsage"
              className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
              onClick={closeMenu}
            >
              AI Usage
            </Link>

            <Link
              href="/AdminDashboard/Notification"
              className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
              onClick={closeMenu}
            >
              Notification
            </Link>

            <AdminHeaderWrapper />
          </nav>
        </div>
      )}
    </header>
  );
};

export default AdminMobileHeader;
