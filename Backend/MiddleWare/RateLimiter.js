let { rateLimit } = require("express-rate-limit");

const LoginRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  limit: 10, // 10 attempts per IP
  standardHeaders: "draft-8",
  legacyHeaders: false,

  // Successful logins won't consume the quota
  skipSuccessfulRequests: true,

  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many login attempts.",
      retryAfterSeconds: 60,
    });
  },
});

module.exports = LoginRateLimiter;
