const GenerateResumeAnalysisCacheKey = ({
  UserId,
  Role,
  Experience,
  ResumeHash,
}) => {
  const normalizedRole = Role.trim().toLowerCase();
  const normalizedExperience = Experience.trim().toLowerCase();

  return [
    "resume-analysis",
    "v1",
    encodeURIComponent(String(UserId)),
    encodeURIComponent(normalizedRole),
    encodeURIComponent(normalizedExperience),
    ResumeHash,
  ].join(":");
};

const GenerateScrapperCacheKey = (Role) => {
  let jobRole = Role.trim().toLowerCase().replace(/\s+/g, " ");
  return `jobs:scraped:v1:${encodeURIComponent(jobRole)}`;
};

const crypto = require("crypto");

const GenerateJobRecommendationCacheKey = ({
  Role,
  Experience,
  Skills,
  Education,
  JobsHash,
}) => {
  const CacheData = JSON.stringify({
    version: "v1",
    role: Role.trim().toLowerCase().replace(/\s+/g, " "),
    experience: Experience.trim().toLowerCase().replace(/\s+/g, " "),
    skills: Skills,
    education: Education,
    jobsHash: JobsHash,
  });

  const Hash = crypto.createHash("sha256").update(CacheData).digest("hex");

  return `job-recommendations:v1:${Hash}`;
};

module.exports = {
  GenerateResumeAnalysisCacheKey,
  GenerateScrapperCacheKey,
  GenerateJobRecommendationCacheKey,
};
