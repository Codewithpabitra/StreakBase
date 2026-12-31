export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

type Listener = (prompt: BeforeInstallPromptEvent | null) => void;

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<Listener>();

const setPrompt = (prompt: BeforeInstallPromptEvent | null) => {
  deferredPrompt = prompt;
  listeners.forEach((listener) => listener(deferredPrompt));
};

window.addEventListener("beforeinstallprompt", (event: Event) => {
  event.preventDefault();
  setPrompt(event as BeforeInstallPromptEvent); // always keep the newest
});

window.addEventListener("appinstalled", () => setPrompt(null));

export const getInstallPrompt = () => deferredPrompt;
export const clearInstallPrompt = () => setPrompt(null);

export const subscribeToInstallPrompt = (listener: Listener) => {
  listeners.add(listener);
  listener(deferredPrompt);
  return () => {
    listeners.delete(listener);
  };
};

window.addEventListener("beforeinstallprompt", (event: Event) => {
  console.log("StreakBase: install prompt received"); // add this
  event.preventDefault();
  setPrompt(event as BeforeInstallPromptEvent);
});