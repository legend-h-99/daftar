/** The exact API root used by both the web app and the native app. */
export function resolveApiBaseUrl(configured: string | undefined, isDevelopment: boolean): string {
  const value = configured?.trim();
  if (!value) {
    if (isDevelopment) return 'http://localhost:3001/api';
    throw new Error('EXPO_PUBLIC_API_URL must be set for a release build');
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('EXPO_PUBLIC_API_URL must be an absolute URL');
  }
  if (url.search || url.hash || url.username || url.password) {
    throw new Error('EXPO_PUBLIC_API_URL must contain only an API origin and path');
  }
  if (!isDevelopment && url.protocol !== 'https:') {
    throw new Error('EXPO_PUBLIC_API_URL must use HTTPS in release builds');
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('EXPO_PUBLIC_API_URL must use HTTP or HTTPS');
  }

  const path = url.pathname.replace(/\/+$/, '');
  if (path === '' && isDevelopment) return `${url.origin}/api`;
  if (path !== '/api' && !/^\/functions\/v1\/api$/.test(path)) {
    throw new Error('EXPO_PUBLIC_API_URL must end in /api or /functions/v1/api');
  }
  return `${url.origin}${path}`;
}
