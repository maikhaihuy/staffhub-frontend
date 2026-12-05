import { GENERAL_ROUTES, MANAGER_ROUTES, ADMIN_ROUTES, RouteConfig } from "@/constants/routes";

export function findRouteByPath(
  targetPath: string,
  routes: RouteConfig[] = [...GENERAL_ROUTES, ...ADMIN_ROUTES]
): RouteConfig | undefined {
  for (const route of routes) {
    if (route.path === targetPath) return route;
    if (route.children) {
      const found = findRouteByPath(targetPath, route.children);
      if (found) return found;
    }
  }
  return undefined;
}

// Dynamic path resolver: '/profile/[id]' => '/profile/123'
export function resolvePath(template: string, params: Record<string, string>) {
  return template.replace(/\[([^\]]+)]/g, (_, key) => params[key] || "");
}

/**
 * The navigation entry for `pathname`: the one whose path is the longest
 * prefix of it at a `/` boundary, so `/my-availabilities/1` → "Đăng ký ca".
 * `/` matches only `/`. Covers every nav group (general, manager, admin).
 */
export function findRouteByPrefix(
  pathname: string,
  routes: RouteConfig[] = [...GENERAL_ROUTES, ...MANAGER_ROUTES, ...ADMIN_ROUTES]
): RouteConfig | undefined {
  const matches = (path: string) =>
    path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
  let best: RouteConfig | undefined;
  for (const route of routes) {
    if (matches(route.path) && (!best || route.path.length > best.path.length)) best = route;
  }
  return best;
}
