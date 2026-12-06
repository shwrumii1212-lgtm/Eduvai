export async function parseJsonResponse<T = any>(
  res: Response
): Promise<{ data: T | null; isJson: boolean }> {
  const text = await res.text();
  if (!text) {
    return { data: null, isJson: true };
  }
  try {
    return { data: JSON.parse(text) as T, isJson: true };
  } catch {
    return { data: null, isJson: false };
  }
}

export function buildApiHeaders(
  authToken?: string,
  includeJsonContentType = false
): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return headers;
}
