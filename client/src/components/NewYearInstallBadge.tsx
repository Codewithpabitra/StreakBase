import { useEffect, useState } from "react";
import { X } from "lucide-react";
import InstallPWA from "./InstallPWA";

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (window.navigator as Navigator & { standalone?: boolean })
    .standalone === true;

const NewYearInstallBadge = () => {
  const [visible, setVisible] = useState(() => !isStandalone());

  useEffect(() => {
    const hide = () => setVisible(false);
    window.addEventListener("appinstalled", hide);
    return () => window.removeEventListener("appinstalled", hide);
  }, []);

  if (!visible) return null;

  return (
    <aside className="relative mx-auto mt-8 w-full max-w-64 rounded-3xl border border-white/80 bg-white/80 p-5 text-center shadow-xl shadow-blue-900/10 backdrop-blur-md xl:absolute xl:right-6 xl:top-24 xl:mt-0 xl:w-56 xl:rotate-2 xl:transition-transform xl:hover:rotate-0">
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Close"
        className="absolute right-2 top-2 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
      >
        <X size={14} />
      </button>

      <div className="text-3xl" aria-hidden="true">🎉</div>

      <p className="mt-2 text-sm font-bold text-zinc-900">
        Happy New Year 2027!
      </p>
      <p className="mb-4 mt-2 text-xs leading-5 text-zinc-600">
        New year, new streak. Start small and keep showing up ✨
      </p>

      <InstallPWA />
    </aside>
  );
};

export default NewYearInstallBadge;