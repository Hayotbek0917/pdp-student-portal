/**
 * Allow only safe navigation/media URLs:
 * - Same-origin relative paths starting with "/" (rejecting "//" and "\")
 * - Absolute http:// or https:// URLs
 */
export function safeUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value) return null;

  if (value.startsWith("/")) {
    if (value.startsWith("//") || value.includes("\\")) return null;
    return value;
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function isValidYouTubeId(raw?: string | null): boolean {
  return typeof raw === "string" && /^[A-Za-z0-9_-]{11}$/.test(raw);
}
