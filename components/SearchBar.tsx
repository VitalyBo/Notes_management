"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

export default function SearchBar({ defaultValue }: { defaultValue: string }) {
  const router = useRouter();
  const searchParams = useSearchParams(); // read current URL parameters
  const [isPending, startTransition] = useTransition(); // track if navigation is happening
  const [value, setValue] = useState(defaultValue); // track what's typed in the box

  // Runs every time the user types a character
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newValue = e.target.value;
    setValue(newValue); // update the input box immediately

    // this triggers dashboard to re-fetch notes
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("query", newValue);
      params.delete("page"); // reset to page 1 when search changes
      router.push(`/dashboard?${params.toString()}`);
    });
  }

  // it starts when user clicks "Clear Search"
  function handleClear() {
    setValue(""); // empty the input box
    startTransition(() => {
      router.push("/dashboard"); // remove query from URL, show all notes
    });
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={handleChange}
          placeholder="Search by title..."
          className="w-full px-3 pr-10 py-2.5 text-sm text-gray-900 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 transition-colors"
        />
        {/* Show a spinning circle while the search results are loading */}
        {isPending && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* shows "Clear Search" button only when there is text */}
      {value && (
        <button
          onClick={handleClear}
          className="text-xs text-blue-500 hover:underline"
        >
          Clear Search
        </button>
      )}
    </div>
  );
}