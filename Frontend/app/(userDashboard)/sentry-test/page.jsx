"use client";

export default function SentryTestPage() {
  return (
    <div className="p-10">
      <h1>Sentry Integration Test</h1>

      <button
        onClick={() => {
          throw new Error("AI Career Assistant - Sentry Frontend Test");
        }}
      >
        Test Sentry Error
      </button>
    </div>
  );
}
