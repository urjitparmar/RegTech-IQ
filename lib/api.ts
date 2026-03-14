export async function fetchJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  if (!response.ok) {
    const fallbackMessage = `Request failed with status ${response.status}`;
    let detail = fallbackMessage;
    try {
      const body = (await response.json()) as { message?: string };
      detail = body.message ?? fallbackMessage;
    } catch {
      detail = fallbackMessage;
    }
    throw new Error(detail);
  }
  return (await response.json()) as T;
}
