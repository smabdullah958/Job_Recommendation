"use client";

import Image from "next/image";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FaBriefcase,
  FaBuilding,
  FaExternalLinkAlt,
  FaMapMarkerAlt,
  FaRegClock,
  FaSearch,
} from "react-icons/fa";
import ButtonLoader from "@/Component/Loader/ButtonLoader";
import recommendationThunck from "@/Libraries/Thuncks/JobRecommendation/recommendationThunck";

const displayValue = (value) => {
  if (typeof value === "string" && value.trim()) return value;
  if (typeof value === "number") return String(value);
  return "Not provided";
};

const formatPostedDate = (value) => {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
  }).format(date);
};

const getCompanyInitials = (companyName) => {
  const name = displayValue(companyName);

  if (name === "Not provided") return "";

  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
};

const JobCard = ({ job }) => {
  const [showFullDescription, setShowFullDescription] = useState(false);

  const companyName = displayValue(job.companyName);

  const imageUrl = job.companyLogo || job.companyImage || job.logoUrl;

  const description =
    typeof job.jobDescription === "string" ? job.jobDescription.trim() : "";

  const limit = 260;
  const hasMore = description.length > limit;

  const visibleDescription =
    showFullDescription || !hasMore
      ? description
      : description.slice(0, limit).trimEnd() + "…";

  const details = [
    { label: "Salary", value: job.salary },
    {
      label: "Location",
      value: job.location,
      icon: FaMapMarkerAlt,
    },
    {
      label: "Experience required",
      value: job.experienceRequired,
    },
    {
      label: "Seniority",
      value: job.seniorityLevel,
    },
    {
      label: "Posted",
      value: formatPostedDate(job.postedAt),
      icon: FaRegClock,
    },
  ];

  return (
    <article className="group w-full rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg sm:p-7">
      {/* JOB HEADER */}
      <div className="flex items-start gap-4">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={companyName + " logo"}
            width={56}
            height={56}
            unoptimized
            className="h-14 w-14 shrink-0 rounded-2xl border border-slate-200 bg-white object-contain p-1"
          />
        ) : (
          <div
            aria-label={companyName + " logo unavailable"}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-sm font-black text-indigo-700"
          >
            {getCompanyInitials(companyName) || (
              <FaBuilding aria-hidden="true" />
            )}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-indigo-700">
              {displayValue(job.source)}
            </span>

            {job.employmentType && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                {job.employmentType}
              </span>
            )}

            {typeof job.score === "number" && (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-black text-amber-700">
                {job.score}% Match
              </span>
            )}
          </div>

          <h3 className="text-lg font-extrabold leading-snug text-slate-900 sm:text-xl">
            {displayValue(job.title)}
          </h3>

          <p className="mt-1 font-semibold text-slate-600">{companyName}</p>
        </div>

        {job.jobUrl && (
          <a
            href={job.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              "Open " + displayValue(job.title) + " at " + companyName
            }
            className="shrink-0 rounded-xl border border-slate-200 p-2.5 text-indigo-600 transition hover:border-indigo-200 hover:bg-indigo-50"
          >
            <FaExternalLinkAlt aria-hidden="true" />
          </a>
        )}
      </div>

      {/* JOB DETAILS */}
      <dl className="mt-5 grid gap-4 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {details.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label}>
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {item.label}
              </dt>

              <dd className="mt-1 flex items-center gap-1.5 font-semibold text-slate-800">
                {Icon && (
                  <Icon
                    className="shrink-0 text-indigo-500"
                    aria-hidden="true"
                  />
                )}

                {displayValue(item.value)}
              </dd>
            </div>
          );
        })}
      </dl>

      {/* JOB DESCRIPTION */}
      <div className="mt-5 border-t border-slate-100 pt-5">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
          Job description
        </h4>

        {description ? (
          <>
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">
              {visibleDescription}
            </p>

            {hasMore && (
              <button
                type="button"
                aria-expanded={showFullDescription}
                onClick={() => setShowFullDescription((current) => !current)}
                className="mt-2 text-sm font-bold text-indigo-600 hover:text-indigo-800"
              >
                {showFullDescription ? "Show less" : "Show more"}
              </button>
            )}
          </>
        ) : (
          <p className="mt-2 text-sm text-slate-500">Not provided</p>
        )}
      </div>
    </article>
  );
};

