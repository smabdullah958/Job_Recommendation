const extractExperience = (description = "") => {
  const patterns = [
    /\b\d+\s*[-–to]+\s*\d+\s*\+?\s*years?\b/i,
    /\b\d+\s*\+\s*years?\b/i,
    /\bminimum\s+of\s+\d+\s+years?\b/i,
    /\bat\s+least\s+\d+\s+years?\b/i,
    /\b\d+\s+years?\s+of\s+experience\b/i,
  ];

  for (const pattern of patterns) {
    const match = description.match(pattern);
    if (match) return match[0];
  }

  return null;
};

const extractSalary = (description = "") => {
  const patterns = [
    /(?:salary|pay|salary bracket|salary range)\s*[:-]?\s*(?:PKR|Rs\.?|USD|\$)?\s*[\d,]+\s*(?:-|–|to)\s*(?:PKR|Rs\.?|USD|\$)?\s*[\d,]+(?:\s*(?:per month|\/month|a month|per year|\/year))?/i,
    /(?:PKR|Rs\.?)\s*[\d,]+(?:\s*(?:-|–|to)\s*(?:PKR|Rs\.?)?\s*[\d,]+)?\s*(?:per month|\/month|a month|per year|\/year)/i,
  ];

  for (const pattern of patterns) {
    const match = description.match(pattern);
    if (match) return match[0].trim();
  }

  return null;
};

const normalizeLinkedInJob = (job) => {
  const description =
    job.descriptionText || job.descriptionHtml?.replace(/<[^>]*>/g, " ") || "";

  return {
    source: "LinkedIn",
    externalId: job.id || null,
    title: job.title || null,
    companyName: job.companyName || null,
    salary: job.salary || extractSalary(description),
    location: job.location || null,
    jobDescription: description,
    seniorityLevel:
      job.seniorityLevel && job.seniorityLevel !== "Not Applicable"
        ? job.seniorityLevel
        : null,
    experienceRequired: extractExperience(description),
    employmentType: job.employmentType || null,
    jobUrl: job.link || null,
    postedAt: job.postedAt || null,
  };
};

const normalizeIndeedJob = (job) => {
  const description =
    job.descriptionText || job.descriptionHtml?.replace(/<[^>]*>/g, " ") || "";

  return {
    source: "Indeed",
    externalId: job.id || null,
    title: job.title || null,
    companyName: job.companyName || null,
    salary: job.salaryText || extractSalary(description),
    location: job.location || null,
    jobDescription: description,
    seniorityLevel: null,
    experienceRequired: extractExperience(description),
    employmentType: Array.isArray(job.jobTypes)
      ? job.jobTypes.join(", ")
      : job.jobTypes || null,
    jobUrl: job.url || null,
    postedAt: job.postedAt || null,
  };
};

module.exports = { normalizeLinkedInJob, normalizeIndeedJob };
