let LinkedInProvider = require("../../Services/JobRecommendation/linkedinProvider");
let IndeedProvider = require("../../Services/JobRecommendation/indeedProvider");

const SendGA4WithStatus = require("../../Utilis/SendGA4WithStatus");

const {
  normalizeLinkedInJob,
  normalizeIndeedJob,
} = require("../../Services/JobRecommendation/JobNormalization");

let JobScore = require("../../Services/JobRecommendation/BatchJobScore");

let PreprocessJobDescription = require("../../Services/JobRecommendation/PreProcessJobDescription");

let RemoveDuplicateJobs = require("../../Services/JobRecommendation/RemoveDuplication");

let RecommentedJobsController = async (req, res) => {
  const totalStart = Date.now();

  try {
    let Role = req.body.role;
    let Experience = req.body.experience;
    let Skills = req.body.skills;
    let Education = req.body.education;

    if (!Role || !Experience || !Skills || !Education) {
      return res.status(400).json({
        message: "Role, Experience, Skills and Education are required",
      });
    }

    // STEP 1: Scrape jobs
    const scrapingStart = Date.now();

    const [indeedJobs, linkedInJobs] = await Promise.all([
      IndeedProvider(Role),
      LinkedInProvider(Role),
    ]);

    console.log(
      "Scraping duration:",
      ((Date.now() - scrapingStart) / 1000).toFixed(2),
      "seconds",
    );

    console.log("Indeed jobs:", indeedJobs.length);
    console.log("LinkedIn jobs:", linkedInJobs.length);

    // STEP 2: Normalize jobs
    const normalizationStart = Date.now();

    const normalizedLinkedInJobs = linkedInJobs.map(normalizeLinkedInJob);
    const normalizedIndeedJobs = indeedJobs.map(normalizeIndeedJob);

    const allJobs = [...normalizedIndeedJobs, ...normalizedLinkedInJobs];

    console.log(
      "Normalization duration:",
      ((Date.now() - normalizationStart) / 1000).toFixed(2),
      "seconds",
    );

    //remove duplicaoitn ina jobs

    const deduplicationStart = Date.now();

    const uniqueJobs = RemoveDuplicateJobs(allJobs);

    console.log("Jobs before deduplication:", allJobs.length);
    console.log("Jobs after deduplication:", uniqueJobs.length);
    console.log("Duplicate jobs removed:", allJobs.length - uniqueJobs.length);

    console.log(
      "Deduplication duration:",
      ((Date.now() - deduplicationStart) / 1000).toFixed(2),
      "seconds",
    );

    //pre process the jobs descirtion
    const preprocessedJobs = uniqueJobs.map((job) => {
      const processed = PreprocessJobDescription(job.jobDescription);

      return {
        ...job,
        jobDescription: processed.jobDescription,
      };
    });

    // STEP 3: AI scoring in batches

    const scoringStart = Date.now();

    const BATCH_SIZE = 5;

    // Add indexes to preserve the original job positions
    const indexedJobs = preprocessedJobs.map((job, index) => ({
      ...job,
      jobIndex: index,
    }));

    // Divide jobs into batches of 5
    const jobBatches = [];

    for (let i = 0; i < indexedJobs.length; i += BATCH_SIZE) {
      jobBatches.push(indexedJobs.slice(i, i + BATCH_SIZE));
    }

    console.log("Total batches:", jobBatches.length);

    // Score all batches concurrently
    const batchResults = await Promise.all(
      jobBatches.map(async (batch, batchIndex) => {
        const batchStart = Date.now();

        const jobsForScoring = batch.map((job) => ({
          jobIndex: job.jobIndex,
          jobDescription: (job.jobDescription || "").slice(0, 6000),
          experienceRequired: job.experienceRequired || "Not provided",
        }));

        const scores = await JobScore(
          Experience,
          Skills,
          Education,
          jobsForScoring,
        );

        console.log(
          `Batch ${batchIndex + 1} scoring:`,
          ((Date.now() - batchStart) / 1000).toFixed(2),
          "seconds",
        );

        return scores;
      }),
    );

    // Combine results from all batches
    const allScores = batchResults.flat();

    // Validate that every job received exactly one score
    if (
      allScores.length !== preprocessedJobs.length ||
      new Set(allScores.map((item) => item.jobIndex)).size !== allJobs.length ||
      allScores.some(
        (item) =>
          !Number.isInteger(item.jobIndex) ||
          item.jobIndex < 0 ||
          item.jobIndex >= preprocessedJobs.length ||
          !Number.isFinite(item.score) ||
          item.score < 0 ||
          item.score > 100,
      )
    ) {
      throw new Error("Invalid or incomplete AI job scoring results");
    }

    // Attach the scores to their respective jobs
    const scoredJobs = preprocessedJobs.map((job, index) => {
      const matchedScore = allScores.find((item) => item.jobIndex === index);

      return {
        ...job,
        score: matchedScore.score,
      };
    });

    console.log(
      "Total AI scoring duration:",
      ((Date.now() - scoringStart) / 1000).toFixed(2),
      "seconds",
    );

    // STEP 4: Sort and return top 8
    const topJobs = scoredJobs.sort((a, b) => b.score - a.score).slice(0, 8);

    // await SendGA4WithStatus(
    //   process.env.Client_ID,
    //   "mock_interview",
    //   "success",
    //   1,
    // );

    console.log(
      "Total request duration:",
      ((Date.now() - totalStart) / 1000).toFixed(2),
      "seconds",
    );

    return res.status(200).json({
      jobs: topJobs,
      remainingCalls: req.remainingCalls,
    });
  } catch (error) {
    console.log("Error in RecommentedJobsController:", error);

    // await SendGA4WithStatus(
    //   process.env.Client_ID,
    //   "mock_interview",
    //   "failed",
    //   0,
    // );

    res.status(500).json({ message: error.message });
  }
};

module.exports = RecommentedJobsController;
