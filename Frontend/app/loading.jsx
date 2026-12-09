import { FiBriefcase } from "react-icons/fi";

const HomeLoading = () => (
  <div className="flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#FAF9F6] px-6 font-sans">
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#315C50] text-white shadow-lg shadow-[#315C50]/15">
      <FiBriefcase className="h-7 w-7 animate-pulse" />
    </div>
    <h2 className="mt-7 text-xl font-semibold tracking-tight text-[#1C2421]">
      AI Career Assistant
    </h2>
    <p className="mt-2 text-sm text-[#78827B]">Preparing your workspace</p>
    <div className="mt-6 flex items-center gap-1.5" aria-label="Loading">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#315C50] [animation-delay:-0.3s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#5F8A70] [animation-delay:-0.15s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#83A991]" />
    </div>
  </div>
);

export default HomeLoading;
