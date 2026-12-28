import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GitBranchIcon } from "lucide-react";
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
    <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111113] p-8">
        <div className="mb-8 text-center">
          <GitBranchIcon className="mx-auto mb-4 h-9 w-9 text-sky-400" />
          <h1 className="text-2xl font-semibold">Create your account</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Start building consistency with StreakBase.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-zinc-300">Name</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-sky-400"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-sky-400"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-sky-400"
              placeholder="Create a password"
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isRegistering}
            className="w-full rounded-lg bg-sky-500 py-3 font-semibold text-black transition hover:bg-sky-400 disabled:opacity-50"
          >
            {isRegistering ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-zinc-800" />
          <span className="text-xs text-zinc-500">OR</span>
          <div className="h-px flex-1 bg-zinc-800" />
        </div>

        <button
          type="button"
          onClick={() => {
            window.location.href = getGoogleAuthUrl();
          }}
          className="w-full rounded-lg border border-zinc-700 py-3 text-sm transition hover:bg-zinc-800"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-zinc-400">
          Already have an account?{" "}
          <Link to="/login" className="text-sky-400 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
};

export default RegisterPage;