"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Database, ShieldCheck, Sparkles } from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";
import { useAuth } from "@/components/AuthProvider";
import { GoogleGlyph } from "@/components/Navbar";
import { DemoConfigBanner } from "@/components/DemoConfigBanner";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/account";
  const authErrorParam = searchParams.get("error");

  const { user, loading, googleConfigured, mongoConfigured, signInWithGoogle } =
    useAuth();

  const [submittingGoogle, setSubmittingGoogle] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    authErrorParam ? decodeURIComponent(authErrorParam) : null
  );

  useEffect(() => {
    if (!loading && user) {
      router.replace(nextPath);
    }
  }, [user, loading, nextPath, router]);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSubmittingGoogle(true);
    const { error } = await signInWithGoogle(nextPath);
    if (error) {
      setErrorMsg(error);
      setSubmittingGoogle(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-160px)] max-w-5xl items-center px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-3xl border border-parchment-border bg-cream-card shadow-editorial md:grid-cols-12">
        {/* Editorial Left Panel */}
        <div className="flex flex-col justify-between bg-ink p-8 text-cream md:col-span-5 lg:p-10">
          <div>
            <p className="font-kannada text-sm font-medium text-amber-300">
              {kitchenConfig.brand.kannadaName}
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight text-cream">
              One-click sign in for ₹0 direct ordering.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-cream/75">
              Save your home address, track your feast live from our cast-iron stove to your doorstep, and keep all your Sunday orders in one place.
            </p>
          </div>

          <ul className="mt-8 space-y-3 border-t border-cream/15 pt-6 text-xs text-cream/80">
            <li className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-turmeric" />
              Save ₹45–₹65 on every direct order
            </li>
            <li className="flex items-center gap-2.5">
              <Database className="h-4 w-4 text-emerald-400" />
              Powered by MongoDB &amp; secure HTTP-only cookies
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-amber-300" />
              Direct Google OAuth 2.0 — zero passwords stored
            </li>
          </ul>
        </div>

        {/* Auth Right Panel */}
        <div className="flex flex-col justify-center p-8 md:col-span-7 lg:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-byadagi">
            Welcome Back
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold text-ink">
            Sign in with your Gmail account
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            Instant Google login — your profile is saved automatically to MongoDB on first sign-in.
          </p>

          {(!mongoConfigured || !googleConfigured) && (
            <div className="mt-5">
              <DemoConfigBanner />
            </div>
          )}

          {errorMsg && (
            <div className="mt-5 rounded-xl border border-byadagi/30 bg-byadagi-soft px-4 py-3 text-xs font-medium text-byadagi">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            disabled={submittingGoogle || !googleConfigured}
            onClick={handleGoogleSignIn}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-full border border-ink/25 bg-white px-5 py-3.5 text-sm font-semibold text-ink transition-all hover:border-ink hover:bg-cream disabled:cursor-not-allowed disabled:opacity-55"
          >
            <GoogleGlyph className="h-5 w-5" />
            {submittingGoogle
              ? "Redirecting to Google..."
              : "Continue with Google (Gmail)"}
          </button>

          <p className="mt-8 text-center text-xs text-ink-subtle">
            Just browsing today?{" "}
            <Link
              href="/menu"
              className="font-semibold text-ink underline underline-offset-4"
            >
              Explore the menu
            </Link>{" "}
            or{" "}
            <Link
              href="/admin"
              className="font-semibold text-byadagi underline underline-offset-4"
            >
              open Admin Console
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-20 text-center text-sm text-ink-muted">
          Loading sign in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
