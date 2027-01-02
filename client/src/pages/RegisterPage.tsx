import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Camera, Eye, EyeOff, Loader2, UserRound, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useAuth } from "../hooks/use-auth";
import { getGoogleAuthUrl, uploadAvatar } from "../services/auth.service";

const input =
  "w-full rounded-lg border border-zinc-200 bg-zinc-50/70 px-3.5 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10";
const label = "mb-1.5 block text-xs font-semibold text-zinc-700 sm:text-sm";

const getRegisterError = (err: unknown) => {
  const res = axios.isAxiosError(err) ? err.response : undefined;
  if (!res) return "Can't reach StreakBase. Check your connection and try again.";
  if (res.status === 409) return "An account with this email already exists. Try signing in.";
  if (res.status === 429) return "Too many attempts. Please wait a minute.";
  if (res.status >= 500) return "Something went wrong on our side. Please try again.";
  return (
    res.data?.errors?.map((e: { message: string }) => e.message).join(". ") ||
    res.data?.message ||
    "Please check your details."
  );
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const rules = [
    { text: "8+ characters", ok: password.length >= 8 },
    { text: "Uppercase letter", ok: /[A-Z]/.test(password) },
    { text: "Lowercase letter", ok: /[a-z]/.test(password) },
    { text: "Number", ok: /[0-9]/.test(password) },
  ];

  // Instant preview of the chosen photo
  useEffect(() => {
    if (!photo) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const pickPhoto = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("That photo is over 5 MB. Try a smaller one.");
      return;
    }
    setPhotoError("");
    setPhoto(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const missing = rules.filter((r) => !r.ok).map((r) => r.text.toLowerCase());
    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (missing.length) {
      setError(`Your password still needs: ${missing.join(", ")}.`);
      return;
    }
    if (new TextEncoder().encode(password).length > 72) {
      setError("That password is too long. Please use a shorter one.");
      return;
    }

    setStatus("Creating account…");

    try {
      await register({ name, email, password });
    } catch (err) {
      setError(getRegisterError(err));
      setStatus("");
      return;
    }

    if (photo) {
      setStatus("Adding your photo…");
      try {
        queryClient.setQueryData(["auth", "user"], await uploadAvatar(photo));
      } catch {
        alert("Account created, but the photo didn't upload. Add it in Settings.");
      }
    }
    navigate("/dashboard", { replace: true });
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fafbff] px-4 py-16 text-zinc-900 sm:px-6">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-100/70 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-100/60 blur-[100px]" />

      <Link
        to="/"
        className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white/80 px-3 py-2 text-xs font-medium text-zinc-600 shadow-sm backdrop-blur transition hover:border-blue-200 hover:text-blue-600 sm:left-6 sm:top-6 sm:text-sm"
      >
        <ArrowLeft size={16} />
        Back to home
      </Link>

      <div className="relative w-full max-w-100">
        <Link to="/" className="mb-5 flex items-center justify-center gap-2">
          <img src="/images/logo.png" alt="StreakBase" className="h-8 w-8 rounded-lg object-contain" />
          <span className="text-lg font-bold tracking-tight">StreakBase</span>
        </Link>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_20px_70px_rgba(15,23,42,0.07)] sm:p-7">
          <div className="mb-5 text-center">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Create your account</h1>
            <p className="mt-1.5 text-xs text-zinc-500 sm:text-sm">Start building consistency with StreakBase.</p>
          </div>

          {/* Profile photo */}
          <div className="mb-5 flex flex-col items-center">
            <div className="relative">
              <label className="group block cursor-pointer rounded-full">
                <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-blue-300 bg-blue-50 text-blue-500 transition group-hover:scale-105 group-focus-within:ring-4 group-focus-within:ring-blue-200">
                  {preview
                    ? <img src={preview} alt="Your profile preview" className="h-full w-full object-cover" />
                    : <UserRound size={38} />}
                </span>
                <span className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-blue-600 p-2 text-white shadow">
                  <Camera size={14} />
                </span>
                <input type="file" accept="image/*" className="sr-only" aria-label="Choose profile photo"
                  disabled={!!status}
                  onChange={(e) => {
                    pickPhoto(e.target.files?.[0]);
                    e.target.value = "";
                  }} />
              </label>
              {photo && !status && (
                <button type="button" onClick={() => setPhoto(null)} aria-label="Remove photo"
                  className="absolute -right-1 -top-1 rounded-full border border-zinc-200 bg-white p-1 text-zinc-500 shadow hover:text-red-600">
                  <X size={14} />
                </button>
              )}
            </div>
            <p className="mt-2 text-xs font-semibold text-blue-600">
              {photo ? "Looking great! ✨" : "Add a photo (optional)"}
            </p>
            <p role="status" className={`text-[11px] ${photoError ? "text-red-600" : "text-zinc-400"}`}>
              {photoError || "Visible to community members. Max 5 MB."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="name" className={label}>Full name</label>
              <input id="name" type="text" required minLength={2} maxLength={50} autoComplete="name"
                value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder="Your name" />
            </div>

            <div>
              <label htmlFor="email" className={label}>Email address</label>
              <input id="email" type="email" required autoComplete="email"
                value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="you@example.com" />
            </div>

            <div>
              <label htmlFor="password" className={label}>Password</label>
              <div className="relative">
                <input id="password" type={showPassword ? "text" : "password"} required
                  autoComplete="new-password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${input} pr-11`} placeholder="Create a password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-blue-600">
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-1 text-[11px]">
                {rules.map((r) => (
                  <li key={r.text} className={r.ok ? "font-semibold text-emerald-600" : "text-zinc-400"}>
                    {r.ok ? "✓" : "○"} {r.text}
                  </li>
                ))}
              </ul>
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-xs text-red-600">
                {error}
              </p>
            )}

            <button type="submit" disabled={!!status}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-b from-blue-400 via-blue-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60">
              {status && <Loader2 size={16} className="animate-spin" />}
              {status || "Create account"}
              {!status && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-200" />
            <span className="text-[10px] font-semibold tracking-wider text-zinc-400">OR CONTINUE WITH</span>
            <div className="h-px flex-1 bg-zinc-200" />
          </div>

          <button type="button" onClick={() => { window.location.href = getGoogleAuthUrl(); }}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 sm:text-sm">
            <img src="/images/google.png" alt="" className="h-6 w-6 object-contain" />
            Continue with Google
          </button>

          <p className="mt-5 text-center text-xs text-zinc-500 sm:text-sm">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">Sign in</Link>
          </p>
        </div>

        <p className="mt-5 text-center text-[10px] text-zinc-400 sm:text-xs">Small steps. Consistent progress.</p>
      </div>
    </main>
  );
};

export default RegisterPage;