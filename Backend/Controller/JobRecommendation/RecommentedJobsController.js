let LinkedInProvider = require("../../Services/JobRecommendation/linkedinProvider");
let IndeedProvider = require("../../Services/JobRecommendation/indeedProvider");

const SendGA4WithStatus = require("../../Utilis/SendGA4WithStatus");

const {
  normalizeLinkedInJob,
  normalizeIndeedJob,
} = require("../../Services/JobRecommendation/JobNormalization");

let JobScore = require("../../Services/JobRecommendation/JobScore");

let RecommentedJobsController = async (req, res) => {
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

    const [indeedJobs, linkedInJobs] = await Promise.all([
      IndeedProvider(Role),
      LinkedInProvider(Role),
    ]);

    // Normalize both datasets
    const normalizedLinkedInJobs = linkedInJobs.map(normalizeLinkedInJob);

    const normalizedIndeedJobs = indeedJobs.map(normalizeIndeedJob);

    // Combine both platforms
    const allJobs = [...normalizedIndeedJobs, ...normalizedLinkedInJobs];

    // Calculate scores for all jobs
    const scoredJobs = await Promise.all(
      allJobs.map(async (job) => {
        const score = await JobScore(
          Experience,
          Skills,
          Education,
          job.jobDescription,
          job.experienceRequired,
        );

        return {
          ...job,
          ...score,
        };
      }),
    );

    // Sort by highest score and select top 8
    const topJobs = scoredJobs.sort((a, b) => b.score - a.score).slice(0, 8);

    //send success aclong witha status
    await SendGA4WithStatus(
      process.env.Client_ID,
      "mock_interview",
      "success",
      1,
    );

    return res.status(200).json({
      jobs: topJobs,
      remainingCalls: req.remainingCalls,
    });
  } catch (error) {
    console.log("Error in RecommentedJobsController:", error);

    await SendGA4WithStatus(
      process.env.Client_ID,
      "mock_interview",
      "failed",
      0,
    );

    res.status(500).json({ message: error.message });
  }
};

module.exports = RecommentedJobsController;
