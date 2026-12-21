"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import LogInThunck from "@/Libraries/Thuncks/Auth/LogInThunck";
import { ResetLogInState } from "@/Libraries/Slices/Auth/LogInSlice";
import ButtonLoader from "../Loader/ButtonLoader";
import LoginWithGoogle from "../Buttons/LoginWithGoogle";
import toast from "react-hot-toast";
import { ResetState } from "@/Libraries/Slices/Auth/LogInWithGoogle"; //this si used to reset the state of a login with google
import { FiX } from "react-icons/fi";
const LoginForm = ({ HideForm }) => {
  let dispatch = useDispatch();
  let router = useRouter();

  let { loading, errorMessage, retryAfterSeconds, UserRole } = useSelector(
    (state) => state.LogInSlice, //LogInSlice is come from a store
  );

  let [Field, SetField] = useState({
    Email: "",
    Password: "",
  });
  let [secondsRemaining, SetSecondsRemaining] = useState(0);

  useEffect(() => {
    SetSecondsRemaining(retryAfterSeconds);
  }, [retryAfterSeconds]);

  useEffect(() => {
    if (secondsRemaining <= 0) return;
    const timer = setInterval(() => {
      SetSecondsRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsRemaining > 0]);
  let FormFunction = (e) => {
    SetField((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  //disable button when  loading or a name or a email or a password is not
  let DisableButton =
    loading || !Field.Email || !Field.Password || secondsRemaining > 0;

  let LogInFunction = async (Data) => {
    let result = await dispatch(LogInThunck(Data));

    //navigation
    const Role = result?.payload?.Role;

    if (
      Role === "Admin" ||
      Role === "SuperAdmin" ||
      UserRole === "Admin" ||
      UserRole === "SuperAdmin"
    ) {
      HideForm();
      router.push("/AdminDashboard");

      return;
    }
    if (Role === "User" || UserRole === "User") {
      HideForm();
      router.push("/");
    }
  };

  useEffect(() => {
    if (
      errorMessage ===
      "This account was created with Google. Please sign in with Google"
    ) {
      toast.error(errorMessage);
    }
  }, [errorMessage]);

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-[#1C2421]/55 p-4 sm:p-6">
      <div className="relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-3xl border border-[#E7E9E2] bg-[#FAF9F6] p-6 shadow-[0_24px_80px_rgba(16,28,22,.28)] sm:p-8">
        {/* Heading */}
        <div className="flex">
          <button
            onClick={() => {
              HideForm();
              dispatch(ResetLogInState());
              dispatch(ResetState());
            }}
            aria-label="Close login dialog"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#EAF0E9] text-[#315C50] transition-colors hover:bg-[#DCE7DC]"
          >
            <FiX size={19} />
          </button>
          <h2 className="mb-2 w-full text-center text-2xl font-semibold tracking-tight text-[#1C2421] sm:text-3xl">
            Welcome Back
          </h2>
        </div>
        <p className="mb-7 text-center text-sm text-[#77817A] sm:mb-8">
          Login to your account
        </p>

        {/* Form */}
        <form className="flex flex-col gap-5">
          {errorMessage &&
            (retryAfterSeconds <= 0 || secondsRemaining > 0) &&
            errorMessage !==
              "This account was created with Google. Please sign in with Google" && (
              <p className="text-red-500 text-sm mt-3 text-center">
                {retryAfterSeconds > 0 ? (
                  <>
                    Too many login attempts. Please try again in{" "}
                    <span className="font-semibold tabular-nums ">
                      {secondsRemaining}
                    </span>{" "}
                    seconds.
                  </>
                ) : (
                  errorMessage
                )}
              </p>
            )}

          {/* Email */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-[#46564D]">Email</label>
            <input
              type="email"
              placeholder="test@gmail.com"
              onChange={FormFunction}
              name="Email"
              value={Field.Email}
              className="rounded-xl border border-[#DDE3DA] bg-white px-4 py-3 text-sm text-[#26312B] outline-none transition focus:border-[#315C50] focus:ring-2 focus:ring-[#315C50]/15"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-[#46564D]">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={Field.Password}
              onChange={FormFunction}
              name="Password"
              className="rounded-xl border border-[#DDE3DA] bg-white px-4 py-3 text-sm text-[#26312B] outline-none transition focus:border-[#315C50] focus:ring-2 focus:ring-[#315C50]/15"
            />
          </div>

          {/* Submit Button */}
          <button
            type="button"
            disabled={DisableButton}
            onClick={() => LogInFunction(Field)}
            className={`mt-4 w-full rounded-xl py-3.5 font-semibold text-white shadow-sm transition-all duration-200 ${
              DisableButton
                ? "cursor-not-allowed bg-[#A9BBAE]"
                : "bg-[#315C50] hover:bg-[#25483E] active:scale-[.99]"
            }`}
          >
            {loading ? <ButtonLoader /> : "Login"}
          </button>

          <LoginWithGoogle />
        </form>

        {/* Signup redirect */}
        <p className="mt-6 text-center text-sm text-[#77817A]">
          Don&apos;t have an account?{" "}
          <Link
            onClick={() => {
              (HideForm(), dispatch(ResetLogInState()));
            }}
            href="/SignUp"
            className="font-semibold text-[#315C50] transition-colors hover:text-[#25483E]"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>,
    document.body,
  );
};

export default LoginForm;
