import Link from "next/link";


export default async function ShopCatchAllPage({
  params,
}: {
  params: Promise<{ categories: string[] }>;
}) {
  const { categories } = await params;

  return (
    <main className="flex-1">
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex flex-wrap items-center gap-2 text-sm"
               style={{ color: "var(--color-text-muted)" }}>
            <Link href="/" className="transition-colors hover:text-[#b56576]">Home</Link>
            <span>/</span>
            <span>Shop</span>
            {categories.map((segment, index) => (
              <span key={index} className="flex items-center gap-2">
                <span>/</span>
                <span
                  style={{
                    color:
                      index === categories.length - 1
                        ? "var(--color-accent)"
                        : undefined,
                  }}
                >
                  {segment}
                </span>
              </span>
            ))}
          </div>

          <h1
            className="mb-2 text-4xl font-bold"
            style={{
              background: "var(--gradient-brand)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Shop — Catch-All Route
          </h1>
          <p className="mb-8" style={{ color: "var(--color-text-muted)" }}>
            This page uses a catch-all route <code className="text-sm text-white">[...categories]</code> to
            match any number of URL segments under <code className="text-sm text-white">/shop/</code>.
          </p>
          <div
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: "var(--color-surface-alt)",
              borderColor: "var(--color-surface-alt)",
            }}
          >
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider"
                style={{ color: "var(--color-text-muted)" }}>
              Matched URL Segments ({categories.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {categories.map((segment, index) => (
                <span
                  key={index}
                  className="rounded-full px-4 py-2 text-sm font-medium"
                  style={{
                    background: "var(--gradient-brand)",
                    color: "white",
                  }}
                >
                  [{index}] {segment}
                </span>
              ))}
            </div>

            <p className="mt-6 text-sm" style={{ color: "var(--color-text-muted)" }}>
              Full path: <code className="text-white">/shop/{categories.join("/")}</code>
            </p>
          </div>

          {/* Example links */}
          <div className="mt-8 space-y-3">
            <p className="text-sm font-semibold" style={{ color: "var(--color-text-muted)" }}>
              Try these paths:
            </p>
            {[
              "/shop/electronics",
              "/shop/electronics/mobile",
              "/shop/electronics/mobile/android",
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
