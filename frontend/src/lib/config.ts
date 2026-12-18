function normalizeBaseUrl(rawUrl: string): string {
  return rawUrl.trim().replace(/\/+$/, "");
}

function normalizePrefix(rawPrefix: string): string {
  const trimmed = rawPrefix.trim();
  if (!trimmed) return "";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, "");
}

function parseTimeoutMs(rawValue: string | undefined, fallback: number): number {
  const parsed = Number(rawValue);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const apiBaseUrl = normalizeBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000"
);
const apiV1Prefix = normalizePrefix(
  process.env.NEXT_PUBLIC_API_V1_PREFIX ?? "/api/v1"
);

export const appConfig = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "ResumeAI",
  appEnv: process.env.NEXT_PUBLIC_APP_ENV ?? "development",
  api: {
    baseUrl: apiBaseUrl,
    v1Prefix: apiV1Prefix,
    v1BaseUrl: `${apiBaseUrl}${apiV1Prefix}`,
    timeoutMs: parseTimeoutMs(process.env.NEXT_PUBLIC_API_TIMEOUT_MS, 8000),
  },
} as const;
