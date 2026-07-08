export function resolveExerciseLocale(
  userPreferredLanguage?: string | null,
  acceptLanguage?: string | null,
): 'ar' | 'en' {
  const preferred = userPreferredLanguage?.toLowerCase();
  if (preferred === 'ar' || preferred === 'en') {
    return preferred;
  }
  if (acceptLanguage?.toLowerCase().includes('ar')) {
    return 'ar';
  }
  return 'en';
}
