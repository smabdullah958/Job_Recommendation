let { ChatPromptTemplate } = require("@langchain/core/prompts");
let JobBatchScorePrompt = require("../../Prompts/JobScorePrompt");

let JobBatchScore = async (
  UserExperience,
  UserSkills,
  UserEducation,
  Jobs,
  LLM,
) => {
  try {
    let promptTemplate = ChatPromptTemplate.fromMessages([
      ["system", JobBatchScorePrompt],
      [
        "human",
        `Candidate Experience: {UserExperience}

Candidate Skills: {UserSkills}

Candidate Education: {UserEducation}

Jobs to Evaluate:
{Jobs}`,
      ],
    ]);

    let Chain = promptTemplate.pipe(LLM);

    console.log(
      "Batch job description lengths:",
      Jobs.map((job) => ({
        jobIndex: job.jobIndex,
        descriptionCharacters: job.jobDescription.length,
      })),
    );

    const response = await Chain.invoke({
      UserExperience,
      UserSkills,
      UserEducation,
      Jobs: JSON.stringify(Jobs),
    });

    console.log("LLM Usage:", response.usage_metadata);

    console.log("LLM Response Metadata:", response.response_metadata);

    let content = response.content;

    // Remove Markdown code fences if present
    content = content.replace(/```json|```/g, "").trim();

    let result = JSON.parse(content);

    if (!Array.isArray(result)) {
      throw new Error("Invalid batch scoring response");
    }

    return result;
  } catch (error) {
    console.log("Error in JobBatchScore:", error);
    throw error;
  }
};

module.exports = JobBatchScore;
