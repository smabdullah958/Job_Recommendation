"use client";
import Link from "next/link";
import { useSelector } from "react-redux";
import { FiArrowUpRight } from "react-icons/fi";

const CTA = () => {
  const { Role: role } = useSelector((state) => state.GlobalSlice);
  const { Role } = useSelector((state) => state.SignUpSlice);
  const { UserRole } = useSelector((state) => state.LogInSlice);
  const IsRole = Role === "User" || UserRole === "User" || role === "User";

  return (
    <section className="bg-[#FAF9F6] px-5 py-16 sm:px-8 sm:py-24">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#243B32] px-7 py-12 text-center sm:px-12 sm:py-16 lg:px-20 lg:py-20">
        <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full border border-white/10" /><div className="absolute -right-8 -top-16 h-56 w-56 rounded-full border border-white/10" /><div className="absolute -bottom-40 -left-16 h-80 w-80 rounded-full bg-[#315C50]/60 blur-2xl" />
        <div className="relative mx-auto max-w-3xl"><p className="mb-4 text-xs font-semibold uppercase tracking-[.2em] text-[#B8CCBA]">Make your next move count</p><h2 className="text-3xl font-semibold leading-tight tracking-[-.04em] text-white sm:text-5xl">Your experience has a next chapter.</h2><p className="mx-auto mt-5 max-w-xl text-base leading-7 text-white/70 sm:text-lg">Take a moment to shape your story, build your confidence, and see what opportunities are waiting.</p><Link href={IsRole ? "/Resume" : "/SignUp"} className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#FAF9F6] px-6 py-4 text-sm font-semibold text-[#263E34] transition hover:-translate-y-0.5 hover:bg-white">Start for free <FiArrowUpRight size={17} /></Link></div>
      </div>
    </section>
  );
};

export default CTA;
