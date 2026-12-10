//to show the credtis when a user is signup
import { setRemainingCalls } from "@/Libraries/Slices/GlobalSlice";
import { DisplayLogout } from "@/Libraries/Slices/Auth/LogInSlice";

import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
let url = process.env.NEXT_PUBLIC_BackendURL;
import { RegisterFCM } from "@/Libraries/Firebase/RegisterFCM";
import { RegisterServiceWorker } from "@/Libraries/Firebase/RegisterServiceWorker";
import getDeviceType from "@/Component/getDeviceType";
const deviceType = getDeviceType();

import { FirebaseAuthenticatedUser } from "@/Libraries/Firebase/FirebaseAuthendicateUser";

let GoogleThunck = createAsyncThunk(
  "GoogleThunck",
  async (Data, { dispatch, rejectWithValue }) => {
    try {
      let result = await axios.post(
        `${url}/Auth/CreateAccountThroughGoogle`,
        { ...Data, deviceType },
        {
          withCredentials: true,
        },
      );
      dispatch(
        //to show a logout button when a user is signup
        DisplayLogout({
          IsLoggIn: result.data?.IsLoggIn,
          Role: result.data.Role,
        }),
      );
      dispatch(setRemainingCalls(result?.data?.remainingCalls));

      if (result.status === 200) {
        // Firebase Analytics
        await FirebaseAuthenticatedUser(
          result.data?.UserId,
          "google",
          "sign_up",
        );

        const registration = await RegisterServiceWorker();

        if (registration) {
          await RegisterFCM(registration);
        }
      }
      return result.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  },
);

export default GoogleThunck;
