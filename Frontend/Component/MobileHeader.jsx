"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { IoNotificationsOutline } from "react-icons/io5";
import GetUnreadNotification from "@/Libraries/Thuncks/Notification/UnreadNotification";
import { useDispatch, useSelector } from "react-redux";
import { FiMenu, FiX } from "react-icons/fi";
const MobileHeader = () => {
  let dispatch = useDispatch();

  let UnReadCount = useSelector(
    (state) => state.UnreadNotification.UnReadCount,
  );

  const [showMenu, setShowMenu] = useState(false);

  let closeMenu = () => {
    setTimeout(() => {
      setShowMenu(false);
    }, 1000);
  };

  useEffect(() => {
    dispatch(GetUnreadNotification());
  }, [dispatch]);

  return (
    <header className="relative z-40 border-b border-[#EAE9E2] bg-[#FAF9F6] md:hidden">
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
        <div className="flex gap-5">
          <div className="relative mt-2 md:hidden block">
            <Link href="/Notifcation" className="md:hidden block">
              <IoNotificationsOutline size={24} />

              {UnReadCount > 0 && (
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
              )}
            </Link>
          </div>

          {/* Burger button */}
          {showMenu ? (
            //CROSS ICON
            <span className="mr-2">
              <button onClick={() => setShowMenu(false)}>
                <FiX size={23} className="text-[#315C50]" />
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
      </div>
      {/* Slide-down menu */}
      {showMenu && (
        <div className="absolute left-0 top-16 z-50 w-full border-b border-[#EAE9E2] bg-[#FAF9F6] shadow-lg animate-slideDown">
          <nav className="flex flex-col items-center justify-center gap-4 p-6 text-base font-medium">
            <Link
              href="/"
              className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
              onClick={closeMenu}
            >
              Home
            </Link>
            <Link
              href="/Resume"
              className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
              onClick={closeMenu}
            >
              Resume
            </Link>
            <Link
              href="/ATS_Analyzer"
              className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
              onClick={closeMenu}
            >
              ATS Analyzer
            </Link>
            <Link
              href="Interview"
              className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
              onClick={closeMenu}
            >
              Interview Questions
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default MobileHeader;
