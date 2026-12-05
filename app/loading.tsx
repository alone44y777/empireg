
export default function Loading() {
  return (
    <main
      className="min-h-screen bg-[#080b14] text-white flex items-center justify-center px-5"
      role="status"
      aria-live="polite"
    >
      <div className="text-center">

        <div className="relative w-20 h-20 mx-auto mb-7">
          <div className="absolute inset-0 rounded-full border-4 border-purple-500/15" />

          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-purple-400 animate-spin" />

          <div className="absolute inset-4 rounded-full bg-purple-500/10 flex items-center justify-center">
            <span className="text-purple-400 font-bold text-xl">N</span>
          </div>
        </div>

        <h2 className="text-2xl font-bold">
          NexGen <span className="text-purple-400">Community</span>
        </h2>

        <p className="text-gray-400 text-sm mt-3">
          Preparing your experience...
        </p>

        <div className="w-40 h-1 rounded-full bg-white/10 mx-auto mt-6 overflow-hidden">
          <div className="h-full w-1/2 bg-purple-500 rounded-full animate-pulse" />
        </div>

        <p className="text-gray-600 text-xs mt-6">
          POWERED BY EMPIRE TECH ZONE
        </p>

      </div>
    </main>
  );
}
