export type Route =
  | { kind: "landing" }
  | { kind: "demo" }
  | { kind: "create" }
  | { kind: "teacher"; code: string }
  | { kind: "student"; code: string }
  | { kind: "notFound" };

export function parseRoute(hash: string): Route {
  const normalized = hash.startsWith("#") ? hash.slice(1) : hash;
  const path = normalized || "/";
  if (path === "/" || path === "") return { kind: "landing" };
  if (path === "/demo") return { kind: "demo" };
  if (path === "/new") return { kind: "create" };
  const match = path.match(/^\/(c|t)\/([^/]+)$/);
  if (match) {
    const code = decodeURIComponent(match[2]).trim().toUpperCase();
    if (code.length < 4 || code.length > 16) return { kind: "notFound" };
    return match[1] === "c" ? { kind: "student", code } : { kind: "teacher", code };
  }
  return { kind: "notFound" };
}

export function navigate(path: string): void {
  const next = path.startsWith("#") ? path : `#${path.startsWith("/") ? path : `/${path}`}`;
  if (window.location.hash === next) window.dispatchEvent(new HashChangeEvent("hashchange"));
  else window.location.hash = next;
}
