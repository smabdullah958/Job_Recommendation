"use client";

import { useDispatch, useSelector } from "react-redux";
import {
  FaBriefcase,
  FaBuilding,
  FaExternalLinkAlt,
  FaMapMarkerAlt,
  FaRegClock,
} from "react-icons/fa";
import ButtonLoader from "@/Component/Loader/ButtonLoader";
import recommendationThunck from "@/Libraries/Thuncks/JobRecommendation/recommendationThunck";
import Image from "next/image";

const displayValue = (value) =>
  typeof value === "string" && value.trim() ? value : "Not provided";

const formatPostedDate = (value) => {
  if (!value) return "Not provided";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
  }).format(date);
};

const getCompanyInitials = (companyName) =>
  displayValue(companyName)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

// AI Job Match Score
const JobMatchScore = ({ score }) => {
  const numericScore = Number(score);

  const validScore = Number.isFinite(numericScore)
    ? Math.min(100, Math.max(0, numericScore))
    : 0;

  const getScoreColor = () => {
    if (validScore < 30) return "bg-red-500";
    if (validScore < 50) return "bg-orange-500";
    if (validScore < 70) return "bg-yellow-500";
    if (validScore < 85) return "bg-blue-500";
    return "bg-green-500";
  };

  const getTextColor = () => {
    if (validScore < 30) return "text-red-600";
    if (validScore < 50) return "text-orange-600";
    if (validScore < 70) return "text-yellow-600";
    if (validScore < 85) return "text-blue-600";
    return "text-green-600";
  };

  return (
    <div className="mt-5">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-700">
          AI Match Score
        </span>

        <span className={`text-sm font-bold ${getTextColor()}`}>
          {validScore}%
        </span>
      </div>

      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-label="AI job match score"
        aria-valuenow={validScore}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${getScoreColor()}`}
          style={{ width: `${validScore}%` }}
        />
      </div>
    </div>
  );
};

// Individual Job Card
const JobCard = ({ job }) => {
  const companyName = displayValue(job.companyName);
  const logoUrl = job.companyLogo || job.companyImage || job.logoUrl;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-4">
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt={companyName + " logo"}
            width={48}
            height={48}
            className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-contain"
          />
        ) : (
          <div
            aria-label={companyName + " logo unavailable"}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-sm font-black text-indigo-700"
          >
            {companyName === "Not provided" ? (
              <FaBuilding aria-hidden="true" />
            ) : (
              getCompanyInitials(companyName)
            )}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold text-slate-900">
            {displayValue(job.title)}
          </h3>

          <p className="mt-1 font-semibold text-indigo-700">{companyName}</p>
        </div>

        {job.jobUrl && (
          <a
            href={job.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              "Open " + displayValue(job.title) + " at " + companyName
            }
            className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
          >
            <FaExternalLinkAlt aria-hidden="true" />
          </a>
        )}
      </div>

      <dl className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
        <div className="flex gap-2">
          <dt className="flex items-center gap-2 font-semibold text-slate-700">
            <FaBriefcase aria-hidden="true" /> Salary:
          </dt>
          <dd>{displayValue(job.salary)}</dd>
        </div>

        <div className="flex gap-2">
          <dt className="flex items-center gap-2 font-semibold text-slate-700">
            <FaMapMarkerAlt aria-hidden="true" /> Location:
          </dt>
          <dd>{displayValue(job.location)}</dd>
        </div>

        <div className="flex gap-2">
          <dt className="font-semibold text-slate-700">Job type:</dt>
          <dd>{displayValue(job.employmentType)}</dd>
        </div>

        <div className="flex gap-2">
          <dt className="flex items-center gap-2 font-semibold text-slate-700">
            <FaRegClock aria-hidden="true" /> Posted:
          </dt>
          <dd>{formatPostedDate(job.postedAt)}</dd>
        </div>

        <div className="flex gap-2">
          <dt className="font-semibold text-slate-700">Experience:</dt>
          <dd>{displayValue(job.experienceRequired)}</dd>
        </div>

        <div className="flex gap-2">
          <dt className="font-semibold text-slate-700">Seniority:</dt>
          <dd>{displayValue(job.seniorityLevel)}</dd>
        </div>

        <div className="flex gap-2">
          <dt className="font-semibold text-slate-700">Source:</dt>
          <dd>{displayValue(job.source)}</dd>
        </div>
      </dl>

      {/* AI Matching Progress Bar */}
      <JobMatchScore score={job.score} />
    </article>
  );
};

// Recommended Jobs Section
const JobSourceSection = ({ title, jobs }) => (
  <section className="mt-6">
    <h3 className="mb-3 text-lg font-bold text-slate-800">{title}</h3>

    {jobs.length ? (
      <div className="grid gap-4">
        {jobs.map((job, index) => (
          <JobCard
            key={(job.externalId || job.jobUrl || title) + "-" + index}
            job={job}
          />
        ))}
      </div>
    ) : (
      <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
        No recommended jobs were found for this profile.
      </p>
    )}
  </section>
);

// Main Component
const RecommendJobs = ({ role, experience, skills, Education }) => {
  const dispatch = useDispatch();

  const { loading, errorMessage, response, success } = useSelector(
    (state) => state.recommendation,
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

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={handleRecommendJobs}
        disabled={loading}
        className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? <ButtonLoader /> : "Recommend Jobs"}
      </button>

      {errorMessage && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}

      {/* Combined Top 8 Recommended Jobs */}
      {success && response && (
        <div className="mt-5">
          <JobSourceSection
            title="Top 8 Recommended Jobs"
            jobs={Array.isArray(response.jobs) ? response.jobs : []}
          />
        </div>
      )}
    </div>
  );
};

export default RecommendJobs;
