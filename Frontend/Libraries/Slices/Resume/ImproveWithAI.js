import { createSlice } from "@reduxjs/toolkit";
import improveWithAI from "@/Libraries/Thuncks/Resume/ImproveWithAI";

const initialState = {
  loading: false,
  activeFieldName: null,
  error: null,
  response: null,
  success: false,
};

const ImproveWithAISlice = createSlice({
  name: "ImproveWithAI",
  initialState,
  reducers: {
    resetImproveWithAI: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(improveWithAI.pending, (state, action) => {
        state.loading = true;
        state.activeFieldName = action.meta.arg.fieldName;
        state.error = null;
        state.response = null;
        state.success = false;
      })
      .addCase(improveWithAI.fulfilled, (state, action) => {
        state.loading = false;
        state.activeFieldName = null;
        state.error = null;
        state.response = action.payload || null;
        state.success = true;
      })
      .addCase(improveWithAI.rejected, (state, action) => {
        state.loading = false;
        state.activeFieldName = null;
        state.error = action.payload?.message || action.error?.message;
        state.response = null;
        state.success = false;
      });
  },
});

export const { resetImproveWithAI } = ImproveWithAISlice.actions;
export default ImproveWithAISlice.reducer;
