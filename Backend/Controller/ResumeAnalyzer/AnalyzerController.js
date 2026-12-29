const PDFTextExtractor = require("../../Services/Analyzer/PDFTextExtractor");
const chain = require("../../Services/Analyzer/ResumeAnalyzer");

const SendGA4WithStatus = require("../../Utilis/SendGA4WithStatus");
const Sentry = require("../../Config/sentry");

let GenerateResumeHash = require("../../Utilis/ResumeHash");

let { GenerateResumeAnalysisCacheKey } = require("../../Utilis/CacheKey");

const {
  GetResumeAnalysisCache,
  SetResumeAnalysisCache,
} = require("../../Services/Cache/ResumeAnalysisCache");

let AnalyzerController = async (req, res) => {
  try {
    let { Experience, Role } = req.body;

    console.log(Experience, Role);

    if (!req.file || !Experience || !Role) {
      return res.status(400).json({ message: "All the fields are required" });
    }

    //only 3mb file is need
    if (req.file.size > 3 * 1024 * 1024) {
      return res.status(400).json({
        message: "file is to much large less than 3mb file is alloweed",
      });
    }

    //pdf text extractor
    let {
      text: ResumeText,
      hasReadableText,
      pageCount,
    } = await PDFTextExtractor(req.file.buffer);

    console.log(ResumeText, pageCount);

    // Validate page count.
    if (pageCount > 5) {
      return res.status(400).json({
        message: "Only PDF files with a maximum of 5 pages are accepted.",
      });
    }

    //if pdf has no text
    if (!hasReadableText) {
      return res.status(400).json({
        message:
          "This PDF has no readable text and may be image-based or scanned. Only text-based PDFs are allowed.",
      });
    }

    const ResumeHash = GenerateResumeHash(ResumeText);
    const CacheKey = GenerateResumeAnalysisCacheKey({
      UserId: req.user.UserId,
      Role,
      Experience,
      ResumeHash,
    });

    const CachedAnalysis = await GetResumeAnalysisCache(CacheKey);

    if (CachedAnalysis) {
      console.log("Resume analysis cache HIT");

      //send success aclong witha status
      await SendGA4WithStatus(
        process.env.Client_ID,
        "mock_interview",
        "success",
        1,
      );

      res.write(
        `event: complete\ndata: ${JSON.stringify({
          message: "all field are present",
          result: CachedAnalysis,
          remainingCalls: req.remainingCalls,
        })}\n\n`,
      );

      return res.end();
    }

    console.log("Resume analysis cache MISS");

    // Start streaming only after validation succeeds.
    res.status(200);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    //main ai/langchain
    let result = await chain(ResumeText, Role, Experience, (chunk) => {
      res.write(`event: chunk\ndata: ${JSON.stringify({ chunk })}\n\n`);
    });

    console.log(result);

    // Save the complete analysis response in the cache
    await SetResumeAnalysisCache(CacheKey, result);

    //send success aclong witha status
    await SendGA4WithStatus(
      process.env.Client_ID,
      "mock_interview",
      "success",
      1,
    );

    // Send the complete parsed result after all chunks have been received.
    res.write(
      `event: complete\ndata: ${JSON.stringify({
        message: "all field are present",
        result,
        remainingCalls: req.remainingCalls,
      })}\n\n`,
    );

    return res.end();
  } catch (err) {
    Sentry.withScope((scope) => {
      scope.setTag("feature", "resume_analyzer");
      Sentry.captureException(err);
    });
    console.log("internal error", err);

    await SendGA4WithStatus(
      process.env.Client_ID,
      "mock_interview",
      "failed",
      0,
    );

    if (res.headersSent) {
      res.write(
        `event: error\ndata: ${JSON.stringify({
          message: "interal errro",
        })}\n\n`,
      );

      return res.end();
    }
    return res.status(500).json({
      message:
        "The AI service is temporarily unavailable. Please try again later.",
    });
  }
};

module.exports = AnalyzerController;
