"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, Menu, X } from "lucide-react";
import { useAuth } from "../../lib/auth";

function AuthLinks({ org, loading, onLogout, onNavigate }) {
  const linkStyle =
    "rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100";
  const actionStyle =
    "rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700";

  if (loading) return null;
  if (org) {
    return (
      <>
        <span className="max-w-48 truncate px-3 py-2 text-sm font-medium text-slate-700">
          {org.name}
        </span>
        <button className={linkStyle} onClick={onLogout} type="button">
          Logout
        </button>
      </>
    );
  }

  return (
    <>
      <Link className={linkStyle} href="/login" onClick={onNavigate}>
        Login
      </Link>
      <Link className={actionStyle} href="/signup" onClick={onNavigate}>
        Sign up
      </Link>
    </>
  );
}

export default function Navbar() {
  const { org, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleLogout() {
    setError("");
    try {
      await logout();
      setMenuOpen(false);
      router.push("/login");
    } catch (logoutError) {
      setError(logoutError.message);
    }
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          className="flex items-center gap-2 font-semibold text-slate-900"
          href="/"
          onClick={closeMenu}
        >
          <CalendarDays aria-hidden="true" className="h-6 w-6 text-indigo-600" />
          <span>Event Platform</span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex" aria-label="Main navigation">
          <AuthLinks
            loading={loading}
            onLogout={handleLogout}
            onNavigate={closeMenu}
            org={org}
          />
        </nav>

        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          type="button"
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav
          className="flex flex-col gap-1 border-t border-slate-200 px-4 py-3 md:hidden"
          aria-label="Mobile navigation"
        >
          <AuthLinks
            loading={loading}
            onLogout={handleLogout}
            onNavigate={closeMenu}
            org={org}
          />
        </nav>
      )}
      {error && (
        <p className="px-4 pb-3 text-center text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </header>
  );
}
