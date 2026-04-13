"use client";

import { useCallback, useMemo, useRef, useState } from "react";

type Props = {
  accept?: string;
  maxSizeBytes?: number;
  onFileSelected: (file: File) => void;
};

function formatBytes(n: number) {
  const units = ["B", "KB", "MB", "GB"];
  let v = n;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function FileDropzone({ accept, maxSizeBytes, onFileSelected }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const constraintsText = useMemo(() => {
    const a = accept ? accept.split(",").map((x) => x.trim()).join(", ") : "모든 파일";
    const s = maxSizeBytes ? formatBytes(maxSizeBytes) : "제한 없음";
    return `${a} · 최대 ${s}`;
  }, [accept, maxSizeBytes]);

  const validateAndSelect = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (maxSizeBytes && file.size > maxSizeBytes) {
        setError(`파일이 너무 큽니다. (최대 ${formatBytes(maxSizeBytes)})`);
        return;
      }
      setError(null);
      onFileSelected(file);
    },
    [maxSizeBytes, onFileSelected],
  );

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept={accept}
        onChange={(e) => validateAndSelect(e.target.files?.[0])}
      />

      <div
        className={[
          "rounded-2xl border border-dashed p-5 transition-colors",
          "bg-white/80 dark:bg-white/5",
          isDragging
            ? "border-zinc-900 bg-zinc-50 dark:border-zinc-200 dark:bg-white/10"
            : "border-zinc-300 dark:border-white/15",
        ].join(" ")}
        onDragEnter={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
          validateAndSelect(e.dataTransfer.files?.[0]);
        }}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              계약서 업로드 (PDF / 이미지)
            </div>
            <div className="text-xs text-zinc-600 dark:text-zinc-400">
              드래그 앤 드롭 또는 파일 선택 · {constraintsText}
            </div>
          </div>

          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            onClick={() => inputRef.current?.click()}
          >
            파일 선택
          </button>
        </div>
      </div>

      {error ? (
        <div className="text-sm text-red-600 dark:text-red-400">{error}</div>
      ) : null}
    </div>
  );
}

