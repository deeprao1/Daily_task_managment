import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { WorldMapBackground } from "./WorldMapBackground";

const W_MATRIX = [
  [1, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1],
  [1, 0, 0, 1, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1],
  [1, 0, 1, 0, 1, 0, 1],
  [1, 1, 0, 0, 0, 1, 1],
  [0, 1, 0, 0, 0, 1, 0],
];

function HalftoneLogo() {
  const [hovered, setHovered] = useState(false);
  const [idlePulse, setIdlePulse] = useState(false);

  // Periodic subtle ambient ripple across the halftone logo when idle
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const interval = window.setInterval(() => {
      setIdlePulse(true);
      window.setTimeout(() => setIdlePulse(false), 950);
    }, 4500);

    return () => window.clearInterval(interval);
  }, []);

  const isRippling = hovered || idlePulse;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#0B0E14] shadow-inner transition-all duration-300 hover:scale-105 hover:border-[#38BDF8]/50 hover:shadow-[0_0_20px_rgba(56,189,248,0.22)]"
      title="Work Console"
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 30 30"
        className="overflow-visible"
        aria-hidden="true"
      >
        {W_MATRIX.map((row, rIdx) =>
          row.map((active, cIdx) => {
            const cx = 3 + cIdx * 4;
            const cy = 3 + rIdx * 4;
            const distFromCenter = Math.hypot(cIdx - 3, rIdx - 3);
            const delayMs = Math.round(distFromCenter * 45);
            const isOuterRing = distFromCenter > 2.4;

            if (!active) {
              return (
                <circle
                  key={`${rIdx}-${cIdx}`}
                  cx={cx}
                  cy={cy}
                  r={0.8}
                  fill={isRippling ? "rgba(56, 189, 248, 0.24)" : "rgba(148, 163, 184, 0.14)"}
                  style={{
                    transition: "fill 280ms ease, transform 280ms ease",
                    transitionDelay: `${delayMs}ms`,
                  }}
                />
              );
            }

            const hoverColor = isOuterRing ? "#A855F7" : "#38BDF8";
            return (
              <circle
                key={`${rIdx}-${cIdx}`}
                cx={cx}
                cy={cy}
                r={hovered ? 1.65 : idlePulse ? 1.55 : 1.4}
                fill={isRippling ? hoverColor : "#F8FAFC"}
                style={{
                  transformOrigin: `${cx}px ${cy}px`,
                  transform: isRippling ? "scale(1.12)" : "scale(1)",
                  transition: "fill 280ms ease, r 280ms ease, transform 280ms ease",
                  transitionDelay: `${delayMs}ms`,
                }}
              />
            );
          })
        )}
      </svg>
    </div>
  );
}

export function LoginScreen() {
  const { signInWithEmail, signUpWithEmail, sendPasswordReset } = useWorkspace();

  const [mode, setMode] = useState("signin"); // "signin" | "signup" | "reset"
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccessMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (mode === "reset") {
      setSubmitting(true);
      try {
        const res = await sendPasswordReset(cleanEmail);
        if (res.ok) {
          setSuccessMsg(`Password reset link sent to ${cleanEmail}.`);
        } else {
          setError(res.error || "Unable to send password reset email.");
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === "signup") {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      setSubmitting(true);
      try {
        const res = await signUpWithEmail(cleanEmail, password, fullName.trim());
        if (!res.ok) {
          setError(res.error || "Unable to create account.");
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await signInWithEmail(cleanEmail, password);
      if (!res.ok) {
        setError(res.error || "Incorrect email or password.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitLabel = submitting
    ? mode === "signin"
      ? "Signing in..."
      : mode === "signup"
      ? "Creating account..."
      : "Sending link..."
    : mode === "signin"
    ? "Sign In"
    : mode === "signup"
    ? "Create Account"
    : "Send Reset Link";

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#090B0E] p-4 text-[#F8FAFC]">
      <WorldMapBackground />

      <div className="animate-card-enter relative z-10 w-full max-w-[400px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11151C]/[0.88] p-7 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
        {/* Specular 1px top light accent + subtle traveling sheen */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden bg-gradient-to-r from-transparent via-[#38BDF8]/40 to-transparent">
          <div className="animate-specular-sweep h-full w-1/2 bg-gradient-to-r from-transparent via-[#7DD3FC] to-transparent" />
        </div>

        {/* Header with Recessed Halftone Dot-Matrix W Badge */}
        <div className="flex items-center gap-3">
          <HalftoneLogo />
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#F8FAFC]">
              Work Console
            </h1>
          </div>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-[#94A3B8]">
          {mode === "reset"
            ? "Enter your email address and we'll send you a reset link."
            : "Sign in to your workspace to manage projects and tasks"}
        </p>

        {/* Segmented Mode Switcher */}
        {mode !== "reset" && (
          <div className="mt-5 grid grid-cols-2 rounded-xl border border-white/[0.06] bg-[#0B0E14] p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className={`rounded-lg py-1.5 transition-all duration-200 ${
                mode === "signin"
                  ? "border border-white/[0.08] bg-[#1B222D] text-[#F8FAFC] shadow-sm"
                  : "border border-transparent text-[#64748B] hover:text-[#CBD5E1]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`rounded-lg py-1.5 transition-all duration-200 ${
                mode === "signup"
                  ? "border border-white/[0.08] bg-[#1B222D] text-[#F8FAFC] shadow-sm"
                  : "border border-transparent text-[#64748B] hover:text-[#CBD5E1]"
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Animated Form Body */}
        <form key={mode} onSubmit={handleSubmit} className="animate-panel-switch mt-5 space-y-4">
          {mode === "signup" && (
            <div className="space-y-1.5">
              <label
                htmlFor="auth-fullname"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Full Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Morgan"
                className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0B0E14]/90 px-3 text-sm text-[#F8FAFC] placeholder-[#475569] transition focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-[#CBD5E1]"
            >
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0B0E14]/90 px-3 text-sm text-[#F8FAFC] placeholder-[#475569] transition focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20"
            />
          </div>

          {mode !== "reset" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Password
                </label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => switchMode("reset")}
                    className="text-xs font-medium text-[#38BDF8] hover:text-[#7DD3FC] transition-colors"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "At least 6 characters" : "Enter your password"}
                  className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0B0E14]/90 pl-3 pr-10 text-sm text-[#F8FAFC] placeholder-[#475569] transition focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#64748B] hover:text-[#CBD5E1] transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="animate-panel-switch flex items-center gap-2 rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="animate-panel-switch flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="group relative flex h-10 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-sm font-medium text-white shadow-[0_0_24px_rgba(37,99,235,0.35)] transition-all hover:from-[#3B82F6] hover:to-[#60A5FA] hover:shadow-[0_0_30px_rgba(56,189,248,0.45)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{submitLabel}</span>
          </button>

          {mode === "reset" && (
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className="flex w-full items-center justify-center gap-1.5 pt-1 text-xs font-medium text-[#64748B] hover:text-[#CBD5E1] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </button>
          )}
        </form>
      </div>

      {/* Minimal Footer */}
      <p className="relative z-10 mt-5 text-center text-xs text-[#64748B]">
        Need workspace access? Contact your administrator.
      </p>
    </div>
  );
}
