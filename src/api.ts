async function request<T>(path: string, body?: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    ...(body === undefined ? {} : {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
    signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const message = result?.message || result?.error?.message || result?.error;
    throw new Error(typeof message === "string" ? message : `请求失败（HTTP ${response.status}）`);
  }
  if (result === null) throw new Error("服务返回了无效响应");
  return result as T;
}

export function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  return request<T>(path, undefined, signal);
}

export function postJson<T>(path: string, body: Record<string, unknown>): Promise<T> {
  return request<T>(path, body);
}
