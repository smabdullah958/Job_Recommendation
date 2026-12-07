import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { setRemainingCalls } from "@/Libraries/Slices/GlobalSlice";

const url = process.env.NEXT_PUBLIC_BackendURL;

const recommendationThunck = createAsyncThunk(
  "JobRecommendation/recommendation",
  async ({ role, experience, skills, education }, { dispatch, rejectWithValue }) => {
    try {
      const result = await axios.post(
        url + "/ResumeAnalyzer/RecommentedJobs",
        { role, experience, skills, education },
        { withCredentials: true },
      );

      if (result.data?.remainingCalls !== undefined) {
        dispatch(setRemainingCalls(result.data.remainingCalls));
      }

      return result.data;
    } catch (error) {
      const responseData = error?.response?.data;

      if (responseData?.remainingCalls !== undefined) {
        dispatch(setRemainingCalls(responseData.remainingCalls));
      }

      return rejectWithValue(
        responseData || { message: "Unable to load recommended jobs." },
      );
    }
  },
);

export default recommendationThunck;
