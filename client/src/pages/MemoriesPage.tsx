import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, Camera, Trash2, X } from "lucide-react";
import {
  addMemory,
  deleteMemory,
  getMemories,
  type Memory,
} from "../lib/memories-api";
import CameraCapture from "../components/CameraCapture";

const today = () => new Date().toLocaleDateString("en-CA");

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00`).toLocaleDateString("en-US", options);

const animations = `
@keyframes pop { from { opacity: 0; transform: translateY(16px) scale(.94); } }
@keyframes float { 50% { transform: translateY(-8px) rotate(6deg); } }
.pop { animation: pop .45s ease-out backwards; }
.float { display: inline-block; animation: float 3s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .pop, .float { animation: none; } }
`;

const field =
  "w-full rounded-2xl border border-pink-200 bg-white p-3 text-sm text-zinc-900 scheme-light outline-none placeholder:text-zinc-500 focus:ring-4 focus:ring-pink-100";

const MemoriesPage = () => {
  const client = useQueryClient();
  const [caption, setCaption] = useState("");
  const [date, setDate] = useState(today);
  const [selected, setSelected] = useState<Memory | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const {
    data = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["memories"],
    queryFn: getMemories,
  });
  const refresh = () => client.invalidateQueries({ queryKey: ["memories"] });

  const add = useMutation({
    mutationFn: (file: File) => addMemory(file, caption.trim(), date),
    onSuccess: () => {
      setCaption("");
      refresh();
    },
  });
  const remove = useMutation({ mutationFn: deleteMemory, onSuccess: refresh });

  // Full-screen view: close with Esc and stop background scrolling
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [selected]);

  const months = new Map<string, Memory[]>();
  for (const m of [...data].sort((a, b) => a.date.localeCompare(b.date))) {
    const key = format(m.date, { month: "long", year: "numeric" });
    months.set(key, [...(months.get(key) ?? []), m]);
  }

  return (
    <main className="min-h-screen bg-linear-to-b from-pink-50 via-blue-50 to-white px-4 py-10 text-zinc-900">
      <style>{animations}</style>

      <div className="mx-auto max-w-5xl">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 shadow-sm transition hover:-translate-x-1 hover:text-pink-600"
        >
          <ArrowLeft size={16} />
          Dashboard
        </Link>
        <h1 className="text-center text-3xl font-bold text-zinc-900 sm:text-4xl">
          My Memories <span className="float">📸</span>
        </h1>
        <p className="mt-2 text-center text-sm text-zinc-600">
          Little moments from a year of showing up ✨
        </p>

        <div className="pop mx-auto mt-8 flex max-w-md flex-col gap-3 rounded-4xl border-2 border-dashed border-pink-200 bg-white p-5 shadow-xl shadow-pink-200/40">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={80}
            aria-label="Caption"
            placeholder="What made today special? 💭"
            className={field}
          />
          <input
            type="date"
            value={date}
            max={today()}
            aria-label="Date"
            onChange={(e) => setDate(e.target.value)}
            className={field}
          />
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCameraOpen(true)}
              disabled={!date || add.isPending}
              className="flex items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-pink-600 to-violet-600 p-3 text-sm font-semibold text-white transition active:scale-95 disabled:opacity-60"
            >
              <Camera size={18} /> Camera
            </button>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-pink-300 bg-pink-50 p-3 text-sm font-semibold text-pink-700 transition active:scale-95">
              🖼️ Gallery
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={!date || add.isPending}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) add.mutate(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>

          {add.isPending && (
            <p className="text-center text-xs text-zinc-600">
              Saving your moment… ✨
            </p>
          )}

          {cameraOpen && (
            <CameraCapture
              onCapture={(file) => add.mutate(file)}
              onClose={() => setCameraOpen(false)}
            />
          )}
          {(add.error || remove.error) && (
            <p className="text-center text-xs text-red-600">
              {(add.error ?? remove.error)?.message}
            </p>
          )}
        </div>

        {(isPending || isError || data.length === 0) && (
          <p className="mt-12 text-center text-zinc-600">
            {isPending
              ? "Opening your scrapbook… 📖"
              : isError
                ? "Couldn't load your memories. Please refresh."
                : "Your first memory is waiting 🌱"}
          </p>
        )}

        {[...months].map(([month, items]) => (
          <section key={month} className="mt-12">
            <h2 className="mb-5 inline-block rounded-full bg-white px-4 py-2 text-sm font-bold text-violet-700 shadow-sm">
              🌸 {month}
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {items.map((m, i) => (
                <div
                  key={m.id}
                  className="pop"
                  style={{ animationDelay: `${Math.min(i, 8) * 80}ms` }}
                >
                  <figure className="relative rounded-2xl bg-white p-2.5 shadow-lg transition duration-300 odd:-rotate-1 hover:-translate-y-1 hover:rotate-0 hover:shadow-xl">
                    <span className="absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-3 rounded-sm bg-yellow-200/90" />
                    <button
                      type="button"
                      onClick={() => setSelected(m)}
                      aria-label="View full photo"
                      className="block w-full cursor-zoom-in overflow-hidden rounded-xl"
                    >
                      <img
                        src={m.imageUrl}
                        alt={m.caption || "Memory"}
                        loading="lazy"
                        className="aspect-square w-full object-cover transition duration-300 hover:scale-105"
                      />
                    </button>
                    <figcaption className="mt-2 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="wrap-break-word text-sm font-semibold text-zinc-800">
                          {m.caption || "A little moment"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {format(m.date, { month: "short", day: "numeric" })}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Delete memory"
                        onClick={() => remove.mutate(m.id)}
                        className="rounded-full p-1.5 text-zinc-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </figcaption>
                  </figure>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {selected &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-black/90 p-4"
          >
            <button
              type="button"
              aria-label="Close"
              className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white"
            >
              <X size={22} />
            </button>
            <img
              src={selected.imageUrl}
              alt={selected.caption || "Memory"}
              className="pop max-h-[80vh] max-w-full rounded-2xl object-contain"
            />
            <p className="mt-4 text-center text-sm text-white">
              {selected.caption && `${selected.caption} · `}
              {format(selected.date, {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>,
          document.body,
        )}
    </main>
  );
};

export default MemoriesPage;
