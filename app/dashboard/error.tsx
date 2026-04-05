"use client"; 
import { useEffect } from "react";

// This file is automatically shown when dashboard/page.tsx crashes
// For example database doesnt work or some network error
export default function DashboardError({
  error,  // the actual error that happened
  reset,  // a function that will try loading the page again
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Log the error to the console 
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="max-w-4xl mx-auto p-6">
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <h2 className="text-xl font-bold text-red-700 mb-2">
          Something went wrong
        </h2>
        {/* Show the actual error message */}
        <p className="text-red-600 mb-4">{error.message}</p>
        {/* Clicking this button tries to reload the page */}
        <button
          onClick={reset}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
        >
          Try Again
        </button>
      </div>
    </main>
  );
}