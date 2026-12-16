import Link from "next/link";
import React from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";

const Footer = () => {
  return (
    <div className="flex w-full flex-col items-center justify-around gap-5 border-t border-[#EAE9E2] bg-[#F3F4EE] p-6 sm:flex-row sm:gap-0 sm:px-8 sm:py-7">
      {/* Social Icons */}
      <div className="flex gap-x-8">
        <Link
          href="https://github.com/smabdullah958/Job_Recommendation"
          target="_blank"
        >
          <FaGithub
            size={40}
            className="text-[#526159] transition duration-300 hover:scale-110 hover:text-[#315C50]"
          />
        </Link>

        <Link
          href="https://www.linkedin.com/in/syed-muhammad-abdullah-201a1028a/"
          target="_blank"
        >
          <FaLinkedin
            size={40}
            className="text-[#526159] transition duration-300 hover:scale-110 hover:text-[#315C50]"
          />
        </Link>
      </div>
      <div>
        {/* Footer Text */}
        <p className="text-sm text-[#707A73]">
          © {new Date().getFullYear()} Abdullah | All rights reserved
        </p>
      </div>
    </div>
  );
};

export default Footer;
