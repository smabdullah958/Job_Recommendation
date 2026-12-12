const { ChatPromptTemplate } = require("@langchain/core/prompts");
const { ResumeAnalyzerLLM: llm } = require("../../Config/GroqConfigure");
const prompts = require("../../Prompts/GenerateWithAI");

const MAX_CHARACTERS = {
  summary: 1999,
  project_description: 999,
  experience_description: 999,
};

const getResponseText = (content) => {
  if (typeof content === "string") return content;

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (typeof part?.text === "string") return part.text;
        return "";
      })
      .join("");
  }

  if (typeof content?.output_text === "string") return content.output_text;
  if (typeof content?.text === "string") return content.text;

  return "";
};

const normalizeGeneratedText = (text) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, " ")
    .replace(/[\u200b-\u200d\u2060\ufeff]/g, "")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[\u2018-\u201b]/g, "'")
    .replace(/[\u201c-\u201f]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/\u2022/g, "-")
    // eslint-disable-next-line no-control-regex
    .replace(/[^\x00-\u00ff]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .trim();

const GenerateWithAIService = async ({
  resumeName,
  type,
  content,
  fieldPath,
}) => {
  const prompt = prompts[type];
  const maxCharacters = MAX_CHARACTERS[type];

  if (!prompt || !maxCharacters) {
    throw new Error("Unsupported content type");
  }

  if (!llm) {
    throw new Error("Groq model is not configured");
  }

  // Keep the service interface ready for caller context without persisting or
  // applying generated text to a resume record.
  void resumeName;
  void fieldPath;

  const promptTemplate = ChatPromptTemplate.fromMessages([
    ["system", prompt],
    ["human", "Rewrite this existing content:\n\n{content}"],
  ]);

  const chain = promptTemplate.pipe(llm);
  const response = await chain.invoke({ content });
  const generatedContent = normalizeGeneratedText(
    getResponseText(response?.content),
  );

  if (!generatedContent) {
    throw new Error("The AI model returned an empty response");
  }

  return generatedContent.slice(0, maxCharacters).trimEnd();
};

module.exports = GenerateWithAIService;
