
const NormalizeText = (value = "") => {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ");
};

const RemoveDuplicateJobs = (jobs = []) => {
  const uniqueJobs = [];
  const seenJobs = new Set();

  for (const job of jobs) {
    const title = NormalizeText(job.jobTitle);
    const company = NormalizeText(job.companyName);
    const location = NormalizeText(job.location);

    // Keep jobs if essential information is missing.
    if (!title || !company) {
      uniqueJobs.push(job);
      continue;
    }

    const uniqueKey = `${title}|${company}|${location}`;

    if (seenJobs.has(uniqueKey)) {
      continue;
    }

    seenJobs.add(uniqueKey);
    uniqueJobs.push(job);
  }

  return uniqueJobs;
};

module.exports = RemoveDuplicateJobs;
