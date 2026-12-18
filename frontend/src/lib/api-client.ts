import { appConfig } from "@/lib/config";
import { ApiClientError, isApiErrorEnvelope } from "@/lib/errors";

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  timeoutMs?: number;
}

function buildUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${appConfig.api.v1BaseUrl}${normalizedPath}`;
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return null;
  }
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { body, headers, timeoutMs = appConfig.api.timeoutMs, signal, ...rest } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener("abort", onExternalAbort, { once: true });

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const mergedHeaders = new Headers(headers);
  if (body !== undefined && !isFormData && !mergedHeaders.has("Content-Type")) {
    mergedHeaders.set("Content-Type", "application/json");
  }
  if (!mergedHeaders.has("Accept")) {
    mergedHeaders.set("Accept", "application/json");
  }

  try {
    const response = await fetch(buildUrl(path), {
      ...rest,
      headers: mergedHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? (body as FormData)
            : JSON.stringify(body),
      signal: controller.signal,
    });

    const data = await parseJsonSafe(response);
    const requestId = response.headers.get("x-request-id");

    if (!response.ok) {
      if (isApiErrorEnvelope(data)) {
        throw new ApiClientError({
          code: data.error.code,
          message: data.error.message,
          status: response.status,
          details: data.error.details,
          requestId: data.error.request_id ?? requestId,
        });
      }

      throw new ApiClientError({
        code: `HTTP_${response.status}`,
        message: `Request failed with status ${response.status}.`,
        status: response.status,
        details: data,
        requestId,
      });
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiClientError({
        code: "REQUEST_TIMEOUT",
        message: `Request timed out after ${timeoutMs}ms.`,
        status: 0,
      });
    }
    throw new ApiClientError({
      code: "NETWORK_ERROR",
      message: "Unable to reach the backend API. Confirm FastAPI is running on the configured URL.",
      status: 0,
      details: error instanceof Error ? error.message : String(error),
    });
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onExternalAbort);
  }
}

export const apiClient = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};
