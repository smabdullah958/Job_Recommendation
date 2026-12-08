"use client";

import toast from "react-hot-toast";
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import InterviewThunck from "@/Libraries/Thuncks/Interview/InterviewThunck";
import InterviewSkeleton from "@/Component/Loader/InterviewPageSkeleton";
import { ResetInterviewState } from "@/Libraries/Slices/Interview/InterviewSlice";

import RemainingAPICalls from "@/Features/RemainingAPICalls";

const InterviewPage = () => {
  let { loading, response, success, errorMessage } = useSelector(
    (state) => state.InterviewSlice,
  );

  // Get role and remaining API calls from GlobalSlice
  let {
    remainingCalls,
    ShowPopUp,
    success: Success,
    Role: role,
  } = useSelector((state) => state.GlobalSlice);

  // Signup role
  let { Role } = useSelector((state) => state.SignUpSlice);

  // Login role
  let { UserRole } = useSelector((state) => state.LogInSlice);

  let IsRole =
    (Role === "User" || UserRole === "User" || role === "User") &&
    remainingCalls !== 0;

  const dispatch = useDispatch();

  const [input, setInput] = useState("");

  // Chat messages
  const [messages, setMessages] = useState([
    {
      role: "ai",
      content:
        "Welcome! What is your profession or field? (e.g., Software Engineer, Doctor, Digital Marketer, Teacher, Accountant, Lawyer, Data Scientist, etc.)",
    },
  ]);

  // Reset states when the page loads
  useEffect(() => {
    dispatch(ResetInterviewState());

    setInput("");

    setMessages([
      {
        role: "ai",
        content:
          "Welcome! What is your profession or field? (e.g., Software Engineer, Doctor, Digital Marketer, Teacher, Accountant, Lawyer, Data Scientist, etc.)",
      },
    ]);
  }, [dispatch]);

  // IMPORTANT:
  // Update the existing AI message whenever a new streaming chunk
  // arrives in Redux. Do not wait for success.
  useEffect(() => {
    if (!response) return;

    setMessages((prev) => {
      const lastMessage = prev[prev.length - 1];

      // Update the current AI placeholder with the accumulated response
      if (lastMessage?.role === "ai") {
        return prev.map((message, index) =>
          index === prev.length - 1
            ? { ...message, content: response }
            : message,
        );
      }

      // Fallback: add an AI message if no placeholder exists
      return [...prev, { role: "ai", content: response }];
    });
  }, [response]);

  // Handle sending a message
  const InterviewFunction = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (!input.trim() || loading || !IsRole) return;

    const currentInput = input.trim();

    // Add the user's message and an empty AI message immediately
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: currentInput,
      },
      {
        role: "ai",
        content: "",
      },
    ]);

    setInput("");

    // Call backend streaming API
    await dispatch(InterviewThunck({ Input: currentInput }));
  };

  // Handle backend errors
  useEffect(() => {
    if (!errorMessage) return;

    toast.error(errorMessage);

    // Remove the empty AI placeholder if the stream failed
    // before receiving any response.
    setMessages((prev) => {
      const lastMessage = prev[prev.length - 1];

      if (lastMessage?.role === "ai" && !lastMessage.content) {
        return prev.slice(0, -1);
      }

      return prev;
    });

    dispatch(ResetInterviewState());
  }, [errorMessage, dispatch]);

  // Show chatbot loader when opening the interview section
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <InterviewSkeleton />;

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
      {(Role === "User" || UserRole === "User" || role === "User") &&
        (success ||
          Success ||
          errorMessage ||
          remainingCalls === 0 ||
          ShowPopUp === true) && (
          <RemainingAPICalls remaining={remainingCalls} />
        )}

      <section className="max-w-5xl mx-auto w-full px-4 pt-10 pb-6 text-center">
        <h1 className="text-4xl md:text-5xl xl:my-5 2xl:mt-32 2xl:mb-10 xl:text-5xl font-extrabold text-slate-900 tracking-tight">
          Master Your{" "}
          <span className="text-indigo-600 font-black">Interview</span>
        </h1>

        <p className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
          Practice real-world questions with our AI assistant.
        </p>
      </section>

      <main className="flex-1 flex flex-col md:max-w-[85%] 2xl:max-w-[65%] mx-auto w-full p-4 md:p-8 overflow-hidden">
        <div className="flex-1 bg-white rounded-[3rem] shadow-2xl shadow-indigo-100/50 border border-slate-200 flex flex-col overflow-hidden min-h-[500px]">
          {/* CHAT */}
          <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 custom-scrollbar">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex w-full ${
                  msg.role === "user" ? "justify-start" : "justify-end"
                }`}
              >
                <div
                  className={`relative max-w-[85%] px-6 py-4 text-sm md:text-base transition-all duration-300 ${
                    msg.role === "user"
                      ? "bg-gradient-to-br from-indigo-600 to-blue-700 text-white rounded-2xl rounded-tr-none shadow-lg shadow-indigo-200"
                      : "bg-slate-50 text-slate-700 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm"
                  }`}
                >
                  {/* Message role */}
                  <span
                    className={`text-[10px] uppercase font-black tracking-widest absolute -top-5 ${
                      msg.role === "user"
                        ? "right-0 text-indigo-400"
                        : "left-0 text-slate-400"
                    }`}
                  >
                    {msg.role === "user" ? "You" : "Interviewer"}
                  </span>

                  <p className="leading-relaxed font-medium whitespace-pre-wrap">
                    {msg.content}
                    {loading &&
                      msg.role === "ai" &&
                      index === messages.length - 1 &&
                      response && (
                        <span className="inline-block w-1.5 h-4 ml-1 bg-indigo-500 animate-pulse align-middle" />
                      )}
                  </p>
                </div>
              </div>
            ))}

            {/* Loading indicator: shown before the first AI chunk arrives */}
            {loading && !response && (
              <div className="flex justify-end items-center gap-3">
                <div className="bg-slate-100 px-5 py-3 rounded-2xl rounded-tl-none border border-slate-200 shadow-sm flex gap-1">
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
          </div>

          {/* INPUT AREA */}
          <div className="mt-auto p-6 bg-slate-50/50 border-t border-slate-100 backdrop-blur-sm">
            <form
              onSubmit={InterviewFunction}
              className="mx-auto relative flex items-center gap-3"
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    InterviewFunction(e);
                  }
                }}
                rows="1"
                placeholder="Type your answer here..."
                disabled={loading}
                className="w-full bg-white text-slate-700 text-sm rounded-2xl border border-slate-200 p-4 pr-16 shadow-inner outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none min-h-[60px] flex items-center h-auto scroll-auto"
              />

              <button
                type="submit"
                disabled={loading || !IsRole || !input.trim()}
                className={`p-2 sm:p-4 text-white font-black rounded-2xl shadow-lg ${
                  IsRole
                    ? "bg-indigo-600 disabled:opacity-50 transition-all flex items-center justify-center sm-gap-2"
                    : "bg-indigo-600 opacity-30 cursor-not-allowed"
                }`}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InterviewPage;
