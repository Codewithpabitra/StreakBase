import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download } from "lucide-react";
import {
  getInstallPrompt,
  clearInstallPrompt,
  subscribeToInstallPrompt,
} from "../lib/pwa-install";

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (window.navigator as Navigator & { standalone?: boolean })
    .standalone === true;

const isIOSDevice = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const InstallPWA = () => {
  const [showHelp, setShowHelp] = useState(false);
  const [installed, setInstalled] = useState(isStandalone);
  const [preparing, setPreparing] = useState(
    () => !getInstallPrompt() && !isIOSDevice(),
  );

  useEffect(() => {
    // Stop waiting after 5s, so the button never stays stuck
    const timer = window.setTimeout(() => setPreparing(false), 5000);

    const unsubscribe = subscribeToInstallPrompt((prompt) => {
      if (prompt) setPreparing(false);
    });

    const markInstalled = () => {
      setInstalled(true);
      setShowHelp(false);
    };
    window.addEventListener("appinstalled", markInstalled);

    // Detects an existing install when browsing in a normal tab
    const nav = navigator as Navigator & {
      getInstalledRelatedApps?: () => Promise<unknown[]>;
    };
    nav
      .getInstalledRelatedApps?.()
      .then((apps) => {
        if (apps.length > 0) markInstalled();
      })
      .catch(() => {});

    return () => {
      window.clearTimeout(timer);
      unsubscribe();
      window.removeEventListener("appinstalled", markInstalled);
    };
  }, []);

  const handleInstall = async () => {
    const prompt = getInstallPrompt();

    if (!prompt) {
      setShowHelp(true);
      return;
    }

    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch (error) {
      console.error("StreakBase installation error:", error);
      setShowHelp(true);
    } finally {
      clearInstallPrompt(); // a prompt works only once
    }
  };

  if (installed) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleInstall}
        disabled={preparing}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 disabled:cursor-wait disabled:opacity-60"
      >
        <Download size={16} />
        {preparing ? "Getting ready…" : "Install app"}
      </button>

      {showHelp &&
        createPortal(
          <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 px-5 backdrop-blur-sm">
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-zinc-900">
                Install StreakBase
              </h2>
              <p className="mt-3 text-sm leading-6 text-zinc-600">
                {isIOSDevice()
                  ? "Tap the Share icon, choose “Add to Home Screen”, then tap Add."
                  : "Already installed? Open StreakBase from your apps. If not, choose “Install” or “Add to Home screen” in your browser menu."}
              </p>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Got it
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default InstallPWA;