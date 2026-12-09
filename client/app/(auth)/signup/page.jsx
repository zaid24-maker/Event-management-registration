"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GuestRoute } from "../../../components/layout/ProtectedRoute";
import { useAuth } from "../../../lib/auth";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\d{10,15}$/;
const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp"];
const inputStyle =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export default function SignupPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    description: "",
  });
  const [logo, setLogo] = useState(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!logo) {
      setPreview("");
      return;
    }
    const imageUrl = URL.createObjectURL(logo);
    setPreview(imageUrl);
    return () => URL.revokeObjectURL(imageUrl);
  }, [logo]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function chooseLogo(event) {
    const file = event.target.files?.[0] || null;
    if (file && !acceptedImageTypes.includes(file.type)) {
      setLogo(null);
      setErrors((current) => ({ ...current, logo: "Choose a JPEG, PNG, or WebP image" }));
      return;
    }
    if (file && file.size > 4 * 1024 * 1024) {
      setLogo(null);
      setErrors((current) => ({ ...current, logo: "Logo must be 4 MB or smaller" }));
      return;
    }
    setLogo(file);
    setErrors((current) => ({ ...current, logo: "" }));
  }

  function validateForm() {
    const nextErrors = {};
    if (form.name.trim().length < 2 || form.name.trim().length > 100) {
      nextErrors.name = "Name must be 2 to 100 characters";
    }
    if (!emailPattern.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }
    if (!phonePattern.test(form.phone)) {
      nextErrors.phone = "Phone must contain 10 to 15 digits";
    }
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      nextErrors.password = "Use at least 8 characters, including a letter and a number";
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = "Passwords do not match";
    }
    if (form.description.length > 500) {
      nextErrors.description = "Description must be 500 characters or fewer";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (!validateForm()) return;

    const formData = new FormData();
    formData.append("name", form.name.trim());
    formData.append("email", form.email.trim());
    formData.append("phone", form.phone);
    formData.append("password", form.password);
    formData.append("description", form.description.trim());
    if (logo) formData.append("logo", logo);

    setSubmitting(true);
    try {
      await register(formData);
      router.push("/dashboard");
    } catch (error) {
      setFormError(error.message);
      if (error.errors) setErrors((current) => ({ ...current, ...error.errors }));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <GuestRoute>
      <main className="bg-slate-50 px-4 py-10 sm:px-6">
        <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-slate-900">Create your organization account</h1>
          <p className="mt-2 text-sm text-slate-600">
            Set up your account to start managing events.
          </p>

          {formError && (
            <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
              {formError}
            </p>
          )}

          <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="name">
                Organization name
              </label>
              <input
                autoComplete="organization"
                className={inputStyle}
                id="name"
                maxLength={100}
                name="name"
                onChange={updateField}
                required
                value={form.name}
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-700" htmlFor="email">
                  Email
                </label>
                <input
                  autoComplete="email"
                  className={inputStyle}
                  id="email"
                  name="email"
                  onChange={updateField}
                  required
                  type="email"
                  value={form.email}
                />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700" htmlFor="phone">
                  Phone
                </label>
                <input
                  autoComplete="tel"
                  className={inputStyle}
                  id="phone"
                  inputMode="numeric"
                  maxLength={15}
                  name="phone"
                  onChange={updateField}
                  required
                  value={form.phone}
                />
                {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-slate-700" htmlFor="password">
                  Password
                </label>
                <input
                  autoComplete="new-password"
                  className={inputStyle}
                  id="password"
                  name="password"
                  onChange={updateField}
                  required
                  type="password"
                  value={form.password}
                />
                {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700" htmlFor="confirmPassword">
                  Confirm password
                </label>
                <input
                  autoComplete="new-password"
                  className={inputStyle}
                  id="confirmPassword"
                  name="confirmPassword"
                  onChange={updateField}
                  required
                  type="password"
                  value={form.confirmPassword}
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="description">
                Description <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <textarea
                className={inputStyle}
                id="description"
                maxLength={500}
                name="description"
                onChange={updateField}
                rows={3}
                value={form.description}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="logo">
                Organization logo <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                accept="image/jpeg,image/png,image/webp"
                className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
                id="logo"
                onChange={chooseLogo}
                type="file"
              />
              {errors.logo && <p className="mt-1 text-sm text-red-600">{errors.logo}</p>}
              {preview && (
                <Image
                  alt="Selected organization logo"
                  className="mt-3 h-24 w-24 rounded-lg border border-slate-200 object-cover"
                  height={96}
                  src={preview}
                  unoptimized
                  width={96}
                />
              )}
            </div>

            <button
              className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={submitting}
              type="submit"
            >
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already registered?{" "}
            <Link className="font-semibold text-indigo-700 hover:underline" href="/login">
              Log in
            </Link>
          </p>
        </section>
      </main>
    </GuestRoute>
  );
}
