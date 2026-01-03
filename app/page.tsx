export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          NeuroEngineering Scholar Hub
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Personal Research Portal - Coming Soon
        </p>
        <div className="space-x-4">
          <a
            href="/login"
            className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
          >
            Admin Login
          </a>
        </div>
      </div>
    </div>
  );
}
