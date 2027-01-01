export interface Memory {
  id: string;
  imageUrl: string;
  caption: string;
  date: string;
}

const BASE = `${import.meta.env.VITE_API_URL ?? ""}/memories`;

const request = async (path = "", init: RequestInit = {}) => {
  const res = await fetch(BASE + path, {
    ...init,
    credentials: "include",
    headers: { "X-Requested-With": "StreakBase" },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.message ?? "Something went wrong.");
  }
  return res;
};

export const getMemories = async (): Promise<Memory[]> => (await request()).json();

export const addMemory = async (file: File, caption: string, date: string) => {
  const form = new FormData();
  form.append("photo", file);
  form.append("caption", caption);
  form.append("date", date);
  await request("", { method: "POST", body: form });
};

export const deleteMemory = async (id: string) => {
  await request(`/${id}`, { method: "DELETE" });
};