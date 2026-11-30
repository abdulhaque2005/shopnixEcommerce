import { redirect } from "next/navigation";

export default function DashboardPage() {
  // Simulated login condition — no real auth system yet
  const isLoggedIn = false;

  if (!isLoggedIn) {
    redirect("/login");
  }

  // This content would only render if the user is logged in
  return (
    <main className="flex-1 px-6 py-16">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-bold">Dashboard</h1>
        <p style={{ color: "var(--color-text-muted)" }}>
          Welcome to your dashboard.
        </p>
      </div>
    </main>
  );
}
