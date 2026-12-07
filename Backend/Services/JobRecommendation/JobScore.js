let { ChatPromptTemplate } = require("@langchain/core/prompts");
let llm = require("../../Config/GroqConfigure");
let JobScorePrompt = require("../../Prompts/JobScorePrompt");

let JobScore = async (
  UserExperience,
  UserSkills,
  UserEducation,
  JobDescription,
  JobExperience,
) => {
  try {
    let promptTemplate = ChatPromptTemplate.fromMessages([
      ["system", JobScorePrompt],
      [
        "human",
        `Candidate Experience: {UserExperience}
Candidate Skills: {UserSkills}
Candidate Education: {UserEducation}

Job Description: {JobDescription}
Job Experience: {JobExperience}`,
      ],
    ]);

    //create chain
    let Chain = promptTemplate.pipe(llm);
    const response = await Chain.invoke({
      UserExperience,
      UserSkills,
      UserEducation,
      JobDescription,
      JobExperience: JobExperience || "Not provided",
    });

    console.log("so the soce ois ", response.content);

    return JSON.parse(response.content);
  } catch (error) {
    console.log("Error in JobScore:", error);
    return new Error("Error in JobScore: " + error.message);
  }
};

module.exports = JobScore;
