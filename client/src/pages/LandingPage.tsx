import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Activity,
  BarChart3,
  CalendarDays,
  Check,
  ChevronRight,
  Flame,
  Menu,
  MousePointer2,
  //   ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import {
  // FaGithub,
  FaInstagram,
  FaLinkedin,
} from "react-icons/fa6";
import InstallPWA from "../components/InstallPWA";
import NewYearInstallBadge from "../components/NewYearInstallBadge";

const shareMessage =
  "I'm building consistency with StreakBase — a simple way to track my daily goals, build streaks, and visualize my progress. Small steps. Consistent progress. 🚀";

const features = [
  {
    icon: Target,
    title: "Your goals, your way.",
    description:
      "Create separate trackers for coding, GATE preparation, fitness, reading, or anything you want to improve.",
    className: "bg-[#f0f5ff]",
    iconColor: "text-blue-600",
  },
  {
    icon: CalendarDays,
    title: "Every day counts.",
    description:
      "Record daily progress and build a visual history of your consistency. Never lose sight of your journey.",
    className: "bg-[#f0f9f3]",
    iconColor: "text-emerald-600",
  },
  {
    icon: Flame,
    title: "Keep your streak alive.",
    description:
      "Track current and longest streaks. Turn small daily actions into habits that actually last.",
    className: "bg-[#fff5ed]",
    iconColor: "text-orange-600",
  },
  {
    icon: BarChart3,
    title: "See your progress clearly.",
    description:
      "Understand your effort with yearly contribution graphs, activity history, and progress statistics.",
    className: "bg-[#f7f2ff]",
    iconColor: "text-violet-600",
  },
];

