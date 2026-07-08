const ROUTE_MAP: Record<string, string> = {
  workout: '/workouts',
  vision: '/vision',
  camera: '/vision',
  form: '/vision',
  nutrition: '/nutrition',
  recovery: '/ai-coach',
  hydration: '/nutrition',
  sleep: '/ai-coach',
  plan: '/dashboard',
};

export function resolveRecommendationRoute(
  suggestedAction?: string | null,
  type?: string,
): string | null {
  const normalized = suggestedAction?.toLowerCase() ?? '';
  for (const [key, route] of Object.entries(ROUTE_MAP)) {
    if (normalized.includes(key)) return route;
  }
  if (type && ROUTE_MAP[type]) return ROUTE_MAP[type];
  return null;
}

export const COMING_SOON_ROUTES = new Set<string>(['/nutrition']);
