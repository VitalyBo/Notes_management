import { getNotesCollection } from "@/lib/mongodb";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { deleteNote, createNote } from "@/lib/actions";
import SearchBar from "@/components/SearchBar";
import { Suspense } from "react";

// Describes a note after we convert it to a simple object for the UI
interface SerializedNote {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export default async function DashboardPage({
  searchParams,
}: {
  
  searchParams: Promise<{ query?: string; page?: string }>;
}) {
  // Check if user is logged in
  const session = await auth();

  // If not logged in - send them to the login page
  if (!session) redirect("/api/auth/signin");

  // Unwrap the URL parameters 
  const { query: rawQuery, page: rawPage } = await searchParams;
  const query = rawQuery || "";
  const page = Number(rawPage) || 1;
  const limit = 5; // show 5 notes per page

  const collection = await getNotesCollection();

  
  const notes = await collection
    .find({
      userId: (session.user as any).id,
      title: { $regex: query, $options: "i" }, 
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .toArray();

  // MongoDB returns complex objects that can't be passed to Client Components
  // We convert everything to simple strings to avoid errors
  const serializedNotes = notes.map((note) => ({
    id: note._id.toString(),
    title: note.title,
    content: note.content,
    createdAt: note.createdAt.toISOString(),
  }));

  // Count total matching notes
  const totalNotes = await collection.countDocuments({
    userId: (session.user as any).id,
    title: { $regex: query, $options: "i" },
  });

  const totalPages = Math.ceil(totalNotes / limit) || 1;

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Top navigation bar - sticks to top when scrolling */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-lg font-semibold text-gray-800">My NOTES</h1>
          <div className="flex items-center gap-4">
            {/* Show the logged-in user's email */}
            <span className="text-sm text-gray-500 hidden sm:block">
              {session.user?.email}
            </span>
            {/* Sign out link */}
            <Link
              href="/api/auth/signout"
              className="text-sm text-gray-500 hover:text-red-500 transition-colors"
            >
              Sign out
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">

        {/* Form to create a new note */}
        <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            A New Note
          </h2>
          {/* "action" is a Server Action - form data goes directly to the server */}
          <form
            action={async (formData) => {
              "use server";
              await createNote(formData, (session.user as any).id);
            }}
            className="flex flex-col gap-3"
          >
            <input
              name="title"
              placeholder="Title"
              className="w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:bg-white transition"
              required
            />
            <textarea
              name="content"
              placeholder="Content"
              rows={3}
              className="w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:bg-white transition resize-none"
              required
            />
            <button className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
              Add Note
            </button>
          </form>
        </section>

        {/* Search bar */}
        <Suspense>
          <SearchBar defaultValue={query} />
        </Suspense>

        {/* Show total count of notes */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {totalNotes > 0
              ? `${totalNotes} ${totalNotes === 1 ? "Note" : "Notes"}`
              : ""}
          </p>
        </div>

        {/* List of notes */}
        <div className="space-y-3">
          {/* Show empty state message if no notes found */}
          {notes.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-gray-200 p-12 text-center">
              <p className="text-gray-400 text-sm">
                {query
                  ? `No notes found for "${query}"`
                  : "No notes yet. Create the first one!"}
              </p>
            </div>
          ) : (
            serializedNotes.map((note: SerializedNote) => (
              <div
                key={note.id}
                // "group" lets child elements react to hover on this parent
                className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md hover:border-gray-300 transition-all group"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate">
                      {note.title}
                    </h3>
                    {/* line-clamp-2 cuts off text after 2 lines */}
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {note.content}
                    </p>
                    <span className="text-xs text-gray-400 mt-2 block">
                      {new Date(note.createdAt).toLocaleDateString("uk-UA", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  {/* Edit/Delete buttons - hidden until you hover over the note */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    {/* Edit goes to the dynamic route /dashboard/[id] */}
                    <Link
                      href={`/dashboard/${note.id}`}
                      className="px-3 py-1.5 text-xs text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      Edit
                    </Link>

                    {/* Delete uses a form with Server Action*/}
                    <form
                      action={async () => {
                        "use server";
                        await deleteNote(note.id);
                      }}
                    >
                      <button className="px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        Delete
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination - shows here only if there are multiple pages */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 pt-2">
            {/* Back button - only shows if we're not on page 1 */}
            {page > 1 && (
              <Link
                href={`?query=${query}&page=${page - 1}`}
                className="px-4 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                ← Back
              </Link>
            )}
            <span className="px-4 py-2 text-sm text-gray-500">
              {page} / {totalPages}
            </span>
            {/* Forward button - only shows if there are more notes after this page */}
            {totalNotes > page * limit && (
              <Link
                href={`?query=${query}&page=${page + 1}`}
                className="px-4 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Forward →
              </Link>
            )}
          </div>
        )}
      </div>
    </main>
  );
}