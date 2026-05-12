import { supabase } from "@/lib/supabase";

const backendBaseUrl = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:4000";

const resolveBackendUrl = (path: string): string => {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${backendBaseUrl}${path}`;
};

interface AuthorizedRequestOptions<TBody> {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: TBody;
}

export const requestAuthorizedJson = async <TResponse, TBody = unknown>(
  path: string,
  accessToken: string,
  options: AuthorizedRequestOptions<TBody> = {},
): Promise<TResponse> => {
  const requestWithToken = async (token: string) => {
    return fetch(resolveBackendUrl(path), {
      method: options.method ?? "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  };

  const readErrorMessage = async (response: Response): Promise<string> => {
    const raw = await response.text();

    if (!raw) {
      return "Backend request failed";
    }

    try {
      const parsed = JSON.parse(raw) as { message?: string };
      return parsed.message?.trim() || raw;
    } catch {
      return raw;
    }
  };

  let response = await requestWithToken(accessToken);

  if (response.status === 401) {
    const { data } = await supabase.auth.getSession();
    const refreshedToken = data.session?.access_token;

    if (refreshedToken && refreshedToken !== accessToken) {
      response = await requestWithToken(refreshedToken);
    }
  }

  if (!response.ok) {
    const message = await readErrorMessage(response);
    throw new Error(message);
  }

  return (await response.json()) as TResponse;
};

export const fetchAuthorizedJson = async <T>(path: string, accessToken: string): Promise<T> => {
  return requestAuthorizedJson<T>(path, accessToken, { method: "GET" });
};

export const postAuthorizedJson = async <TResponse, TBody = unknown>(
  path: string,
  accessToken: string,
  body: TBody,
): Promise<TResponse> => {
  return requestAuthorizedJson<TResponse, TBody>(path, accessToken, {
    method: "POST",
    body,
  });
};

export const patchAuthorizedJson = async <TResponse, TBody = unknown>(
  path: string,
  accessToken: string,
  body: TBody,
): Promise<TResponse> => {
  return requestAuthorizedJson<TResponse, TBody>(path, accessToken, {
    method: "PATCH",
    body,
  });
};

export const deleteAuthorizedJson = async <TResponse = unknown>(
  path: string,
  accessToken: string,
): Promise<TResponse> => {
  return requestAuthorizedJson<TResponse>(path, accessToken, {
    method: "DELETE",
  });
};
