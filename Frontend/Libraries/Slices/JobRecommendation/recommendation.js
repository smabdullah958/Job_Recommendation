import { createSlice } from "@reduxjs/toolkit";
import recommendationThunck from "@/Libraries/Thuncks/JobRecommendation/recommendationThunck";

const initialState = {
  loading: false,
  error: false,
  errorMessage: null,
  response: null,
  success: false,
};

const recommendationSlice = createSlice({
  name: "JobRecommendation",
  initialState,
  reducers: {
    resetRecommendations: () => ({ ...initialState }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(recommendationThunck.pending, (state) => {
        state.loading = true;
        state.error = false;
        state.errorMessage = null;
        state.response = null;
        state.success = false;
      })
      .addCase(recommendationThunck.fulfilled, (state, action) => {
        state.loading = false;
        state.error = false;
        state.errorMessage = null;
        state.response = action.payload?.jobs;
        state.success = true;
      })
      .addCase(recommendationThunck.rejected, (state, action) => {
        state.loading = false;
        state.error = true;
        state.errorMessage =
          action.payload?.message || "Unable to load recommended jobs.";
        state.response = null;
        state.success = false;
      });
  },
});

export const { resetRecommendations } = recommendationSlice.actions;
export default recommendationSlice.reducer;
