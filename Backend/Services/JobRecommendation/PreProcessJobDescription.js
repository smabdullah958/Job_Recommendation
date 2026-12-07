const PreprocessJobDescription = (description) => {
  if (!description || typeof description !== "string") {
    return {
      jobDescription: "",
      originalLength: 0,
      processedLength: 0,
    };
  }

  const cleanedDescription = description
    .replace(/<[^>]*>/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    jobDescription: cleanedDescription,
    originalLength: description.length,
    processedLength: cleanedDescription.length,
  };
};

module.exports = PreprocessJobDescription;