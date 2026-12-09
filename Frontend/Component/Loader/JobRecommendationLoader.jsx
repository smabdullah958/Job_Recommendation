"use client";

import { useEffect, useState } from "react";
import { FiCompass, FiFilter, FiSearch, FiTarget } from "react-icons/fi";

const stageIcons = [FiSearch, FiFilter, FiCompass, FiTarget];

const stages = [
  {
    title: "Searching job platforms",
    description:
      "Looking for relevant opportunities across Indeed and LinkedIn.",
    icon: "⌕",
  },
  {
    title: "Processing job listings",
    description:
      "Organizing job details and filtering duplicate opportunities.",
    icon: "☷",
  },
  {
    title: "Analyzing your profile",
    description:
      "Evaluating your skills, experience, and education against job requirements.",
    icon: "✧",
  },
  {
    title: "Finding your best matches",
    description:
      "Comparing job compatibility and identifying your strongest opportunities.",
    icon: "★",
  },
];

const loadingMessages = [
  "Searching across multiple job platforms...",
  "Finding opportunities that match your skills...",
  "Evaluating job requirements against your profile...",
  "Identifying opportunities aligned with your career goals...",
];

const JobRecommendationLoader = () => {
  const [activeStage, setActiveStage] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const stageInterval = setInterval(() => {
      setActiveStage((current) => Math.min(current + 1, stages.length - 1));
    }, 12000);

    const messageInterval = setInterval(() => {
      setMessageIndex((current) => (current + 1) % loadingMessages.length);
    }, 5000);

    return () => {
      clearInterval(stageInterval);
      clearInterval(messageInterval);
    };
  }, []);

  return (
    <div className="mx-5 my-6 overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-lg shadow-indigo-100/50 sm:mx-7">
      {/* HEADER */}
      <div className="relative overflow-hidden bg-[#243B32] px-6 py-8 text-white sm:px-8">
        <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />

        <div className="absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-violet-300/20 blur-2xl" />

        <div className="relative flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
            <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-white/30 border-t-white" />
          </div>

          <div>
            <p className="text-lg font-extrabold sm:text-xl">
              Finding your next opportunity
            </p>

            <p className="mt-1 text-sm text-indigo-100">
              Our AI is working to discover your best job matches.
            </p>
          </div>
        </div>

        {/* LIVE MESSAGE */}
        <div className="relative mt-7 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3">
          <span className="shrink-0 animate-pulse text-xl text-indigo-200">
            ✧
          </span>

          <p
            key={messageIndex}
            className="text-xs font-medium leading-5 text-indigo-50"
          >
            {loadingMessages[messageIndex]}
          </p>
        </div>
      </div>

      {/* PROCESSING STAGES */}
      <div className="p-6 sm:p-8">
        <div className="space-y-6">
          {stages.map((stage, index) => {
            const completed = index < activeStage;
            const active = index === activeStage;
            const StageIcon = stageIcons[index];

            return (
              <div key={stage.title} className="flex gap-4">
                {/* ICON AND CONNECTOR */}
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-all duration-300 ${
                      completed
                        ? "bg-emerald-100 text-emerald-600"
                        : active
                          ? "bg-indigo-100 text-indigo-700 ring-4 ring-indigo-50"
                          : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {completed ? (
                      <span className="text-base font-bold">✓</span>
                    ) : (
                      <span
                        className={`text-xl ${active ? "animate-pulse" : ""}`}
                      >
                        <StageIcon />
                      </span>
                    )}
                  </div>

                  {index !== stages.length - 1 && (
                    <div
                      className={`mt-2 min-h-6 w-0.5 flex-1 ${
                        completed ? "bg-emerald-300" : "bg-slate-200"
                      }`}
                    />
                  )}
                </div>

                {/* STAGE DETAILS */}
                <div className="min-w-0 flex-1 pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`text-sm font-extrabold ${
                        active
                          ? "text-indigo-700"
                          : completed
                            ? "text-slate-800"
                            : "text-slate-400"
                      }`}
                    >
                      {stage.title}
                    </h3>

                    {active && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-indigo-600">
                        In progress
                      </span>
                    )}

                    {completed && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-emerald-600">
                        Completed
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-1 text-xs leading-6 ${
                      active ? "text-slate-600" : "text-slate-400"
                    }`}
                  >
                    {stage.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* FOOTER */}
        <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
          <p className="text-center text-xs font-semibold leading-6 text-indigo-700">
            We&apos;re carefully evaluating opportunities to help you discover jobs
            that align with your career profile.
          </p>
        </div>
      </div>
    </div>
  );
};

export default JobRecommendationLoader;
