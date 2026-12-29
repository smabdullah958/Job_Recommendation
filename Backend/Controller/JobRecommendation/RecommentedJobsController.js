let LinkedInProvider = require("../../Services/JobRecommendation/linkedinProvider");
let IndeedProvider = require("../../Services/JobRecommendation/indeedProvider");
let Sentry = require("../../Config/sentry");

// const SendGA4WithStatus = require("../../Utilis/SendGA4WithStatus");

const {
  normalizeLinkedInJob,
  normalizeIndeedJob,
} = require("../../Services/JobRecommendation/JobNormalization");

let JobScore = require("../../Services/JobRecommendation/BatchJobScore");

let PreprocessJobDescription = require("../../Services/JobRecommendation/PreProcessJobDescription");

let RemoveDuplicateJobs = require("../../Services/JobRecommendation/RemoveDuplication");

let { IndeedJobLLm, LinkedInJobLLM } = require("../../Config/GroqConfigure");

let {
  GenerateScrapperCacheKey,
  GenerateJobRecommendationCacheKey,
} = require("../../Utilis/CacheKey");

let {
  GetScrapperCache,
  SetScrapperCache,
} = require("../../Services/Cache/ScrappingCache");

let GenerateJobsHash = require("../../Utilis/JobHash");

const {
  GetJobRecommendationCache,
  SetJobRecommendationCache,
} = require("../../Services/Cache/RecommendationCache");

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

    const CacheKey = GenerateScrapperCacheKey(Role);

    const CachedScrapper = await GetScrapperCache(CacheKey);

    let indeedJobs;
    let linkedInJobs;

    if (
      CachedScrapper &&
      Array.isArray(CachedScrapper.indeedJobs) &&
      Array.isArray(CachedScrapper.linkedInJobs)
    ) {
      console.log("Scraped Jobs Cache HIT");

      indeedJobs = CachedScrapper.indeedJobs;
      linkedInJobs = CachedScrapper.linkedInJobs;
    } else {
      console.log("Scraped Jobs Cache MISS");

      [indeedJobs, linkedInJobs] = await Promise.all([
        IndeedProvider(Role),
        LinkedInProvider(Role),
      ]);
      await SetScrapperCache(CacheKey, {
        indeedJobs,
        linkedInJobs,
      });
    }

    console.log(
      "Scraping duration:",
      ((Date.now() - scrapingStart) / 1000).toFixed(2),
      "seconds",
    );

    console.log("Indeed jobs:", indeedJobs.length);
    console.log("LinkedIn jobs:", linkedInJobs.length);

    const normalizationStart = Date.now();

    const JobsHash = GenerateJobsHash(indeedJobs, linkedInJobs);

    const RecommendationCacheKey = GenerateJobRecommendationCacheKey({
      Role,
      Experience,
      Skills,
      Education,
      JobsHash,
    });

    const CachedRecommendations = await GetJobRecommendationCache(
      RecommendationCacheKey,
    );

    if (Array.isArray(CachedRecommendations)) {
      console.log("Recommendation Cache HIT");

      console.log(
        "Total request duration:",
        ((Date.now() - totalStart) / 1000).toFixed(2),
        "seconds",
      );

      return res.status(200).json({
        jobs: CachedRecommendations,
        remainingCalls: req.remainingCalls,
      });
    }

    console.log("Recommendation Cache MISS");

    const normalizedLinkedInJobs = linkedInJobs.map(normalizeLinkedInJob);
    const normalizedIndeedJobs = indeedJobs.map(normalizeIndeedJob);

    console.log(
      "Normalization duration:",
      ((Date.now() - normalizationStart) / 1000).toFixed(2),
      "seconds",
    );

    // STEP 3: Remove duplicates independently

    const deduplicationStart = Date.now();

    const uniqueLinkedInJobs = RemoveDuplicateJobs(normalizedLinkedInJobs);
    const uniqueIndeedJobs = RemoveDuplicateJobs(normalizedIndeedJobs);

    console.log("Indeed jobs after deduplication:", uniqueIndeedJobs.length);
    console.log(
      "LinkedIn jobs after deduplication:",
      uniqueLinkedInJobs.length,
    );

    console.log(
      "Deduplication duration:",
      ((Date.now() - deduplicationStart) / 1000).toFixed(2),
      "seconds",
    );

    // STEP 4: Preprocess descriptions independently

    const preprocessedIndeedJobs = uniqueIndeedJobs.map((job) => ({
      ...job,
      jobDescription: PreprocessJobDescription(job.jobDescription)
        .jobDescription,
    }));

    const preprocessedLinkedInJobs = uniqueLinkedInJobs.map((job) => ({
      ...job,
      jobDescription: PreprocessJobDescription(job.jobDescription)
        .jobDescription,
    }));

    // STEP 5: AI scoring independently

    const scoringStart = Date.now();

    const BATCH_SIZE = 7;

    const ScoreJobsInBatches = async (jobs, llm, platform) => {
      const indexedJobs = jobs.map((job, index) => ({
        ...job,
        jobIndex: index,
      }));

      const jobBatches = [];

      for (let i = 0; i < indexedJobs.length; i += BATCH_SIZE) {
        jobBatches.push(indexedJobs.slice(i, i + BATCH_SIZE));
      }

      console.log(`${platform} total batches:`, jobBatches.length);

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
            llm,
          );

          console.log(
            `${platform} Batch ${batchIndex + 1} scoring:`,
            ((Date.now() - batchStart) / 1000).toFixed(2),
            "seconds",
          );

          return scores;
        }),
      );

      const allScores = batchResults.flat();

      if (
        allScores.length !== jobs.length ||
        new Set(allScores.map((item) => item.jobIndex)).size !== jobs.length ||
        allScores.some(
          (item) =>
            !Number.isInteger(item.jobIndex) ||
            item.jobIndex < 0 ||
            item.jobIndex >= jobs.length ||
            !Number.isFinite(item.score) ||
            item.score < 0 ||
            item.score > 100,
        )
      ) {
        throw new Error(`Invalid or incomplete ${platform} AI scoring results`);
      }

      return jobs.map((job, index) => {
        const matchedScore = allScores.find((item) => item.jobIndex === index);

        return {
          ...job,
          score: matchedScore.score,
        };
      });
    };

    // Run Indeed and LinkedIn scoring simultaneously

    const [scoredIndeedJobs, scoredLinkedInJobs] = await Promise.all([
      ScoreJobsInBatches(preprocessedIndeedJobs, IndeedJobLLm, "Indeed"),
      ScoreJobsInBatches(preprocessedLinkedInJobs, LinkedInJobLLM, "LinkedIn"),
    ]);

    console.log(
      "Total AI scoring duration:",
      ((Date.now() - scoringStart) / 1000).toFixed(2),
      "seconds",
    );

    // STEP 6: Combine already-scored jobs for final ranking

    const scoredJobs = [...scoredIndeedJobs, ...scoredLinkedInJobs];

    const topJobs = scoredJobs.sort((a, b) => b.score - a.score).slice(0, 6);

    // STEP 7: Save final recommendations in Redis

    const CacheStored = await SetJobRecommendationCache(
      RecommendationCacheKey,
      topJobs,
    );

    console.log("Recommendation Cache Stored:", CacheStored);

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
    Sentry.withScope((scope) => {
      scope.setTag("feature", "job_recommendations");
      Sentry.captureException(error);
    });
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
