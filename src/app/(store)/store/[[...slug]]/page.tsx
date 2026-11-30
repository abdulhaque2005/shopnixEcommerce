import Link from "next/link";

export default async function StorePage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const hasSegments = slug && slug.length > 0;

  return (
    <main className="flex-1">
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl">
          <h1
            className="mb-2 text-4xl font-bold"
            style={{
              background: "var(--gradient-brand)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Store — Optional Catch-All Route
          </h1>
          <p className="mb-8" style={{ color: "var(--color-text-muted)" }}>
            This page uses an optional catch-all route{" "}
            <code className="text-sm text-white">[[...slug]]</code> to match{" "}
            <code className="text-sm text-white">/store</code> as well as any nested paths.
          </p>

          {/* Current state */}
          <div
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: "var(--color-surface-alt)",
              borderColor: "var(--color-surface-alt)",
            }}
          >
            <div className="mb-4 flex items-center gap-3">
              <span
                className="rounded-full px-3 py-1 text-xs font-semibold text-white"
                style={{
                  background: hasSegments
                    ? "var(--gradient-brand)"
                    : "rgba(148, 163, 184, 0.3)",
                }}
              >
                {hasSegments ? "Nested Path" : "Base Path"}
              </span>
              <code className="text-sm" style={{ color: "var(--color-accent)" }}>
                /store{hasSegments ? `/${slug.join("/")}` : ""}
              </code>
            </div>

            {hasSegments ? (
              <>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider"
                    style={{ color: "var(--color-text-muted)" }}>
                  Path Segments ({slug.length})
                </h2>
                <div className="flex flex-wrap gap-2">
                  {slug.map((segment, index) => (
                    <span
                      key={index}
                      className="rounded-full px-4 py-2 text-sm font-medium"
                      style={{ background: "var(--gradient-brand)", color: "white" }}
                    >
                      [{index}] {segment}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <p style={{ color: "var(--color-text-muted)" }}>
                No additional path segments provided. This is the base{" "}
                <code className="text-white">/store</code> route. The optional catch-all
                allows this page to render without any segments.
              </p>
            )}
          </div>

          {/* Example links */}
          <div className="mt-8 space-y-3">
            <p className="text-sm font-semibold" style={{ color: "var(--color-text-muted)" }}>
              Try these paths:
            </p>
            {[
              "/store",
              "/store/electronics",
              "/store/electronics/mobile",
            ].map((path) => (
              <Link
                key={path}
                href={path}
                className="block text-sm transition-colors hover:text-[#b56576]"
                style={{ color: "var(--color-primary-light)" }}
              >
                {path}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
