import { createSlice } from "@reduxjs/toolkit";
import LogInThunck from "@/Libraries/Thuncks/Auth/LogInThunck";

let initialState = {
  loading: false,
  errorMessage: "",
  retryAfterSeconds: 0,
  success: false,
  IsLoggIn: false,
  UserRole: null,
};

let LogInSlice = createSlice({
  name: "LoginSlice",
  initialState,
  reducers: {
    ResetLogInState: (state) => {
      state.errorMessage = null;
      state.loading = false;
      state.success = false;
    },
    //to shwo  the logout button  it mean that whena user is login
    DisplayLogout: (state, action) => {
      state.IsLoggIn = action?.payload?.IsLoggIn;
      state.UserRole = action?.payload?.Role;
    },
    //to show the login button  it means that when a user is logout
    ResetLogOutRole: (state) => {
      state.IsLoggIn = false;
      state.UserRole = null;
      state.success = false;
      //remove ther role when click ona  logout button
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(LogInThunck.pending, (state) => {
        state.errorMessage = null;
        state.retryAfterSeconds = 0;
        state.loading = true;
        state.success = false;
      })
      .addCase(LogInThunck.rejected, (state, action) => {
        state.errorMessage = action?.payload?.message || "Unable to log in. Please try again.";
        state.retryAfterSeconds = Number(action?.payload?.status) === 429
          ? action.payload.retryAfterSeconds || 60
          : 0;
        state.loading = false;
        state.success = false;
      })
      .addCase(LogInThunck.fulfilled, (state, action) => {
        state.IsLoggIn = action?.payload?.IsLoggIn;
        state.errorMessage = "";
        state.retryAfterSeconds = 0;
        state.loading = false;
        state.success = true;
        state.UserRole = action?.payload?.Role;
      });
  },
});

export let { ResetLogInState, DisplayLogout, ResetLogOutRole } =
  LogInSlice.actions;
export default LogInSlice.reducer;
