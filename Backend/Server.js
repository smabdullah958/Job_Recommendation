require("dotenv").config();
let Sentry = require("./Config/sentry");
let express = require("express");
const app = express();
let cookieParser = require("cookie-parser");
const PORT = process.env.PortNo;
let cors = require("cors");
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.Frontend,
    credentials: true,
  }),
);

let ConnectDB = require("./Config/db");
let AuthRoute = require("./Routes/Auth");
let ResumeRoute = require("./Routes/ResumeRoute");
let InterviewRoute = require("./Routes/InterviewRoute");
let AnalyzerRoute = require("./Routes/AnalyzerRoute");
let NotiicationRoute = require("./Routes/NotificationRoute");
let UserAnalyticsRoute = require("./Routes/UserAnalytics"); //to analysis a user activity
let FeatureAnalyticsRoute = require("./Routes/FeatureAnalytics"); //to analysis a feature
let AIUsageAnalyticsRoutes = require("./Routes/AIUsageAnalyticsRoutes"); //to analyze the ai usage
let UserWeeklyNotification = require("./Routes/UserWeeklyNotification"); //user weekly notifioncaitno for analtyics
let UserMonthlyNotification = require("./Routes/UserMonthlyNotification");
let { ConnectRedis } = require("./Config/redis");

require("./Utilis/NotificationCron"); //now cron job

ConnectDB();

app.use("/Auth", AuthRoute);
app.use("/Resume", ResumeRoute);
app.use("/AiInterviews", InterviewRoute);
app.use("/ResumeAnalyzer", AnalyzerRoute);
app.use("/NotiicationRoute", NotiicationRoute);
app.use("/Analytics", UserAnalyticsRoute);
app.use("/Feature", FeatureAnalyticsRoute);
app.use("/AI", AIUsageAnalyticsRoutes);
app.use("/UserAnaltics", UserWeeklyNotification);
app.use("/UserAnalytic", UserMonthlyNotification);
app.get("/sentry-test", (req, res, next) => {
  next(new Error("AI Career Assistant Backend Sentry Test"));
});

// Keep this after routes so Sentry can capture errors passed through Express.
Sentry.setupExpressErrorHandler(app);

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error("Unhandled request error:", error);
  res.status(500).json({ message: "Internal server error" });
});

const StartServer = async () => {
  try {
    await ConnectRedis();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup error:", error);
    process.exit(1);
  }
};
StartServer();
