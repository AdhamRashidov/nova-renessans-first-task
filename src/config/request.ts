export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
    this.name = "ApiError";
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body?.code ?? "UNKNOWN");
  return body as T;
}

const API = {
  post: <T>(url: string, data?: unknown) =>
    request<T>(url, { method: "POST", body: data === undefined ? undefined : JSON.stringify(data) }),
};

export default API;
