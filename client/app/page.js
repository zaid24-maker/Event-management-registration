"use client";

import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function Home() {
  const [status, setStatus] = useState({ loading: true, error: "" });

  useEffect(() => {
    api("/api/health")
      .then(() => setStatus({ loading: false, error: "" }))
      .catch((error) =>
        setStatus({ loading: false, error: error.message })
      );
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="mb-4 text-2xl font-semibold">Event Platform</h1>
        <p aria-live="polite">
          {status.loading
            ? "Checking API..."
            : status.error || "API is running"}
        </p>
      </section>
    </main>
  );
}
