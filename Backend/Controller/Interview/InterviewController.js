let InterviewService = require("../../Services/Interview/InterviewService");
let SendGA4WithStatus = require("../../Utilis/SendGA4WithStatus");
let Sentry = require("../../Config/sentry");

let InterviewController = async (req, res) => {
  try {
    let { Input } = req.body;

    if (!Input) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    let SessionID = req.user.UserId;

    // Open the SSE connection
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    res.flushHeaders?.();

    const sendEvent = (data) => {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const stream = await InterviewService(Input, SessionID);

      for await (const chunk of stream) {
        const content = chunk.content;

        if (typeof content === "string" && content.length > 0) {
          sendEvent({
            type: "chunk",
            content,
          });
        }
      }

      await SendGA4WithStatus(
        process.env.Client_ID,
        "mock_interview",
        "success",
        1,
      );

      sendEvent({
        type: "done",
        remainingCalls: req.remainingCalls,
      });

      return res.end();
    } catch (err) {
      Sentry.withScope((scope) => {
        scope.setTag("feature", "interview");
        Sentry.captureException(err);
      });
      console.log("Interview streaming error:", err);

      await SendGA4WithStatus(
        process.env.Client_ID,
        "mock_interview",
        "failed",
        0,
      );

      sendEvent({
        type: "error",
        message:
          "The AI service is temporarily unavailable. Please try again later.",
      });

      return res.end();
    }
  } catch (err) {
    Sentry.withScope((scope) => {
      scope.setTag("feature", "interview");
      Sentry.captureException(err);
    });
    console.log("Interview controller error:", err);

    if (!res.headersSent) {
      return res.status(500).json({
        message:
          "The AI service is temporarily unavailable. Please try again later.",
      });
    }

    return res.end();
  }
};

module.exports = InterviewController;
