const GenerateWithAIService = require("../../Services/GenerateWithAI/GenerateWithAIService");

let SendGA4WithStatus = require("../../Utilis/SendGA4WithStatus");
let Sentry = require("../../Config/sentry");

// validet the type
const supportedTypes = [
  "summary",
  "project_description",
  "experience_description",
];

// validae the field path
const isFieldPathValidForType = (type, fieldPath) => {
  const patterns = {
    summary: /^(summary|Summary)$/,
    project_description: /^(projects|Projects)\.\d+\.description$/,
    experience_description:
      /^(experience|Experience)\.\d+\.(description|Description)$/,
  };

  return patterns[type]?.test(fieldPath) ?? false;
};

const GenerateWithAIController = async (req, res) => {
  const { resumeName, type, content, fieldPath } = req.body || {};

  if (
    typeof resumeName !== "string" ||
    !resumeName.trim() ||
    typeof type !== "string" ||
    typeof content !== "string" ||
    !content.trim() ||
    typeof fieldPath !== "string" ||
    !fieldPath.trim()
  ) {
    return res.status(400).json({
      message: "resumeName, type, content, and fieldPath are required",
    });
  }

  if (!supportedTypes.includes(type)) {
    return res.status(400).json({
      success: false,
      message:
        "type must be summary, project_description, or experience_description",
    });
  }

  if (!isFieldPathValidForType(type, fieldPath.trim())) {
    return res.status(400).json({
      success: false,
      message:
        "fieldPath must identify the summary, a project description, or an experience description matching type",
    });
  }

  try {
    const generatedContent = await GenerateWithAIService({
      resumeName,
      type,
      content,
      fieldPath,
    });

    await SendGA4WithStatus(
      process.env.Client_ID,
      "mock_interview",
      "success",
      1,
    );

    return res.status(200).json({
      success: true,
      message: "Content generated successfully",
      data: {
        resumeName,
        type,
        content,
        generatedContent,
        fieldPath,
      },
      remainingCalls: req.remainingCalls,
    });
  } catch (error) {
    Sentry.withScope((scope) => {
      scope.setTag("feature", "resume_generation");
      Sentry.captureException(error);
    });
    console.error("Generate with AI error:", error);

    await SendGA4WithStatus(
      process.env.Client_ID,
      "mock_interview",
      "failed",
      0,
    );

    const emptyResponse =
      error?.message === "The AI model returned an empty response";
    return res.status(emptyResponse ? 502 : 500).json({
      success: false,
      message: emptyResponse
        ? "The AI returned an empty response. Please try again."
        : "The AI service is temporarily unavailable. Please try again later.",
    });
  }
};

module.exports = GenerateWithAIController;
