import { createSlice } from "@reduxjs/toolkit";
import InterviewThunck from "@/Libraries/Thuncks/Interview/InterviewThunck";

const initialState = {
  loading: false,
  error: false,
  response: "",
  success: false,
  errorMessage: null,
  ShowPopUp: false,
};

const InterviewSlice = createSlice({
  name: "Interviewslice",
  initialState,

  reducers: {
    ResetInterviewState: () => ({ ...initialState }),

    appendInterviewChunk: (state, action) => {
      state.response += action.payload;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(InterviewThunck.pending, (state) => {
        state.loading = true;
        state.error = false;
        state.response = "";
        state.success = false;
        state.errorMessage = null;
      })

      .addCase(InterviewThunck.fulfilled, (state) => {
        state.loading = false;
        state.error = false;
        state.success = true;
      })

      .addCase(InterviewThunck.rejected, (state, action) => {
        state.loading = false;
        state.error = true;
        state.success = false;
        state.errorMessage =
          action.payload?.message ||
          "The AI service is temporarily unavailable. Please try again later.";
      });
  },
});

export default InterviewSlice.reducer;

export const { ResetInterviewState, appendInterviewChunk } =
  InterviewSlice.actions;
