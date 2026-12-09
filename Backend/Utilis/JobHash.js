const crypto = require("crypto");

const GenerateJobsHash = (indeedJobs, linkedInJobs) => {
  const JobsData = JSON.stringify({
    indeedJobs,
    linkedInJobs,
  });

  return crypto.createHash("sha256").update(JobsData).digest("hex");
};

module.exports = GenerateJobsHash;
