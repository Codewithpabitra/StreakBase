import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const KEY = "streakbase-cookie-consent";

// Check this before loading any optional script, such as analytics
export const hasOptionalConsent = () => {
  try { return localStorage.getItem(KEY) === "all"; } catch { return false; }
};

const CookieConsent = () => {
  const [visible, setVisible] = useState(() => {
    try { return !localStorage.getItem(KEY); } catch { return true; }
  });

  // Block clicks, keyboard focus and scrolling behind the popup
  useEffect(() => {
    if (!visible) return;
    const root = document.getElementById("root");
    const html = document.documentElement;

    root?.setAttribute("inert", "");
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      root?.removeAttribute("inert");
      html.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [visible]);

  const choose = (value: "all" | "essential") => {
    try { localStorage.setItem(KEY, value); } catch { /* storage blocked */ }
    setVisible(false);
  };

  if (!visible) return null;

  // Rendered outside #root, so the popup itself stays clickable
  return createPortal(
    <div className="fixed inset-0 z-150 flex touch-none items-end justify-center overscroll-none p-3">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-title"
        className="relative w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-[0_8px_40px_rgba(0,0,0,0.18)]"
      >
        <button
          type="button"
          onClick={() => choose("essential")}
          aria-label="Close and use essential cookies only"
          className="absolute right-3 top-3 rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
        >
          <X size={18} />
        </button>

        <p id="cookie-title" className="pr-8 text-lg font-bold text-zinc-900">
          🍪 Cookies on StreakBase
        </p>
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          We use an essential cookie to keep you signed in. Optional cookies will
          only be used with your permission.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 text-sm font-semibold">
          <button type="button" onClick={() => choose("essential")}
            className="rounded-xl border border-zinc-200 py-2.5 text-zinc-700 hover:bg-zinc-50">
            Essential only
          </button>
          <button type="button" onClick={() => choose("all")}
            className="rounded-xl bg-linear-to-b from-blue-400 via-blue-500 to-blue-600 py-2.5 text-white">
            Accept all
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default CookieConsent;