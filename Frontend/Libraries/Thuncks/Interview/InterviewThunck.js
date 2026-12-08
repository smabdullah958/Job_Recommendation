import { setRemainingCalls } from "@/Libraries/Slices/GlobalSlice";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { logEvent } from "firebase/analytics";

import { getFirebaseAnalytics } from "@/Libraries/Firebase/FirebaseConfig";

const url = process.env.NEXT_PUBLIC_BackendURL;

const InterviewThunck = createAsyncThunk(
  "InterviewThunck",

  async (Input, { rejectWithValue, dispatch }) => {
    let analytics;

    try {
      analytics = await getFirebaseAnalytics();

      const result = await fetch(`${url}/AiInterviews/Interview`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify(Input),
      });

      if (!result.ok) {
        let errorData = {};

        try {
          errorData = await result.json();
        } catch {}

        throw new Error(
          errorData.message ||
            "The AI service is temporarily unavailable. Please try again later.",
        );
      }

      if (!result.body) {
        throw new Error("Unable to establish the streaming connection.");
      }

      const reader = result.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";
      let accumulatedResponse = "";
      let streamCompleted = false;

      const processEvent = (event) => {
        const dataLine = event
          .split(/\r?\n/)
          .find((line) => line.startsWith("data:"));

        if (!dataLine) return;

        const eventData = JSON.parse(dataLine.slice(5).trim());

        if (eventData.type === "chunk") {
          accumulatedResponse += eventData.content;

          dispatch({
            type: "Interviewslice/appendInterviewChunk",
            payload: eventData.content,
          });
        }

        if (eventData.type === "done") {
          streamCompleted = true;

          if (eventData.remainingCalls !== undefined) {
            dispatch(setRemainingCalls(eventData.remainingCalls));
          }
        }

        if (eventData.type === "error") {
          throw new Error(
            "The AI service is temporarily unavailable. Please try again later.",
          );
        }
      };

      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split(/\r?\n\r?\n/);

        buffer = events.pop() || "";

        for (const event of events) {
          if (event.trim()) {
            processEvent(event);
          }
        }
      }

      buffer += decoder.decode();

      if (buffer.trim()) {
        processEvent(buffer);
      }

      if (!streamCompleted) {
        throw new Error(
          "The response stream ended unexpectedly. Please try again.",
        );
      }

      if (analytics) {
        logEvent(analytics, "mock_interview_started");

        logEvent(analytics, "api_call", {
          feature: "mock_interview",
          credit_used: 1,
          status: "success",
        });
      }

      return {
        response: accumulatedResponse,
      };
    } catch (err) {
      console.log("Interview thunk error:", err);

      if (analytics) {
        logEvent(analytics, "api_call", {
          feature: "mock_interview",
          status: "failed",
        });
      }

      return rejectWithValue({
        message:
          err.message ||
          "The AI service is temporarily unavailable. Please try again later.",
      });
    }
  },
);

export default InterviewThunck;
