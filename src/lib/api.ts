const API_BASE = import.meta.env.VITE_API_URL ?? "";

const AUTH_PUBLIC = ["/api/auth/login", "/api/auth/register"];

function shouldAttachToken(path: string): boolean {
  return !AUTH_PUBLIC.some((p) => path.startsWith(p));
}

export function getToken(): string | null {
  return localStorage.getItem("token");
}

export function setToken(token: string): void {
  localStorage.setItem("token", token);
}

export function clearToken(): void {
  localStorage.removeItem("token");
}

export async function api<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(opts.headers as Record<string, string>),
  };
  if (token && shouldAttachToken(path)) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });

  const data = (await res.json().catch(() => ({}))) as { error?: string };

  if (res.status === 401) {
    if (getToken()) {
      clearToken();
      window.location.href = "/";
    }
    throw new Error(data.error || "Unauthorized");
  }

  if (!res.ok) {
    throw new Error(data.error || res.statusText);
  }

  return data as T;
}
