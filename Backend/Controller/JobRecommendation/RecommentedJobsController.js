let LinkedInProvider = require("../../Services/JobRecommendation/linkedinProvider");
let IndeedProvider = require("../../Services/JobRecommendation/indeedProvider");

const {
  normalizeLinkedInJob,
  normalizeIndeedJob,
} = require("../../Services/JobRecommendation/JobNormalization");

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

    return res.status(200).json({
      indeedJobs: normalizedIndeedJobs,
      linkedInJobs: normalizedLinkedInJobs,
    });
  } catch (error) {
    console.log("Error in RecommentedJobsController:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = RecommentedJobsController;
