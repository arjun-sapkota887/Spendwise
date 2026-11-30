import type { Category } from "./types";

export const CATEGORY_STYLES: Record<
  Category,
  { color: string; badge: string; dot: string; emoji: string }
> = {
  Food: { color: "#f97316", badge: "bg-orange-50 text-orange-700 ring-orange-600/20", dot: "bg-orange-500", emoji: "🍔" },
  Transportation: { color: "#3b82f6", badge: "bg-blue-50 text-blue-700 ring-blue-600/20", dot: "bg-blue-500", emoji: "🚗" },
  Entertainment: { color: "#a855f7", badge: "bg-purple-50 text-purple-700 ring-purple-600/20", dot: "bg-purple-500", emoji: "🎬" },
  Shopping: { color: "#ec4899", badge: "bg-pink-50 text-pink-700 ring-pink-600/20", dot: "bg-pink-500", emoji: "🛍️" },
  Bills: { color: "#10b981", badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", dot: "bg-emerald-500", emoji: "🧾" },
  Other: { color: "#64748b", badge: "bg-slate-100 text-slate-700 ring-slate-600/20", dot: "bg-slate-500", emoji: "📦" },
};
