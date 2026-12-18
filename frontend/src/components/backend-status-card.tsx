"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, RefreshCw, Server } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { appConfig } from "@/lib/config";
import { getErrorMessage } from "@/lib/errors";
import { fetchBackendHealth, type HealthResponse } from "@/lib/health";

type HealthState =
  | { status: "loading" }
  | { status: "connected"; data: HealthResponse }
  | { status: "error"; message: string };

export function BackendStatusCard() {
  const [state, setState] = useState<HealthState>({ status: "loading" });

  const checkHealth = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const data = await fetchBackendHealth();
      setState({ status: "connected", data });
    } catch (error) {
      setState({ status: "error", message: getErrorMessage(error) });
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center gap-2">
            <Server className="h-4 w-4 text-muted-foreground" />
            Backend API Health
          </CardTitle>
          <CardDescription className="font-mono text-xs">
            GET {appConfig.api.v1BaseUrl}/health
          </CardDescription>
        </div>

        {state.status === "loading" && (
          <Badge variant="secondary">Checking...</Badge>
        )}
        {state.status === "connected" && (
          <Badge variant="success">
            <CheckCircle2 className="h-3 w-3" />
            Connected
          </Badge>
        )}
        {state.status === "error" && (
          <Badge variant="destructive">
            <AlertCircle className="h-3 w-3" />
            Unreachable
          </Badge>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {state.status === "connected" && (
          <dl className="grid grid-cols-2 gap-3 rounded-lg bg-muted/60 p-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs text-muted-foreground">Service</dt>
              <dd className="font-medium">{state.data.service}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Version</dt>
              <dd className="font-mono font-medium">{state.data.version}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Environment</dt>
              <dd className="font-medium capitalize">{state.data.environment}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Status</dt>
              <dd className="font-mono font-medium uppercase">{state.data.status}</dd>
            </div>
          </dl>
        )}

        {state.status === "error" && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {state.message}
          </p>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={() => void checkHealth()}
          disabled={state.status === "loading"}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${state.status === "loading" ? "animate-spin" : ""}`}
          />
          Recheck connection
        </Button>
      </CardContent>
    </Card>
  );
}