const LandingPage = () => {
  const [shareText, setShareText] = useState(shareMessage);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hint, setHint] = useState("");

  const websiteUrl =
    typeof window !== "undefined" ? window.location.origin : "";

  const encodedText = encodeURIComponent(shareText);
  const encodedUrl = encodeURIComponent(websiteUrl);

  const shareOnX = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const fullText = `${shareText}\n\n${websiteUrl}`;

  const copyShareText = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      return true;
    } catch {
      setHint("Couldn't copy automatically. Please copy the text above.");
      return false;
    }
  };

  const copyAndOpen = (url: string, message: string) => {
    const copying = copyShareText(); // start copying before the tab changes
    window.open(url, "_blank", "noopener,noreferrer");
    void copying.then((ok) => ok && setHint(message));
  };

  const shareOnLinkedIn = () =>
    copyAndOpen(
      `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(fullText)}`,
      "Text copied. If LinkedIn's post box is empty, just paste it.",
    );

  const shareOnInstagram = async () => {
  const isMobile = /android|iphone|ipad|ipod/i.test(navigator.userAgent);

  if (!isMobile || !navigator.share) {
    copyAndOpen(
      "https://www.instagram.com/",
      "Text copied! Create a post on Instagram and paste it as your caption.",
    );
    return;
  }

  void copyShareText(); // backup, in case Instagram drops the text

  try {
    await navigator.share({ text: fullText });
    setHint("If the text didn't appear in Instagram, just paste it.");
  } catch (error) {
    if ((error as Error).name !== "AbortError") {
      setHint("Couldn't open sharing. Paste the copied text in Instagram.");
    }
  }
};

  const closeMenu = () => {
    console.log("Mobile menu closed");
    setMenuOpen(false);
  };

  return (
    <main className="min-h-screen bg-white pt-[76px] text-[#171717]">
      {/* NAVBAR */}
      <header className="fixed left-0 right-0 top-0 z-50 w-full border-b border-zinc-100 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5"
            onClick={closeMenu}
          >
            <img
              src="/images/logo.png"
              alt="StreakBase"
              className="h-9 w-9 object-contain rounded-lg"
            />
            <span className="text-xl font-bold tracking-tight">StreakBase</span>
          </Link>

          <div className="hidden items-center gap-9 text-sm font-medium text-zinc-600 md:flex">
            <a href="#features" className="transition hover:text-black">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-black">
              How it works
            </a>
            <a href="#share" className="transition hover:text-black">
              Share progress
            </a>
          </div>

          <div className="hidden items-center gap-5 md:flex">
            <InstallPWA />

            <Link
              to="/login"
              className="text-sm font-semibold text-zinc-700 transition hover:text-black"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1 rounded-xl px-4 py-3 text-sm font-semibold text-white  bg-linear-to-b from-blue-400 via-blue-500 to-blue-600"
            >
              Get started
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border border-zinc-200 p-2 md:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="border-t border-zinc-100 bg-white px-5 py-5 md:hidden">
            <div className="flex flex-col gap-5 text-sm font-medium">
              <a href="#features" onClick={closeMenu}>
                Features
              </a>
              <a href="#how-it-works" onClick={closeMenu}>
                How it works
              </a>
              <a href="#share" onClick={closeMenu}>
                Share progress
              </a>
              <div onClick={(event) => event.stopPropagation()}>
                <InstallPWA />
              </div>
              <Link to="/login" onClick={closeMenu}>
                Log in
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="inline-flex items-center gap-1 rounded-xl  px-4 py-3 text-sm font-semibold text-white  bg-linear-to-b from-blue-400 via-blue-500 to-blue-600 justify-center"
              >
                Get started free
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="relative isolate overflow-hidden px-5 pb-20 pt-18 sm:pt-20 lg:pb-28">
        {/* Full-visibility background image */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[url('/images/hero-window.jpeg')] bg-cover bg-center bg-no-repeat opacity-90" />

        {/* Soft gradient for text readability */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-white/15 via-transparent to-white/70" />

        {/* Blue ambient glow */}
        <div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-112.5 w-225 -translate-x-1/2 rounded-full bg-blue-100/20 blur-[120px]" />

        <div className="relative mx-auto max-w-5xl text-center">
          <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-[1.08] tracking-[-0.055em] text-zinc-950 sm:text-6xl lg:text-[76px]">
            Turn your{" "}
            <img
              src="/images/logo.png"
              alt="StreakBase"
              className="inline h-9 w-9 rotate-15 rounded-lg object-contain sm:h-13 sm:w-13"
            />{" "}
            daily
            <br />
            effort into progress.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-zinc-700 sm:mt-7 sm:text-lg sm:leading-8">
            Build better habits, stay consistent, and visualize every small win.
            One day at a time, one streak at a time.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center gap-1 rounded-xl bg-linear-to-b from-blue-400 via-blue-500 to-blue-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 sm:text-sm"
            >
              Start building consistency
              <ArrowRight size={16} />
            </Link>

            <a
              href="#how-it-works"
              className="inline-flex items-center gap-1 rounded-xl border border-white/70 bg-white/70 px-4 py-3 text-xs font-semibold text-zinc-900 shadow-sm backdrop-blur-md transition hover:bg-white sm:text-sm"
            >
              Explore how it works
              <ChevronRight size={16} />
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-zinc-700">
            <span className="flex items-center gap-1.5">
              <Check size={14} className="text-emerald-600" />
              Free to get started
            </span>
            <span className="flex items-center gap-1.5">
              <Check size={14} className="text-emerald-600" />
              Track your own goals
            </span>
            <span className="flex items-center gap-1.5">
              <Check size={14} className="text-emerald-600" />
              Visualize your journey
            </span>
          </div>
        </div>

        <NewYearInstallBadge />

        {/* DASHBOARD PREVIEW */}
        <div className="relative mx-auto mt-10 max-w-6xl">
          <div className="mt-15  overflow-hidden rounded-3xl border border-zinc-200 bg-white p-3 shadow-xl shadow-zinc-900/5">
            <img
              src="/images/dashboard.png"
              alt="StreakBase workspace"
              className="w-full rounded-2xl"
            />
          </div>

          <div className="absolute -bottom-9 -right-3 hidden w-[34%] overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-900/15 sm:block lg:-right-8">
            <img
              src="/images/dashboard-contribution.png"
              alt="StreakBase contribution heatmap"
              className="h-auto w-full"
            />
          </div>
        </div>
      </section>

      {/* SMALL INTRO STRIP */}
      <section className="border-y border-zinc-100 bg-[#fafafa] px-5 py-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm text-zinc-500">
          <span className="font-semibold text-zinc-800">
            Make consistency visible.
          </span>
          <span className="flex items-center gap-2">
            <Activity size={16} /> Daily activity
          </span>
          <span className="flex items-center gap-2">
            <Flame size={16} /> Streak tracking
          </span>
          <span className="flex items-center gap-2">
            <TrendingUp size={16} /> Yearly progress
          </span>
        </div>
      </section>

      {/* FEATURES / BENTO */}
      <section id="features" className="px-5 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Everything in one place
            </span>
            <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Make progress a habit.
            </h2>
            <p className="mt-5 leading-7 text-zinc-500">
              Less overthinking. More doing. StreakBase gives you a simple space
              to focus on what matters and keep showing up.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="group rounded-3xl border border-zinc-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-900/5"
                >
                  <div
                    className={`mb-8 flex h-12 w-12 items-center justify-center rounded-2xl ${feature.className} ${feature.iconColor}`}
                  >
                    <Icon size={23} />
                  </div>
                  <h3 className="text-lg font-bold tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-zinc-500">
                    {feature.description}
                  </p>
                  <div className="mt-7 flex items-center gap-1 text-xs font-semibold text-zinc-400 transition group-hover:text-blue-600">
                    Stay consistent
                    <ArrowUpRight size={14} />
                  </div>
                </article>
              );
            })}
          </div>

          {/* BENTO FEATURE ROW */}
          <div className="mt-4 grid gap-4 lg:grid-cols-5">
            <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-[#f4f7ff] p-8 lg:col-span-3 lg:p-10">
              <div className="relative z-10 max-w-sm">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                  <BarChart3 size={22} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight">
                  Your year, at a glance.
                </h3>
                <p className="mt-3 text-sm leading-7 text-zinc-500">
                  Every square tells a story. See your daily effort transform
                  into a beautiful yearly contribution graph.
                </p>
              </div>

              <img
                src="/images/dashboard-contribution.png"
                alt="Yearly contribution graph"
                className="relative mt-8 w-full rounded-xl border border-zinc-200 shadow-lg shadow-blue-900/5"
              />
            </div>

            <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#111827] p-8 text-white lg:col-span-2 lg:p-10">
              <div>
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-orange-300">
                  <Flame size={22} />
                </div>
                <h3 className="text-2xl font-bold tracking-tight">
                  Don't break the chain.
                </h3>
                <p className="mt-3 text-sm leading-7 text-zinc-400">
                  Small wins compound. Keep your streak alive and challenge
                  yourself to show up every day.
                </p>
              </div>

              <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                <div className="flex items-center justify-between text-sm text-zinc-400">
                  Current streak
                  <Flame size={18} className="text-orange-400" />
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-5xl font-bold">07</span>
                  <span className="text-sm text-zinc-400">days</span>
                </div>
                <div className="mt-5 flex gap-2">
                  {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
                    <div
                      key={`${day}-${index}`}
                      className="flex h-8 flex-1 items-center justify-center rounded-lg bg-emerald-400/15 text-xs font-semibold text-emerald-300"
                    >
                      {index === 6 ? <Check size={14} /> : day}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="border-y border-zinc-100 bg-[#fafafa] px-5 py-24 lg:py-32"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Simple by design
            </span>
            <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              How StreakBase works.
            </h2>
            <p className="mt-5 text-zinc-500">
              Three simple steps. A better way to stay consistent.
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            {[
              {
                number: "01",
                icon: Target,
                title: "Create your trackers",
                description:
                  "Choose what you want to improve. Create a tracker for each goal and give it your own color.",
              },
              {
                number: "02",
                icon: MousePointer2,
                title: "Show up every day",
                description:
                  "Record your daily activity. A small action today is a step closer to the person you want to become.",
              },
              {
                number: "03",
                icon: TrendingUp,
                title: "Watch yourself grow",
                description:
                  "See your streaks, contribution graph, and yearly progress. Let your consistency speak for itself.",
              },
            ].map((step) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative">
                  <div className="mb-7 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                      <Icon size={21} />
                    </div>
                    <span className="text-4xl font-bold tracking-tight text-zinc-300">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-zinc-500">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-20 overflow-hidden rounded-3xl border border-zinc-200 bg-white p-3 shadow-xl shadow-zinc-900/5">
            <img
              src="/images/dashboard.png"
              alt="StreakBase workspace"
              className="w-full rounded-2xl"
            />
          </div>
        </div>
      </section>

      {/* SOCIAL SHARING */}
      <section id="share" className="px-5 py-24 lg:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Progress worth sharing
            </span>
            <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Your consistency.
              <br />
              <span className="text-blue-600">Your story.</span>
            </h2>
            <p className="mt-6 max-w-lg leading-8 text-zinc-500">
              Every milestone deserves to be celebrated. Share your journey with
              your community and inspire someone else to start showing up.
            </p>

            <div className="mt-9 flex items-center gap-3">
              <div className="flex -space-x-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-blue-100 text-blue-700">
                  <FaLinkedin size={16} />
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-zinc-100 text-zinc-800">
                  <span className="font-bold">𝕏</span>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-pink-100 text-pink-600">
                  <FaInstagram size={16} />
                </div>
              </div>
              <span className="text-sm text-zinc-500">
                Celebrate your small wins.
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-[#fafafa] p-6 shadow-xl shadow-zinc-900/5 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold">Share your progress</h3>
                <p className="mt-1 text-xs text-zinc-500">
                  Make it yours before sharing.
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Sparkles size={19} />
              </div>
            </div>

            <label
              htmlFor="share-caption"
              className="mb-2 mt-7 block text-xs font-semibold text-zinc-600"
            >
              YOUR POST
            </label>

            <textarea
              id="share-caption"
              value={shareText}
              onChange={(event) => setShareText(event.target.value)}
              rows={6}
              className="w-full resize-y rounded-2xl border border-zinc-200 bg-white p-4 text-sm leading-7 text-zinc-700 outline-none transition placeholder:text-zinc-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />

            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                {
                  label: "LinkedIn",
                  onClick: shareOnLinkedIn,
                  icon: <FaLinkedin size={20} />,
                  color: "bg-blue-100 text-[#0A66C2]",
                },
                {
                  label: "X / Twitter",
                  onClick: shareOnX,
                  icon: <span className="text-lg font-bold">𝕏</span>,
                  color: "bg-zinc-100 text-zinc-900",
                },
                {
                  label: "Instagram",
                  onClick: shareOnInstagram,
                  icon: <FaInstagram size={20} />,
                  color: "bg-pink-100 text-pink-600",
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="group flex flex-col items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-2 py-4 text-[11px] font-semibold text-zinc-700 transition hover:-translate-y-0.5 hover:shadow-md active:scale-95 sm:text-xs"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full transition group-hover:rotate-6 group-hover:scale-110 ${item.color}`}
                  >
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              ))}
            </div>

            {hint && (
              <p
                role="status"
                className="mt-3 rounded-xl bg-blue-50 px-3 py-2 text-center text-xs text-blue-700"
              >
                {hint}
              </p>
            )}

            <button
              onClick={copyShareText}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#111827] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#111827]/90"
            >
              {copied ? <Check size={17} /> : <Zap size={17} />}
              {copied ? "Copied to clipboard!" : "Copy post text"}
            </button>

            <p className="mt-4 text-center text-[11px] leading-5 text-zinc-400">
              Instagram requires you to paste your caption manually. You control
              what gets published.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-24">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-4xl bg-[#111827] px-6 py-16 text-center text-white sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-20 -top-40 h-96 w-96 rounded-full bg-blue-500/20 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-indigo-500/20 blur-[100px]" />

          <div className="relative">
            <div className="mx-auto mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
              <Activity size={27} className="text-blue-300" />
            </div>

            <h2 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
              Your next chapter starts with one day.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-400 sm:text-base">
              Stop waiting for the perfect moment. Start small, stay consistent,
              and make your progress visible.
            </p>

            <Link
              to="/register"
              className="inline-flex items-center gap-1 rounded-xl  px-4 py-3 text-sm font-semibold text-black bg-white mt-8"
            >
              Start your journey
              <ArrowRight size={17} />
            </Link>

            <p className="mt-5 text-xs text-zinc-500">
              Free to get started. Built for consistency.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-zinc-100 bg-[#fafafa] px-5 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <img
                  src="/images/logo.png"
                  alt="StreakBase"
                  className="h-9 w-9 object-contain rounded-lg"
                />
                <span className="text-xl font-bold tracking-tight">
                  StreakBase
                </span>
              </Link>

              <p className="mt-4 max-w-sm text-sm leading-7 text-zinc-500">
                A simple space to build better habits, track your progress, and
                become more consistent every day.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold">Explore</h4>
              <div className="mt-5 flex flex-col gap-3 text-sm text-zinc-500">
                <a href="#features" className="hover:text-blue-600">
                  Features
                </a>
                <a href="#how-it-works" className="hover:text-blue-600">
                  How it works
                </a>
                <a href="#share" className="hover:text-blue-600">
                  Share progress
                </a>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold">Get started</h4>
              <div className="mt-5 flex flex-col gap-3 text-sm text-zinc-500">
                <Link to="/register" className="hover:text-blue-600">
                  Create account
                </Link>
                <Link to="/login" className="hover:text-blue-600">
                  Log in
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-4 border-t border-zinc-200 pt-7 text-xs text-zinc-400 sm:flex-row">
            <p>
              © {new Date().getFullYear()} StreakBase. Built for consistency.
            </p>
            <p>Small steps. Consistent progress.</p>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default LandingPage;
