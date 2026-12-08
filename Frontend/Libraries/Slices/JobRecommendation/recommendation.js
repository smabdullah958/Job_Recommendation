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
        state.response = action.payload?.jobs || [];
        state.success = true;
      })

      .addCase(recommendationThunck.rejected, (state, action) => {
        state.loading = false;
        state.error = true;
        state.response = null;
        state.success = false;

        const status =
          action.payload?.status ||
          action.payload?.statusCode ||
          action.error?.status;

        if (Number(status) === 429) {
          state.errorMessage =
            "You've reached the job recommendation limit. Please try again after 4 hours.";
        } else {
          state.errorMessage = "Something went wrong. Please try again later.";
        }
      });
  },
});

export const { resetRecommendations } = recommendationSlice.actions;

export default recommendationSlice.reducer;
