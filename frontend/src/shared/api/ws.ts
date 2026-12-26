import { tokenStorage } from "./axiosInstance";

export function buildWsUrl(path: string): string | null {
  const token = tokenStorage.getAccess();
  if (!token) return null;
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const sep = normalized.includes("?") ? "&" : "?";
  return `${protocol}//${window.location.host}${normalized}${sep}token=${encodeURIComponent(token)}`;
}
