type JsonBody = Record<string, unknown> | Array<unknown> | string | number | boolean | null;

const getBackendBaseUrl = (): string => {
  const configuredUrl = import.meta.env.VITE_BACKEND_URL;

  if (typeof configuredUrl === "string" && configuredUrl.trim().length > 0) {
    return configuredUrl.replace(/\/$/, "");
  }

  return "";
};

export const postBackendJson = async <TResponse>(path: string, body: JsonBody): Promise<TResponse> => {
  const baseUrl = getBackendBaseUrl();
  const requestUrl = baseUrl ? `${baseUrl}${path}` : path;

  const response = await fetch(requestUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(body),
  });

  const contentType = response.headers.get("content-type") ?? "";
  const responseBody = contentType.includes("application/json") ? await response.json().catch(() => null) : await response.text().catch(() => "");

  if (!response.ok) {
    const message =
      responseBody && typeof responseBody === "object" && "message" in responseBody && typeof (responseBody as { message?: unknown }).message === "string"
        ? (responseBody as { message: string }).message
        : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return responseBody as TResponse;
};