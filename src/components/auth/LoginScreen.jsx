import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

export function LoginScreen() {
  const { signInWithEmail, signUpWithEmail, sendPasswordReset } = useWorkspace();

  const [mode, setMode] = useState("signin"); // "signin" | "signup" | "reset"
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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
          setSuccessMsg(`Password reset email sent to ${cleanEmail}. Check your inbox.`);
        } else {
          setError(res.error || "Could not send password reset email.");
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
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      setSubmitting(true);
      try {
        const res = await signUpWithEmail(cleanEmail, password, fullName.trim());
        if (!res.ok) {
          setError(res.error || "Failed to create account.");
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Sign In
    if (!password) {
      setError("Please enter your password.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await signInWithEmail(cleanEmail, password);
      if (!res.ok) {
        setError(res.error || "Invalid email or password.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#1D2125] p-4 text-[#B6C2CF]">
      <div className="w-full max-w-4xl grid gap-6 lg:grid-cols-12 items-stretch">
        {/* Left: Firebase Email/Password Auth Form */}
        <div className="lg:col-span-6 rounded-lg border border-[#38414A] bg-[#22272B] p-6 shadow-jira-modal flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded bg-[#579DFF] text-[#1D2125] font-extrabold text-sm">
                W
              </span>
              <div>
                <div className="text-[16px] font-bold text-[#DEE4EA]">Work Console</div>
                <div className="text-[11px] text-[#8C9BAB]">
                  Firebase Authentication &amp; Cloud Firestore
                </div>
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="mt-5 grid grid-cols-2 rounded-md border border-[#38414A] bg-[#161A1D] p-1 text-[12px] font-semibold">
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className={`rounded py-1.5 transition-colors ${
                  mode === "signin"
                    ? "bg-[#22272B] text-[#579DFF] shadow-sm"
                    : "text-[#8C9BAB] hover:text-[#DEE4EA]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`rounded py-1.5 transition-colors ${
                  mode === "signup"
                    ? "bg-[#22272B] text-[#579DFF] shadow-sm"
                    : "text-[#8C9BAB] hover:text-[#DEE4EA]"
                }`}
              >
                Create Account
              </button>
            </div>

            <h1 className="mt-5 text-[18px] font-bold text-[#DEE4EA]">
              {mode === "signin"
                ? "Sign in with Email & Password"
                : mode === "signup"
                ? "Create your workspace account"
                : "Reset your password"}
            </h1>
            <p className="mt-1 text-[12px] text-[#8C9BAB]">
              {mode === "signin"
                ? "Authenticated via Firebase Email/Password Auth."
                : mode === "signup"
                ? "Register with your email to sync with Cloud Firestore."
                : "Enter your account email and we will send a reset link."}
            </p>

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded border border-[#F87168]/40 bg-[#42221F] px-3 py-2 text-[12px] text-[#F87168]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="mt-4 flex items-center gap-2 rounded border border-[#4BCE97]/40 bg-[#1C3329] px-3 py-2 text-[12px] text-[#4BCE97]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              {mode === "signup" && (
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9BAB]" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Deepesh Yadav"
                      className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] pl-9 pr-3 text-[13px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9BAB]" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] pl-9 pr-3 text-[13px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                  />
                </div>
              </div>

              {mode !== "reset" && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                      Password
                    </label>
                    {mode === "signin" && (
                      <button
                        type="button"
                        onClick={() => switchMode("reset")}
                        className="text-[11px] font-semibold text-[#579DFF] hover:text-[#85B8FF]"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9BAB]" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === "signup" ? "Minimum 6 characters" : "Enter your password"}
                      className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] pl-9 pr-9 text-[13px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C9BAB] hover:text-[#DEE4EA]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === "signup" && (
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8C9BAB]">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9BAB]" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="h-9 w-full rounded border border-[#38414A] bg-[#1D2125] pl-9 pr-3 text-[13px] text-[#DEE4EA] focus:border-[#579DFF] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-9 w-full items-center justify-center gap-2 rounded bg-[#579DFF] text-[13px] font-bold text-[#1D2125] hover:bg-[#85B8FF] disabled:opacity-50 transition-colors"
              >
                {mode === "signup" && <UserPlus className="h-4 w-4" />}
                <span>
                  {submitting
                    ? "Please wait..."
                    : mode === "signin"
                    ? "Sign In"
                    : mode === "signup"
                    ? "Create Account"
                    : "Send Reset Email"}
                </span>
              </button>

              {mode === "reset" && (
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="w-full text-center text-[12px] font-semibold text-[#8C9BAB] hover:text-[#DEE4EA]"
                >
                  Back to Sign In
                </button>
              )}
            </form>
          </div>

          <div className="mt-6 flex items-center gap-2 border-t border-[#2C333A] pt-3 text-[11px] text-[#8C9BAB]">
            <Lock className="h-3.5 w-3.5 text-[#579DFF]" />
            <span>Protected by Firebase Auth &amp; Firestore Security Rules.</span>
          </div>
        </div>

        {/* Right: Firebase Backend & RBAC Overview */}
        <div className="lg:col-span-6 rounded-lg border border-[#38414A] bg-[#161A1D] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#2C333A] pb-3">
              <Database className="h-4 w-4 text-[#4BCE97]" />
              <h2 className="text-[14px] font-bold text-[#DEE4EA]">
                Firebase Backend Connected
              </h2>
            </div>

            <div className="grid gap-2.5 rounded-md border border-[#2C333A] bg-[#1D2125] p-3.5 text-[12px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#8C9BAB]">Firebase Project</span>
                <span className="font-mono font-semibold text-[#DEE4EA]">
                  dailytaskmanagment-7ef10
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#8C9BAB]">Auth Provider</span>
                <span className="rounded border border-[#4BCE97]/40 bg-[#1C3329] px-2 py-0.5 text-[11px] font-semibold text-[#4BCE97]">
                  Email / Password
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#8C9BAB]">Cloud Firestore</span>
                <span className="font-mono text-[11px] text-[#579DFF]">
                  (default) • Standard Native
                </span>
              </div>
            </div>

            <div className="rounded-md border border-[#2C333A] bg-[#1D2125] p-4 space-y-2.5 text-[12px]">
              <div className="flex items-center gap-2 font-bold text-[#DEE4EA]">
                <ShieldCheck className="h-4 w-4 text-[#579DFF]" />
                <span>Role-Based Access Control (RBAC)</span>
              </div>
              <div className="space-y-1.5 text-[11px] text-[#8C9BAB] leading-relaxed">
                <div>
                  <strong className="text-[#579DFF]">Super Admin:</strong> Full CRUD across all 21+ Spaces, Tasks, Kanban Columns, Team Roles &amp; Settings.
                </div>
                <div>
                  <strong className="text-[#4BCE97]">Manager:</strong> Create &amp; edit Spaces, manage Tasks, delete Tasks/Docs (no global Settings or Team Role admin).
                </div>
                <div>
                  <strong className="text-[#F5CD47]">Team Member:</strong> Access assigned Spaces, drag/update own tasks, collaborate via Comments &amp; Docs.
                </div>
                <div>
                  <strong className="text-[#B6C2CF]">Client / Viewer:</strong> Scoped to own Space, read-only Board &amp; Docs, submit requests via Forms &amp; Comments.
                </div>
              </div>
            </div>
          </div>

          <div className="rounded border border-[#38414A] bg-[#22272B] p-3.5 text-[11px] text-[#8C9BAB] leading-relaxed">
            <div className="font-bold text-[#DEE4EA] mb-1">First-Time Setup Tip</div>
            Sign up or sign in with{" "}
            <span className="font-mono text-[#579DFF]">ydeepesh0369@gmail.com</span> to activate
            the initial <strong className="text-[#DEE4EA]">Super Admin</strong> workspace and
            automatically provision the 21 agency client Spaces in Cloud Firestore. Pre-invited
            team members automatically receive their assigned role upon signing up.
          </div>
        </div>
      </div>
    </div>
  );
}
