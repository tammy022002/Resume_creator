"use client";

import { useRef, useState, type DragEvent } from "react";
import { AlertCircle, CheckCircle2, FileText, RefreshCw, Trash2, UploadCloud } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface SelectedFileInfo {
  file: File;
  fileName: string;
  fileSizeBytes: number;
  extension: "pdf" | "docx";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function FileDropzone({
  acceptedExtensions,
  maxSizeMb = 5,
  selectedFile,
  onSelect,
  onRemove,
  error,
  onError,
  label = "Drag and drop your file here",
}: {
  acceptedExtensions: ("pdf" | "docx")[];
  maxSizeMb?: number;
  selectedFile: { fileName: string; fileSizeBytes: number; extension: "pdf" | "docx" } | null;
  onSelect: (info: SelectedFileInfo) => void;
  onRemove: () => void;
  error?: string | null;
  onError?: (message: string | null) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const acceptAttr = acceptedExtensions
    .map((ext) => (ext === "pdf" ? ".pdf,application/pdf" : ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"))
    .join(",");

  const validateAndAccept = (file: File | undefined) => {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!acceptedExtensions.includes(ext as "pdf" | "docx")) {
      const allowed = acceptedExtensions.map((e) => e.toUpperCase()).join(" or ");
      onError?.(`Unsupported file type ".${ext || "unknown"}". Please upload a ${allowed} file.`);
      return;
    }
    const maxBytes = maxSizeMb * 1024 * 1024;
    if (file.size === 0) {
      onError?.("The selected file appears to be empty.");
      return;
    }
    if (file.size > maxBytes) {
      onError?.(`File exceeds the ${maxSizeMb} MB limit (${formatBytes(file.size)} selected).`);
      return;
    }
    onError?.(null);
    onSelect({
      file,
      fileName: file.name,
      fileSizeBytes: file.size,
      extension: ext as "pdf" | "docx",
    });
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    validateAndAccept(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        className="sr-only"
        onChange={(e) => {
          validateAndAccept(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {selectedFile ? (
        <div className="flex flex-col gap-3 rounded-lg border border-success/30 bg-success-soft/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-success/20 bg-surface text-success">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium text-foreground">
                  {selectedFile.fileName}
                </p>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
              </div>
              <p className="text-xs text-muted-foreground uppercase">
                {selectedFile.extension} · {formatBytes(selectedFile.fileSizeBytes)} · Validated
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Replace
            </Button>
            <Button variant="ghost" size="sm" onClick={onRemove}>
              <Trash2 className="h-3.5 w-3.5 text-danger" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-12 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            dragging
              ? "border-primary bg-accent-soft"
              : error
                ? "border-danger/50 bg-danger-soft/30"
                : "border-border-strong bg-secondary/30 hover:border-primary/60 hover:bg-secondary/60"
          )}
        >
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-primary">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-foreground">{label}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            or click to browse · Accepted:{" "}
            {acceptedExtensions.map((e) => e.toUpperCase()).join(", ")} (max {maxSizeMb} MB)
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
