"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { LoginBackground } from "@/components/auth/LoginBackground";
import { useAuth } from "@/components/providers/AuthProvider";
import { DEMO_CREDENTIALS } from "@/lib/constants/auth";
import { SCHOOL } from "@/lib/constants/branding";

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const signInWithDemo = async () => {
    setError(null);
    setDemoLoading(true);
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    await new Promise((r) => setTimeout(r, 500));
    const ok = login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
    setDemoLoading(false);
    if (ok) {
      setLoginSuccess(true);
      setTimeout(() => router.replace("/"), 1200);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const ok = login(email, password);
    setLoading(false);
    if (ok) {
      setLoginSuccess(true);
      setTimeout(() => router.replace("/"), 1200);
    } else {
      setError("We couldn't sign you in. Try the demo access below.");
    }
  };

  return (
    <div className="relative min-h-screen">
      <LoginBackground />

      <div className="relative z-10 flex min-h-screen flex-col lg:flex-row">
        {/* Brand panel — desktop */}
        <aside className="login-brand-panel hidden flex-col justify-between p-10 lg:flex lg:w-[44%] xl:w-[42%]">
          <Logo href={undefined} size="md" />
          <div className="login-brand-content max-w-md">
            <div className="login-float mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur-md">
              <Sparkles className="h-4 w-4 text-orange-300" />
              AI assignment studio
            </div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">
              Create smarter question papers for your classroom
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/75">
              Generate MCQs, descriptive questions, and answer keys in minutes —
              built for teachers at {SCHOOL.shortName}.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                Structured papers with difficulty levels
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
                Instant preview and print-ready layout
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                Answer keys saved automatically
              </li>
            </ul>
          </div>
          <div className="flex items-center gap-3 text-sm text-white/50">
            <GraduationCap className="h-4 w-4" />
            <span>{SCHOOL.name}</span>
          </div>
        </aside>

        {/* Form panel */}
        <main className="flex flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8 lg:px-12 xl:px-16">
          <div className="login-card-enter w-full max-w-[420px]">
            <div className="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="lg:hidden">
                <Logo href={undefined} size="md" />
              </div>
              <p className="mt-4 text-sm text-zinc-500 lg:mt-0 lg:hidden">
                Sign in to your teacher workspace
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/60 bg-white/85 shadow-2xl shadow-zinc-900/5 backdrop-blur-2xl">
              <div className="border-b border-zinc-100/80 px-8 pb-6 pt-8">
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
                  Sign in
                </h1>
                <p className="mt-1.5 text-sm text-zinc-500">
                  Access your assignments and AI toolkit
                </p>
              </div>

              <div className="px-8 pb-8 pt-2">
                <button
                  type="button"
                  onClick={signInWithDemo}
                  disabled={loading || demoLoading}
                  className="group flex w-full items-center justify-center gap-3 rounded-xl border border-zinc-200/80 bg-gradient-to-r from-zinc-50 to-white py-3.5 text-sm font-semibold text-zinc-800 shadow-sm transition hover:border-orange-200 hover:shadow-md disabled:opacity-60"
                >
                  <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-orange-50 ring-2 ring-white">
                    <Image
                      src="/teacher.png"
                      alt=""
                      width={36}
                      height={36}
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <span className="flex-1 text-left">
                    {demoLoading ? "Opening demo workspace…" : "Continue as demo teacher"}
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                </button>

                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-zinc-200" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-white px-3 text-xs font-medium text-zinc-400">
                      or sign in with email
                    </span>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-email"
                      className="text-sm font-medium text-zinc-700"
                    >
                      Work email
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@school.edu"
                      className="login-input w-full rounded-xl border border-zinc-200 bg-white/90 px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-password"
                      className="text-sm font-medium text-zinc-700"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="login-input w-full rounded-xl border border-zinc-200 bg-white/90 px-4 py-3 pr-11 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    fullWidth
                    disabled={loading || demoLoading}
                    className="!rounded-xl !py-3"
                  >
                    {loading ? "Signing in…" : "Sign in"}
                  </Button>
                </form>
              </div>
            </div>

            <p className="mt-6 text-center text-xs leading-relaxed text-zinc-400 lg:text-left">
              Secure teacher portal · Demo environment for evaluation
            </p>
          </div>
        </main>
      </div>

      <Toast
        open={loginSuccess}
        title="Signed in successfully!"
        message="Redirecting to your dashboard…"
        onClose={() => setLoginSuccess(false)}
        duration={2000}
      />
    </div>
  );
}
