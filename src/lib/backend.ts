type JsonBody = Record<string, unknown> | Array<unknown> | string | number | boolean | null;

export const getBackendBaseUrl = (): string => {
  const configuredUrl = import.meta.env.VITE_BACKEND_URL;

  if (typeof configuredUrl === "string" && configuredUrl.trim().length > 0) {
    return configuredUrl.replace(/\/$/, "");
  }

  return "";
};

const readResponse = async (response: Response): Promise<unknown> => {
  const contentType = response.headers.get("content-type") ?? "";
  return contentType.includes("application/json") ? await response.json().catch(() => null) : await response.text().catch(() => "");
};

/**
 * Generic fetch against the backend. Attaches no auth — use this only for
 * endpoints that are intentionally public (e.g. Paystack checkout
 * initialization, which mirrors Paystack's own public initialize endpoint).
 */
export const backendFetchJson = async <TResponse>(path: string, init?: RequestInit): Promise<TResponse> => {
  const baseUrl = getBackendBaseUrl();
  const requestUrl = baseUrl ? `${baseUrl}${path}` : path;

  const response = await fetch(requestUrl, {
    credentials: "include",
    ...init,
  });

  const responseBody = await readResponse(response);

  if (!response.ok) {
    const message =
      responseBody && typeof responseBody === "object" && "message" in responseBody && typeof (responseBody as { message?: unknown }).message === "string"
        ? (responseBody as { message: string }).message
        : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return responseBody as TResponse;
};

export const postBackendJson = async <TResponse>(
  path: string,
  body: JsonBody,
  accessToken?: string,
): Promise<TResponse> => {
  return backendFetchJson<TResponse>(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify(body),
  });
};
