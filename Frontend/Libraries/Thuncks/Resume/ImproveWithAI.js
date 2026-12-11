import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { setRemainingCalls } from "@/Libraries/Slices/GlobalSlice";

const url = process.env.NEXT_PUBLIC_BackendURL;
const EMPTY_RESPONSE_MESSAGE =
  "AI is currently under heavy load. Please try again after some time.";
const NETWORK_ERROR_MESSAGE =
  "Unable to connect to AI services. Please try again.";
const GENERAL_ERROR_MESSAGE = "Please try again later.";
const DAILY_LIMIT_MESSAGE =
  "You've reached the daily AI usage limit. Please try again after 24 hours.";

import { getFirebaseAnalytics } from "@/Libraries/Firebase/FirebaseConfig";
import { logEvent } from "firebase/analytics";
const analytics = await getFirebaseAnalytics();

const improveWithAI = createAsyncThunk(
  "resume/improveWithAI",
  async ({ slug, type, content, fieldName }, { dispatch, rejectWithValue }) => {
    try {
      const result = await axios.post(
        `${url}/Resume/generateWithAI`,
        {
          resumeName: slug,
          type,
          content,
          fieldPath: fieldName,
        },
        { withCredentials: true },
      );

      dispatch(setRemainingCalls(result.data?.remainingCalls));
      const response = result.data?.data;
      const generatedContent = response?.generatedContent;

      if (
        typeof generatedContent !== "string" ||
        generatedContent.trim().length === 0
      ) {
        return rejectWithValue({ message: EMPTY_RESPONSE_MESSAGE });
      }

      //count the number of api calls and log it in firebase analytics
      if (result.status === 200) {
        if (analytics) {
          logEvent(analytics, "resume_generated");
          logEvent(analytics, "api_call", {
            feature: "resume_builder",
            credit_used: 1,
            status: "success",
          });
        }
      }

      return { ...response, generatedContent: generatedContent.trim() };
    } catch (error) {
      const responseData = error?.response?.data;
      if (responseData?.remainingCalls !== undefined) {
        dispatch(setRemainingCalls(responseData.remainingCalls));
      }

      if (error?.response?.status === 428) {
        return rejectWithValue({ message: DAILY_LIMIT_MESSAGE });
      }

      if (typeof responseData?.message === "string" && responseData.message.trim()) {
        return rejectWithValue({ message: responseData.message });
      }

      if (!error?.response) {
        return rejectWithValue({ message: NETWORK_ERROR_MESSAGE });
      }

      // get remainingCalls from a backend to display the remaining calls
      dispatch(setRemainingCalls(error?.response?.data?.remainingCalls));
      if (analytics) {
        logEvent(analytics, "api_call", {
          feature: "resume_builder",
          status: "failed",
        });
      }

      return rejectWithValue({ message: GENERAL_ERROR_MESSAGE });
    }
  },
);

export default improveWithAI;
