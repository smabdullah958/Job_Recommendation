const crypto = require("crypto");

const GenerateResumeHash = (resumeText) => {
  const normalizedText = resumeText
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  return crypto.createHash("sha256").update(normalizedText).digest("hex");
};

module.exports = GenerateResumeHash;
