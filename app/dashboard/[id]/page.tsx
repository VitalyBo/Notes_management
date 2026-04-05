import { getNotesCollection } from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import { updateNote } from "@/lib/actions";
import Link from "next/link";

// [id] in the folder name means this is a dynamic route
// The actual ID comes from the URL, e.g. /dashboard/abc123
export default async function NoteDetailPage({
  params,
}: {
  // In Next.js 16, params is a Promise - we need to await it
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/api/auth/signin");

  // Get the note ID from the URL
  const { id } = await params;

  // If the ID doesn't look like a valid MongoDB ID - show 404
  if (!ObjectId.isValid(id)) notFound();

  const collection = await getNotesCollection();

  // Find the note - must match both the ID AND the current user
  // This prevents users from editing other people's notes
  const note = await collection.findOne({
    _id: new ObjectId(id),
    userId: (session.user as any).id,
  });

  // If note doesn't exist or belongs to someone else - show 404
  if (!note) notFound();

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Top bar with back navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-3">
          <Link
            href="/dashboard"
            className="text-gray-400 hover:text-gray-600 transition-colors text-sm"
          >
            ← Back
          </Link>
          <span className="text-gray-300">/</span>
          <h1 className="text-sm font-medium text-gray-700">Edit Note</h1>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Edit form - submits to updateNote Server Action, then redirects back */}
        <form
          action={async (formData: FormData) => {
            "use server";
            await updateNote(id, formData);
            redirect("/dashboard"); // go back to dashboard after saving
          }}
          className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Title
            </label>
            {/* defaultValue fills the input with the existing note data */}
            <input
              name="title"
              defaultValue={note.title}
              className="w-full px-3 py-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:bg-white transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Content
            </label>
            <textarea
              name="content"
              defaultValue={note.content}
              rows={10}
              className="w-full px-3 py-2.5 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:bg-white transition resize-none"
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Save Changes
            </button>
            {/* Cancel just goes back without saving */}
            <Link
              href="/dashboard"
              className="flex-1 text-center py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>

        {/* Show when this note was originally created */}
        <p className="text-xs text-gray-400 mt-4 text-center">
          Created:{" "}
          {new Date(note.createdAt).toLocaleString("en-US", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </main>
  );
}