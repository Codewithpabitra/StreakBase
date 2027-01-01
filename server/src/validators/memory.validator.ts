export const parseMemory = (body: { caption?: unknown; date?: unknown } = {}) => {
  const caption = typeof body.caption === "string" ? body.caption.trim() : "";
  const date = typeof body.date === "string" ? body.date : "";
  const valid =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(date)) &&
    caption.length <= 80;

  return valid ? { caption, date } : null;
};