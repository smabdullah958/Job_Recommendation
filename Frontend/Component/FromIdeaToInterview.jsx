"use client";
import Link from "next/link";
import { useSelector } from "react-redux";
import { FiArrowUpRight } from "react-icons/fi";

const steps = [
  { number: "01", title: "Share where you are", text: "Add your experience, skills, and the kind of work you want to do." },
  { number: "02", title: "Get thoughtful guidance", text: "Use focused tools to shape your resume, practice, and explore roles." },
  { number: "03", title: "Move forward with confidence", text: "Take the next step with a clearer story and a stronger plan." },
];

const HowWorks = () => {
  const { Role: role } = useSelector((state) => state.GlobalSlice);
  const { Role } = useSelector((state) => state.SignUpSlice);
  const { UserRole } = useSelector((state) => state.LogInSlice);
  const IsRole = Role === "User" || UserRole === "User" || role === "User";

  return (
    <section id="how-it-works" className="bg-[#F3F4EE] px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center"><p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-[#6C8A79]">A clearer path forward</p><h2 className="text-3xl font-semibold tracking-[-.04em] text-[#1C2421] sm:text-4xl">From first thought to next opportunity.</h2><p className="mt-4 text-base leading-7 text-[#748078]">Make progress at your own pace, with practical support at every step.</p></div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {steps.map((step, i) => <div key={step.number} className="relative rounded-2xl border border-[#E1E5DC] bg-white p-7 sm:p-8"><div className="flex items-center justify-between"><span className="text-xs font-semibold tracking-[.18em] text-[#315C50]">STEP {step.number}</span><span className="h-px flex-1 bg-[#E8EBE4] ml-5" /></div><h3 className="mt-8 text-xl font-semibold tracking-tight text-[#29332E]">{step.title}</h3><p className="mt-3 text-sm leading-6 text-[#737D76]">{step.text}</p>{i < 2 && <span className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#E1E5DC] bg-[#F3F4EE] text-[#789080] md:flex"><FiArrowUpRight size={13} /></span>}</div>)}
        </div>
        <div className="mt-9 text-center"><Link href={IsRole ? "/Resume" : "/SignUp"} className="inline-flex items-center gap-2 rounded-xl border border-[#315C50]/20 bg-transparent px-5 py-3 text-sm font-semibold text-[#315C50] transition hover:bg-white">Take your first step <FiArrowUpRight size={16} /></Link></div>
      </div>
    </section>
  );
};

export default HowWorks;
