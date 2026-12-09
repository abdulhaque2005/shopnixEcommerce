export default function Loading() {
  return (
    <main className="flex-1 bg-[#FFF8FB] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-8 w-56 rounded-full bg-[#FCE7F3]" />
        <div className="mt-3 h-4 w-80 max-w-full rounded-full bg-[#FCE7F3]/70" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-64 rounded-3xl border border-[#FCE7F3] bg-white"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
