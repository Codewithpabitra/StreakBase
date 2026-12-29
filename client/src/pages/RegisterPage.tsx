import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useAuth } from "../hooks/use-auth";
import { getGoogleAuthUrl } from "../services/auth.service";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, isRegistering } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await register({ name, email, password });
      navigate("/dashboard");
    } catch {
      setError("Registration failed. Please check your details.");
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fafbff] px-4 py-5 text-zinc-900 sm:px-6">
      {/* Background glow */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-100/70 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-100/60 blur-[100px]" />

      {/* Back to home */}
      <Link
        to="/"
        className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white/80 px-3 py-2 text-xs font-medium text-zinc-600 shadow-sm backdrop-blur transition hover:border-blue-200 hover:bg-white hover:text-blue-600 sm:left-6 sm:top-6 sm:text-sm"
      >
        <ArrowLeft size={16} />
        Back to home
      </Link>

      <div className="relative w-full max-w-[400px]">
        <Link to="/" className="mb-5 flex items-center justify-center gap-2">
          <img
            src="/images/logo.png"
            alt="StreakBase"
            className="h-8 w-8 rounded-lg object-contain"
          />
          <span className="text-lg font-bold tracking-tight">
            StreakBase
          </span>
        </Link>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_20px_70px_rgba(15,23,42,0.07)] sm:p-7">
          <div className="mb-6 text-center">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              Create your account
            </h1>
            <p className="mt-1.5 text-xs leading-5 text-zinc-500 sm:text-sm">
              Start building consistency with StreakBase.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700 sm:text-sm">
                Full name
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3.5 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700 sm:text-sm">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3.5 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-zinc-700 sm:text-sm">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3.5 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                placeholder="Create a password"
              />
              <p className="mt-1.5 text-[10px] text-zinc-400 sm:text-xs">
                Use at least 8 characters.
              </p>
            </div>

            {error && (
              <p className="rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-xs text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isRegistering}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-b from-blue-400 via-blue-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isRegistering ? "Creating account..." : "Create account"}
              {!isRegistering && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-200" />
            <span className="text-[10px] font-semibold tracking-wider text-zinc-400">
              OR CONTINUE WITH
            </span>
            <div className="h-px flex-1 bg-zinc-200" />
          </div>

          <button
            type="button"
            onClick={() => {
              window.location.href = getGoogleAuthUrl();
            }}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-xs font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 sm:text-sm"
          >
            <img
              src="/images/google.png"
              alt="Google"
              className="h-6 w-6 object-contain"
            />
            Continue with Google
          </button>

          <p className="mt-5 text-center text-xs text-zinc-500 sm:text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-blue-600 transition hover:text-blue-700"
            >
              Sign in
            </Link>
          </p>
        </div>

        <p className="mt-5 text-center text-[10px] text-zinc-400 sm:text-xs">
          Small steps. Consistent progress.
        </p>
      </div>
    </main>
  );
};

export default RegisterPage;