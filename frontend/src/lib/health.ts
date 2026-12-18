import { apiClient } from "@/lib/api-client";

export interface HealthResponse {
  status: "ok";
  service: string;
  version: string;
  environment: string;
  timestamp: string;
}

export async function fetchBackendHealth(): Promise<HealthResponse> {
  return apiClient.get<HealthResponse>("/health", {
    cache: "no-store",
  });
}
