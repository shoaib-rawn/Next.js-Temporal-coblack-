'use client'

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Order Processing System
            </h1>
            <p className="text-gray-600 mt-1">
              Powered by Temporal Workflows
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Temporal + Next.js</p>
            <p className="text-xs text-gray-400">Distributed Workflows</p>
            <button
              onClick={() => window.open('http://localhost:8089', '_blank')}
              className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors duration-200 shadow-sm"
            >
              🔍 Open Temporal Web UI
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
