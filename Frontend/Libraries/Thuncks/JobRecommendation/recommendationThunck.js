import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { setRemainingCalls } from "@/Libraries/Slices/GlobalSlice";
import { getFirebaseAnalytics } from "@/Libraries/Firebase/FirebaseConfig";
import { logEvent } from "firebase/analytics";

const url = process.env.NEXT_PUBLIC_BackendURL;

const analytics = await getFirebaseAnalytics();

const recommendationThunck = createAsyncThunk(
  "JobRecommendation/recommendation",
  async (
    { role, experience, skills, education },
    { dispatch, rejectWithValue },
  ) => {
    try {
      const result = await axios.post(
        url + "/ResumeAnalyzer/RecommentedJobs",
        { role, experience, skills, education },
        { withCredentials: true },
      );

      if (result.data?.remainingCalls !== undefined) {
        dispatch(setRemainingCalls(result.data?.remainingCalls));
      }

      if (result.status === 200) {
        if (analytics) {
          logEvent(analytics, "ats_score_generated");
          logEvent(analytics, "api_call", {
            feature: "ats_analyzer",
            credit_used: 1,
            status: "success",
          });
        }
      }

      return result.data;
    } catch (error) {
      const responseData = error?.response?.data;

      if (responseData?.remainingCalls !== undefined) {
        dispatch(setRemainingCalls(responseData.remainingCalls));
      }

      if (analytics) {
        logEvent(analytics, "api_call", {
          feature: "ats_analyzer",
          status: "failed",
        });
      }

      return rejectWithValue(
        responseData || { message: "Unable to load recommended jobs." },
      );
    }
  },
);

export default recommendationThunck;
