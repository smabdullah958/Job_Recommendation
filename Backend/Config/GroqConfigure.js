let { ChatGroq } = require("@langchain/groq");
require("dotenv").config();

let llm;

try {
  const FirstLLM = new ChatGroq({
    model: "openai/gpt-oss-20b",
    apiKey: process.env.Groq_First_API,
    temperature: 0,
    maxTokens: 10000,
  });

  const SecondLLM = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: process.env.Groq_Second_API,
    temperature: 0,
    maxTokens: 10000,
  });

  const ThirdLLM = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: process.env.Groq_Third_API,
    temperature: 0,
    maxTokens: 10000,
  });

  const FourthLLM = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: process.env.Groq_Fourth_API,
    temperature: 0,
    maxTokens: 10000,
  });

  const FifthLLM = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: process.env.Groq_Fifth_API,
    temperature: 0,
    maxTokens: 10000,
  });

  llm = FirstLLM.withFallbacks({
    fallbacks: [SecondLLM, ThirdLLM, FourthLLM, FifthLLM],
  });
} catch (err) {
  console.log("internal error", err);
}

module.exports = llm;
