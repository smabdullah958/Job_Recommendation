import { configureStore } from "@reduxjs/toolkit";

//for a Auth
import SignUpSlice from "@/Libraries/Slices/Auth/SignUpSlice";
import LogInSlice from "@/Libraries/Slices/Auth/LogInSlice";
import LogOutSlice from "@/Libraries/Slices/Auth/LogOutSlice";
import GoogleSlice from "@/Libraries/Slices/Auth/CreateAccountGoogleSlice";
import LogInWithGoogleSlice from "@/Libraries/Slices/Auth/LogInWithGoogle";

// for generating resume
import ResumeSlice from "@/Libraries/Slices/Resume/ResumeSlice";
import ImproveWithAISlice from "@/Libraries/Slices/Resume/ImproveWithAI";

//for interivew
import InterviewSlice from "@/Libraries/Slices/Interview/InterviewSlice";

// for Analyze resume
import AnalyzeSlice from "@/Libraries/Slices/Analyzer/AnalyzerSlice";

// job recommendation
import recommendationSlice from "@/Libraries/Slices/JobRecommendation/recommendation";

//get in app notificaiton
import GetNotification from "@/Libraries/Slices/Notification/GetNotification";
import UnreadNotification from "@/Libraries/Slices/Notification/UnreadNotification";

//to get and reset the remaining api call
import GlobalSlice from "@/Libraries/Slices/GlobalSlice";

//for analytics
import UserAnalyticsSlice from "@/Libraries/Slices/UserAnalytics/UserAnalytics";
import FeatureAnalyticsSlice from "@/Libraries/Slices/UserAnalytics/FeatureAnalytics";
import AIUsageSlice from "@/Libraries/Slices/UserAnalytics/AiUsage";

//get the user notifiocant dtail by id  and th si weekly
import UserWeeklyNotificationById from "@/Libraries/Slices/Notification/UserWeeklyNotificationById";
import UserMonthlyNotificationById from "@/Libraries/Slices/Notification/UserMonthlyNotificationById";

export let store = configureStore({
  devTools: process.env.NODE_ENV !== "production",
  reducer: {
    SignUpSlice,
    LogInSlice,
    LogOutSlice,
    GoogleSlice, //creat acount through a google brtohe r
    LogInWithGoogleSlice, //login witha google
    ResumeSlice,
    recommendation: recommendationSlice,
    ImproveWithAISlice,
    InterviewSlice,
    AnalyzeSlice,
    GlobalSlice,
    GetNotification,
    UnreadNotification,
    UserAnalyticsSlice,
    FeatureAnalyticsSlice,
    AIUsageSlice,
    UserWeeklyNotificationById,
    UserMonthlyNotificationById,
  },
});
