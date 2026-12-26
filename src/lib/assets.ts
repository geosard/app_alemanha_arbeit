/**
 * Resolve a relative asset path (e.g. "audio/p1-01.mp3") against Vite's BASE_URL,
 * so assets work both in local dev ("/") and on GitHub Pages ("/app_alemanha_arbeit/").
 */
export function resolveAssetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const normalizedPath = path.replace(/^\/+/, "");
  return `${normalizedBase}${normalizedPath}`;
}