const RecommendJobs = ({ role, experience, skills, Education }) => {
  const dispatch = useDispatch();

  const { loading, errorMessage, response, success } = useSelector(
    (state) => state.recommendation,
  );

  const { remainingCalls } = useSelector((state) => state.GlobalSlice);

  const [selectedSource, setSelectedSource] = useState("all");

  // Redux stores the jobs array directly.
  const jobs = Array.isArray(response) ? response : [];

  // Filter jobs by platform.
  const indeedJobs = jobs.filter(
    (job) => job.source?.toLowerCase() === "indeed",
  );

  const linkedInJobs = jobs.filter(
    (job) => job.source?.toLowerCase() === "linkedin",
  );

  // Jobs currently displayed.
  const visibleJobs =
    selectedSource === "all"
      ? jobs
      : jobs.filter(
          (job) => job.source?.toLowerCase() === selectedSource.toLowerCase(),
        );

  const handleRecommendJobs = () => {
    dispatch(
      recommendationThunck({
        role,
        experience,
        skills: Array.isArray(skills) ? skills.join(", ") : skills,
        education: Array.isArray(Education) ? Education.join(", ") : Education,
      }),
    );
  };

  const DisabledButton = loading || remainingCalls <= 0;

  const tabs = [
    {
      id: "all",
      label: "All jobs",
      count: jobs.length,
    },
    {
      id: "Indeed",
      label: "Indeed",
      count: indeedJobs.length,
    },
    {
      id: "LinkedIn",
      label: "LinkedIn",
      count: linkedInJobs.length,
    },
  ];

  return (
    <section className="mt-10 w-full overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white shadow-sm">
      {/* SECTION HEADER */}
      <div className="flex flex-col gap-5 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <FaBriefcase aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h2 className="text-xl font-black text-slate-900 sm:text-2xl">
              Recommended for you
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Explore opportunities matched to your skills and experience.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRecommendJobs}
          disabled={DisabledButton}
          className={`inline-flex min-h-12 min-w-[165px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 text-sm font-bold shadow-md transition ${
            !DisabledButton
              ? "cursor-pointer bg-indigo-600 text-white hover:bg-indigo-700"
              : "cursor-not-allowed bg-indigo-300 text-white opacity-70"
          }`}
        >
          {loading ? (
            <>
              <ButtonLoader />
              <span>Finding jobs...</span>
            </>
          ) : (
            <>
              <FaSearch aria-hidden="true" />
              <span>Find jobs</span>
            </>
          )}
        </button>
      </div>

      {/* ERROR */}
      {errorMessage && (
        <p
          role="alert"
          className="mx-5 mt-5 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700 sm:mx-7"
        >
          {errorMessage}
        </p>
      )}

      {/* LOADING */}
      {loading && (
        <div className="p-10 text-center">
          <p className="text-sm font-semibold text-slate-600">
            Searching Indeed and LinkedIn for relevant roles...
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Evaluating opportunities against your career profile.
          </p>
        </div>
      )}

      {/* RESULTS */}
      {success && Array.isArray(response) && (
        <div className="p-5 sm:p-7">
          {/* RESULTS HEADER */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Matching opportunities
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {jobs.length} {jobs.length === 1 ? "role" : "roles"} found
              </p>
            </div>

            {/* SOURCE FILTERS */}
            <div
              className="flex flex-wrap gap-2"
              aria-label="Filter jobs by source"
            >
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedSource(tab.id)}
                  aria-pressed={selectedSource === tab.id}
                  className={
                    selectedSource === tab.id
                      ? "rounded-full bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm"
                      : "rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:border-indigo-200 hover:text-indigo-700"
                  }
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>

          {/* ONE JOB PER ROW */}
          {visibleJobs.length > 0 ? (
            <div className="flex w-full flex-col gap-5">
              {visibleJobs.map((job, index) => (
                <JobCard
                  key={
                    (job.source || "job") +
                    "-" +
                    (job.externalId || job.jobUrl || index)
                  }
                  job={job}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <FaBriefcase className="mx-auto text-2xl text-slate-300" />

              <p className="mt-3 text-sm font-semibold text-slate-600">
                No jobs are available from this source.
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Try selecting another source.
              </p>
            </div>
          )}
        </div>
      )}

      {/* INITIAL STATE */}
      {!loading && !success && !errorMessage && (
        <div className="p-8 text-center">
          <FaSearch className="mx-auto text-2xl text-slate-300" />

          <p className="mt-3 text-sm font-semibold text-slate-600">
            Ready to discover your next opportunity?
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Click Find jobs to search for matching opportunities.
          </p>
        </div>
      )}
    </section>
  );
};

export default RecommendJobs;
