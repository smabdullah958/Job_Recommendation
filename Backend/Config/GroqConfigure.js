require("dotenv").config();

const { ChatGroq } = require("@langchain/groq");

const InterviewLLM = new ChatGroq({
  model: "openai/gpt-oss-120b",
  apiKey: process.env.Groq_Second_API,
  temperature: 0,
  maxTokens: 10000,
  reasoningEffort: "medium",
});

const ResumeAnalyzerLLM = new ChatGroq({
  model: "openai/gpt-oss-120b",
  apiKey: process.env.Groq_Third_API,
  temperature: 0,
  maxTokens: 10000,
  reasoningEffort: "medium",
});

const IndeedJobLLm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  apiKey: process.env.Groq_Fourth_API,
  temperature: 0,
  maxTokens: 10000,
  reasoningEffort: "medium",
});

const LinkedInJobLLM = new ChatGroq({
  model: "openai/gpt-oss-120b",
  apiKey: process.env.Groq_First_API,
  temperature: 0,
  maxTokens: 10000,
  reasoningEffort: "medium",
});

module.exports = {
  IndeedJobLLm,
  LinkedInJobLLM,
  InterviewLLM,
  ResumeAnalyzerLLM,
};
