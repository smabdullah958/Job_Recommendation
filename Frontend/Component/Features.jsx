import Link from "next/link";
import { FiFileText, FiSearch, FiMessageSquare, FiBriefcase, FiArrowUpRight } from "react-icons/fi";

const features = [
  { number: "01", title: "AI Resume Builder", description: "Turn your experience into a clear, polished resume that is ready for the roles you want.", icon: FiFileText, href: "/Resume", note: "Create with confidence" },
  { number: "02", title: "Resume Analyzer", description: "Understand how your resume reads and find practical ways to make it stronger.", icon: FiSearch, href: "/ATS_Analyzer", note: "Get a clearer picture" },
  { number: "03", title: "AI Mock Interview", description: "Build confidence with role-focused practice before the real conversation begins.", icon: FiMessageSquare, href: "/Interview", note: "Practice at your pace" },
  { number: "04", title: "Personalized Job Recommendations", description: "Explore relevant opportunities that align with your experience and ambitions.", icon: FiBriefcase, href: "/Resume", note: "Find your next fit" },
];

const Features = () => (
  <section id="features" className="bg-white px-5 py-20 sm:px-8 sm:py-28">
    <div className="mx-auto max-w-7xl">
      <div className="mb-12 flex flex-col justify-between gap-5 sm:mb-14 md:flex-row md:items-end">
        <div><p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-[#6C8A79]">A toolkit for what comes next</p><h2 className="max-w-2xl text-3xl font-semibold tracking-[-.04em] text-[#1C2421] sm:text-4xl">Everything you need to take your next step.</h2></div>
        <p className="max-w-md text-base leading-7 text-[#748078]">A considered set of career tools, all in one place, to help you move forward with clarity.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ number, title, description, icon: Icon, href, note }) => (
          <Link key={number} href={href} className="group flex min-h-[270px] flex-col rounded-2xl border border-[#EAEAE4] bg-[#FCFCFA] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#C9D6CC] hover:bg-white hover:shadow-[0_16px_40px_rgba(28,36,33,.07)] sm:p-7">
            <div className="flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF0E9] text-[#315C50] transition group-hover:bg-[#315C50] group-hover:text-white"><Icon size={20} /></span><span className="text-xs font-medium tracking-widest text-[#A2AAA4]">{number}</span></div>
            <h3 className="mt-7 text-lg font-semibold tracking-tight text-[#26312B]">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-[#737D76]">{description}</p>
            <span className="mt-auto flex items-center justify-between pt-6 text-xs font-semibold text-[#315C50]"><span>{note}</span><FiArrowUpRight className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" size={16} /></span>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default Features;
