// This file is automatically shown when the dashboard loads data
// It is "skeleton" - gray placeholder boxes that look like the real content but 
// cant download, and looks like freezing instead of crashing
export default function DashboardLoading() {
  return (
    <main className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        {/* Fake title bar */}
        <div className="h-9 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="h-5 w-40 bg-gray-200 rounded animate-pulse" />
      </div>

      {/* Fake create form */}
      <div className="bg-gray-50 p-4 rounded-lg mb-8 border">
        <div className="h-5 w-32 bg-gray-200 rounded animate-pulse mb-3" />
        <div className="h-10 w-full bg-gray-200 rounded animate-pulse mb-3" />
        <div className="h-20 w-full bg-gray-200 rounded animate-pulse mb-3" />
        <div className="h-10 w-full bg-gray-200 rounded animate-pulse" />
      </div>

      {/* Fake note cards - pulse animation that makes them flashing */}
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="p-4 border rounded-lg bg-white">
            <div className="h-6 w-3/4 bg-gray-200 rounded animate-pulse mb-2" />
            <div className="h-4 w-full bg-gray-200 rounded animate-pulse mb-1" />
            <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </main>
  );
}