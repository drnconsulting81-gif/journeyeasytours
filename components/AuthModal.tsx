"use client";

import React, { useState } from "react";
import { Compass, Lock, Mail, Phone, User, X } from "lucide-react";
import type { UserProfile } from "@/lib/types";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (user: UserProfile) => void;
}

export default function AuthModal({
  open,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [googlePromptOpen, setGooglePromptOpen] = useState(false);
  const [googleName, setGoogleName] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function submitEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "signup"
            ? { action: "register", name, email, phone, password }
            : { action: "login", email, password }
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Authentication failed.");
      } else if (json.user) {
        onAuthenticated(json.user);
        onClose();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function submitGoogleAuth(gName: string, gEmail: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "google",
          name: gName,
          email: gEmail,
        }),
      });
      const json = await res.json();
      if (res.ok && json.user) {
        onAuthenticated(json.user);
        setGooglePromptOpen(false);
        onClose();
      } else {
        setError(json.error || "Google sign-in failed.");
      }
    } catch {
      setError("Network error during Google sign-in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-[#05203C] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0062E3] flex items-center justify-center">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-extrabold leading-tight">
                {mode === "login"
                  ? "Sign in to JourneyEasyTours"
                  : "Create your travel profile"}
              </h3>
              <p className="text-xs text-slate-300">
                Save trips, price alerts &amp; faster checkouts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
            aria-label="Close sign in"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Google Sign-In Button */}
          {!googlePromptOpen ? (
            <button
              type="button"
              disabled={loading}
              onClick={() => setGooglePromptOpen(true)}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#05203C] font-bold text-sm flex items-center justify-center gap-2.5 shadow-sm transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#05203C]">
                  Sign in with Google Account
                </span>
                <button
                  type="button"
                  onClick={() => setGooglePromptOpen(false)}
                  className="text-xs text-slate-500 hover:text-[#05203C] cursor-pointer"
                >
                  Back
                </button>
              </div>
              <input
                type="text"
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                placeholder="Your Full Name (e.g. Rahul Verma)"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
              />
              <input
                type="email"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="Google Email (e.g. name@gmail.com)"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
              />
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  submitGoogleAuth(
                    googleName || "JourneyEasy Traveler",
                    googleEmail || "traveler@gmail.com"
                  )
                }
                className="w-full py-2 rounded-lg bg-[#0062E3] hover:bg-[#0052BF] text-white text-xs font-bold cursor-pointer"
              >
                {loading ? "Signing in..." : "Confirm Google Sign-In"}
              </button>
            </div>
          )}

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="px-3 bg-white text-xs font-semibold text-slate-400 uppercase">
              or
            </span>
          </div>

          {/* Login / Create Account Tabs */}
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === "login"
                  ? "bg-white text-[#05203C] shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === "signup"
                  ? "bg-white text-[#05203C] shadow-sm"
                  : "text-slate-600"
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={submitEmailAuth} className="space-y-3">
            {mode === "signup" && (
              <>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name *"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                  />
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone / WhatsApp (Optional)"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                  />
                </div>
              </>
            )}

            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address *"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  mode === "signup"
                    ? "Create password (min 6 chars) *"
                    : "Password *"
                }
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] disabled:bg-slate-400 text-white font-bold text-sm cursor-pointer transition-colors"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Log in"
                : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
