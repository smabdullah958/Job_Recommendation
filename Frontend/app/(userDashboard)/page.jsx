import CTA from "@/Component/CTA";
import Features from "@/Component/Features";
import HeaderWrapper from "@/Component/HeaderWrapper";
import HowWorks from "@/Component/FromIdeaToInterview";
import HeroSection from "@/Component/HeroSection";
export default function Home() {
  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      {/* Login/Logout button — only on mobile, top right */}
      <div className="flex justify-end px-5 py-3 md:hidden">
        <HeaderWrapper />
      </div>
      <HeroSection />
      <Features />
      <HowWorks />
      <CTA />
    </div>
  );
}
