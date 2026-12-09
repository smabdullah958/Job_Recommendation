"use client";

import { useSelector } from "react-redux";
import Link from "next/link";
import { FiArrowUpRight, FiCheck, FiFileText, FiTarget } from "react-icons/fi";

const HeroSection = () => {
  const { Role: role } = useSelector((state) => state.GlobalSlice);
  const { Role } = useSelector((state) => state.SignUpSlice);
  const { UserRole } = useSelector((state) => state.LogInSlice);
  const IsRole = Role === "User" || UserRole === "User" || role === "User";

  return (
    <section className="relative overflow-hidden bg-[#FAF9F6] px-5 pb-20 pt-12 sm:px-8 sm:pb-28 sm:pt-20 lg:pb-32 lg:pt-24">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.04fr_.96fr] lg:gap-16">
        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#315C50]/15 bg-white/70 px-3.5 py-2 text-xs font-semibold uppercase tracking-[.16em] text-[#315C50]"><span className="h-1.5 w-1.5 rounded-full bg-[#6C947D]" /> Your next chapter starts here</div>
          <h1 className="max-w-3xl text-[2.7rem] font-semibold leading-[1.08] tracking-[-.055em] text-[#1C2421] sm:text-6xl lg:text-[4.45rem]">A more thoughtful way to <span className="font-serif italic font-normal text-[#315C50]">move your career forward.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[#65716B] sm:text-lg sm:leading-8">Build a resume that reflects your best work, prepare for the conversations ahead, and find opportunities made for you.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href={IsRole ? "/Resume" : "/SignUp"} className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#315C50] px-6 py-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(49,92,80,.18)] transition hover:-translate-y-0.5 hover:bg-[#25483E]">Get started for free <FiArrowUpRight size={17} /></Link>
            <a href="#how-it-works" className="rounded-xl px-5 py-4 text-center text-sm font-semibold text-[#315C50] transition hover:bg-[#315C50]/5">See how it works</a>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#66736C]"><span className="inline-flex items-center gap-2"><FiCheck className="text-[#315C50]" /> Practical tools for your search</span><span className="inline-flex items-center gap-2"><FiCheck className="text-[#315C50]" /> Your career, your direction</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[520px]">
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#DCE7DC]/70 blur-3xl" />
          <div className="absolute -bottom-10 -left-10 h-44 w-44 rounded-full bg-[#EDE6D8]/80 blur-3xl" />
          <div className="relative rounded-[2rem] border border-[#E8E7E0] bg-white p-5 shadow-[0_24px_70px_rgba(28,36,33,.10)] sm:p-7">
            <div className="flex items-center justify-between border-b border-[#EEEDE7] pb-5"><div><p className="text-xs font-medium uppercase tracking-[.15em] text-[#8A928D]">Career workspace</p><p className="mt-1 text-lg font-semibold tracking-tight text-[#1C2421]">Your next move</p></div><span className="rounded-full bg-[#EEF3ED] px-3 py-1.5 text-xs font-semibold text-[#315C50]">In progress</span></div>
            <div className="mt-5 rounded-2xl bg-[#F7F7F2] p-5"><div className="flex items-start justify-between"><div className="flex gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#315C50] text-white"><FiFileText size={20} /></div><div><p className="font-semibold text-[#29332E]">Product designer</p><p className="mt-1 text-sm text-[#7B857E]">Resume · Updated just now</p></div></div><span className="text-xs font-medium text-[#315C50]">Ready to refine</span></div><div className="mt-6 space-y-3"><div className="h-2 w-full rounded-full bg-[#E8E9E1]"><div className="h-2 w-[78%] rounded-full bg-[#6C947D]" /></div><div className="flex justify-between text-xs text-[#858D87]"><span>Profile strength</span><span className="font-semibold text-[#315C50]">78%</span></div></div></div>
            <div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-[#EEEDE7] p-4"><div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3F1E9] text-[#826F47]"><FiTarget size={18} /></div><p className="text-sm font-semibold text-[#29332E]">Interview practice</p><p className="mt-1 text-xs text-[#818A84]">A little more prepared</p></div><div className="rounded-2xl bg-[#315C50] p-4 text-white"><div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><FiArrowUpRight size={18} /></div><p className="text-sm font-semibold">New possibilities</p><p className="mt-1 text-xs text-white/70">Find your next fit</p></div></div>
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#EEEDE7] px-4 py-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8EFE8] text-xs font-bold text-[#315C50]">✓</span><p className="text-sm text-[#65716B]">Small steps add up to meaningful progress.</p></div>
          </div>
          <div className="absolute -left-5 top-1/3 hidden rounded-xl border border-[#E9E8E1] bg-white px-4 py-3 shadow-lg sm:block"><p className="text-[11px] uppercase tracking-wider text-[#879089]">Today</p><p className="mt-1 text-sm font-semibold text-[#315C50]">One step closer</p></div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
