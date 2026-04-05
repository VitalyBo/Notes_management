// Same idea as dashboard/loading.tsx but for the note edit page
// Shows while [id]/page.tsx is fetching the note from the database
export default function NoteDetailLoading() {
  return (
    <main className="max-w-2xl mx-auto p-6">
      {/* Fake back button and title */}
      <div className="flex items-center gap-4 mb-8">
        <div className="h-5 w-16 bg-gray-200 rounded animate-pulse" />
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
      </div>
      {/* Fake edit form */}
      <div className="bg-white border rounded-lg p-6 space-y-4">
        <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
        <div className="h-12 w-full bg-gray-200 rounded animate-pulse" />
        <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
        <div className="h-48 w-full bg-gray-200 rounded animate-pulse" />
        <div className="h-12 w-full bg-gray-200 rounded animate-pulse" />
      </div>
    </main>
  );
}