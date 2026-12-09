"use client";

import Link from "next/link";
import { FiHome } from "react-icons/fi";
import AdminHeaderWrapper from "@/Component/AdminSidebar/AdminHeaderWrapper";

const AdminSidebar = () => {
  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-56 flex-col border-r border-[#E1E5DC] bg-[#243B32] md:flex">
      {/* Top */}
      <div className="p-5">
        <h2 className="text-white transition-colors duration-300 hover:text-[#C9DCCB]">
          Admin Dashboard
        </h2>
      </div>

      {/* Center Navigation */}
      <nav className="flex flex-1 items-center px-3">
        <ul className="w-full space-y-2">
          <li>
            <Link
              href="/AdminDashboard"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-white transition-colors hover:bg-white/10"
            >
              <FiHome size={20} />
              <span>Home</span>
            </Link>
          </li>

          <li>
            <Link
              href="/AdminDashboard/FeatureAnalytics"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-white transition-colors hover:bg-white/10"
            >
              <span>FeatureAnalytics</span>
            </Link>
          </li>

          <li>
            <Link
              href="/AdminDashboard/AiUsage"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-white transition-colors hover:bg-white/10"
            >
              <span>AI Usage</span>
            </Link>
          </li>

          <li>
            <Link
              href="/AdminDashboard/Notification"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-white transition-colors hover:bg-white/10"
            >
              Notification
            </Link>
          </li>
        </ul>
      </nav>

      {/* Bottom - Logout */}
      <div className="p-5">
        <AdminHeaderWrapper />
      </div>
    </aside>
  );
};

export default AdminSidebar;
