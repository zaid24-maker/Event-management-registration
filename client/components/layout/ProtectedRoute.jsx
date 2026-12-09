"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/auth";

function SessionMessage({ children }) {
  return (
    <main className="flex min-h-[50vh] items-center justify-center p-6">
      <p className="rounded-lg border border-slate-200 bg-white p-6 text-center text-slate-700">
        {children}
      </p>
    </main>
  );
}

function LoadingState() {
  return (
    <main
      className="flex min-h-[50vh] items-center justify-center"
      role="status"
      aria-label="Checking your session"
    >
      <span className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
    </main>
  );
}

export function ProtectedRoute({ children }) {
  const { org, loading, authError } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !authError && !org) router.replace("/login");
  }, [loading, authError, org, router]);

  if (loading || (!org && !authError)) return <LoadingState />;
  if (authError) {
    return <SessionMessage>Could not check your session: {authError}</SessionMessage>;
  }
  return children;
}

export function GuestRoute({ children }) {
  const { org, loading, authError } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !authError && org) router.replace("/dashboard");
  }, [loading, authError, org, router]);

  if (loading || (org && !authError)) return <LoadingState />;
  if (authError) {
    return <SessionMessage>Could not check your session: {authError}</SessionMessage>;
  }
  return children;
}
