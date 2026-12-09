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

module.exports = { GenerateResumeAnalysisCacheKey, GenerateScrapperCacheKey };
