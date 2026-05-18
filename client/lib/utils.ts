import clsx, { type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const johannesburgFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Johannesburg",
  weekday: "short",
  day: "2-digit",
  month: "long",
  year: "numeric",
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatJohannesburgDate(date: Date = new Date()) {
  const parts = johannesburgFormatter.formatToParts(date);
  let weekday = "";
  let day = "";
  let month = "";
  let year = "";

  for (const part of parts) {
    switch (part.type) {
      case "weekday":
        weekday = part.value.replace(/,$/, "");
        break;
      case "day":
        day = part.value;
        break;
      case "month":
        month = part.value;
        break;
      case "year":
        year = part.value;
        break;
      default:
        break;
    }
  }

  return [weekday, day, month, year].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

export interface FavoriteItem {
  id: string;
  name: string;
  type: "route" | "schedule";
  data: any;
}

function getFavoritesKey(): string {
  try {
    const raw = localStorage.getItem("auth");
    const parsed = raw ? JSON.parse(raw) : null;
    const userEmail = parsed?.user?.email || parsed?.email || "";
    if (userEmail) {
      return `favorites_${userEmail}`;
    }
    return "favorites_default";
  } catch {
    return "favorites_default";
  }
}

export function getFavorites(): FavoriteItem[] {
  try {
    const key = getFavoritesKey();
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isFavorite(id: string): boolean {
  const favorites = getFavorites();
  return favorites.some(fav => fav.id === id);
}

export function toggleFavorite(item: FavoriteItem): void {
  const key = getFavoritesKey();
  const favorites = getFavorites();
  const index = favorites.findIndex(fav => fav.id === item.id);

  if (index >= 0) {
    favorites.splice(index, 1);
  } else {
    favorites.push(item);
  }

  localStorage.setItem(key, JSON.stringify(favorites));
}

export function addFavorite(item: FavoriteItem): void {
  if (!isFavorite(item.id)) {
    const key = getFavoritesKey();
    const favorites = getFavorites();
    favorites.push(item);
    localStorage.setItem(key, JSON.stringify(favorites));
  }
}

export function removeFavorite(id: string): void {
  const key = getFavoritesKey();
  const favorites = getFavorites();
  const filtered = favorites.filter(fav => fav.id !== id);
  localStorage.setItem(key, JSON.stringify(filtered));
}
