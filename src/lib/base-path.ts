/** Public deployment prefix. Next Link/router already add this; raw browser URLs do not. */
export const basePath = "/formethods";

/** For public assets, native forms and browser APIs, never for Next Link/router. */
export function publicPath(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (path === basePath || path.startsWith(`${basePath}/`) || path.startsWith(`${basePath}?`)) return path;
  return `${basePath}${path === "/" ? "" : path}`;
}
