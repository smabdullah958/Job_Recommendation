import React from "react";
import Link from "next/link";
import Image from "next/image";
import HeaderWrapper from "./HeaderWrapper";
const Header = () => {
  return (
    <header className="sticky top-0 z-50 border-b border-[#EAE9E2] bg-[#FAF9F6]/95 backdrop-blur">
      <div className="hidden md:flex mx-auto h-16 max-w-7xl items-center justify-between px-6 2xl:h-20">
        {/* Logo / Brand */}
        <Link href="/" className="relative size-10 2xl:size-12" aria-label="AI Career Assistant home">
          <Image
            loading="lazy"
            src="/logo.png"
            alt="logo"
            fill
            className="object-contain"
          />
        </Link>
        {/* Navigation Links */}
        <nav className="flex gap-7 text-sm font-medium">
          <Link
            href="/"
            className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
          >
            Home
          </Link>
          <Link
            href="/Resume"
            className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
          >
            Resume
          </Link>
          <Link
            href="/ATS_Analyzer"
            className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
          >
            Resume Analyzer
          </Link>
          <Link
            href="/Interview"
            className="text-[#526159] transition-colors duration-300 hover:text-[#315C50]"
          >
            Interview Questions
          </Link>
        </nav>
        <HeaderWrapper />
      </div>
    </header>
  );
};

export default Header;
