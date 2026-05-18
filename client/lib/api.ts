export async function getJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const normalized = (() => {
    if (/^https?:\/\//i.test(url)) return url;
    if (url.startsWith("/.netlify/functions/")) return url; // allow direct function calls
    if (url.startsWith("/api")) return url;
    if (url.startsWith("/")) return `/api${url}`;
    return `/api/${url}`;
  })();
  try {
    const res = await fetch(normalized, init);
    if (!res.ok) {
      let msg = `Request failed: ${res.status}`;
      try {
        const body = await res.json();
        if ((body as any)?.error) msg = (body as any).error as string;
      } catch {}
      throw new Error(msg);
    }
    return res.json();
  } catch (err: any) {
    throw new Error(`Network error while fetching ${normalized}`);
  }
}

export async function patchJSON<T>(url: string, body: unknown): Promise<T> {
  return getJSON<T>(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
