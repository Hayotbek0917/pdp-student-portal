import { tokenStorage } from "./axiosInstance";

/**
 * Open an authenticated WebSocket using `Sec-WebSocket-Protocol: bearer.<jwt>`
 * so bearer access tokens are NOT leaked in query strings, proxy logs, or DevTools console.
 */
export function openAuthenticatedWs(path: string): WebSocket | null {
  const token = tokenStorage.getAccess();
  if (!token) return null;
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return new WebSocket(`${protocol}//${window.location.host}${normalized}`, [
    `bearer.${token}`,
  ]);
}
