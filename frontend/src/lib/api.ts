export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

export type ApiError = Error & {
  status?: number;
  errors?: Record<string, string[]>;
};

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export async function ensureCsrf(): Promise<void> {
  await fetch(`${API_BASE}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
}

type ApiFetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  skipCsrf?: boolean;
};

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const isMutating = !["GET", "HEAD", "OPTIONS"].includes(method);

  if (isMutating && !options.skipCsrf) {
    await ensureCsrf();
  }

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const xsrf = getCookie("XSRF-TOKEN");
  if (xsrf && isMutating) {
    headers.set("X-XSRF-TOKEN", xsrf);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    credentials: "include",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const err: ApiError = new Error(
      (typeof data === "object" && data && "message" in data && typeof (data as { message?: unknown }).message === "string")
        ? (data as { message: string }).message
        : `Request failed (${response.status})`
    );
    err.status = response.status;
    if (typeof data === "object" && data && "errors" in data) {
      err.errors = (data as { errors?: Record<string, string[]> }).errors;
    }
    throw err;
  }

  return data as T;
}

export function getErrorMessage(error: unknown, fallback = "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।"): string {
  if (error && typeof error === "object" && "message" in error && typeof (error as { message?: unknown }).message === "string") {
    return (error as { message: string }).message;
  }
  return fallback || "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।";
}
