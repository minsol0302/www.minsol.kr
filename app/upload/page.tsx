"use client";

import { useState } from "react";
import { FileDropzone } from "../components/FileDropzone";
import { analyzeContractMock, mockOcrExtract } from "../lib/mockAnalyze";
import type { ContractAnalysis, ContractInput } from "../lib/contractTypes";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<ContractAnalysis | null>(null);
  const [busy, setBusy] = useState<"ocr" | "analyze" | null>(null);

  const canAnalyze = text.trim().length > 40;

  function handleFileSelected(f: File) {
    setFile(f);
    setAnalysis(null);
    setText("");
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(f));
  }

  async function runOcr() {
    if (!file) return;
    const kind =
      file.type === "application/pdf"
        ? "pdf"
        : file.type.startsWith("image/")
        ? "image"
        : "text";
    if (kind === "text") return;
    setBusy("ocr");
    try {
      const extracted = mockOcrExtract({ kind, filename: file.name });
      setText(extracted);
    } finally {
      setBusy(null);
    }
  }

  async function runAnalyze() {
    setBusy("analyze");
    try {
      const kind: ContractInput["kind"] = file
        ? file.type === "application/pdf"
          ? "pdf"
          : file.type.startsWith("image/")
          ? "image"
          : "text"
        : "text";
      const input: ContractInput = {
        kind,
        filename: file?.name,
        mimeType: file?.type,
        text,
      };
      setAnalysis(analyzeContractMock(input));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        계약 업로드 및 분석
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        PDF/이미지/텍스트 형태의 계약서를 업로드하고, OCR 및 AI 분석을 실행하는 화면입니다.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <FileDropzone
            accept="application/pdf,image/png,image/jpeg"
            maxSizeBytes={25 * 1024 * 1024}
            onFileSelected={handleFileSelected}
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                원본 미리보기
              </div>
              <div className="text-xs text-zinc-600 dark:text-zinc-400">
                PDF/이미지 미리보기
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-black/20">
              {!file ? (
                <div className="flex h-[260px] items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
                  파일을 업로드하면 여기에 미리보기가 표시됩니다.
                </div>
              ) : file.type === "application/pdf" ? (
                <iframe
                  title="pdf-preview"
                  src={previewUrl ?? undefined}
                  className="h-[320px] w-full"
                />
              ) : file.type.startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt="uploaded preview"
                  src={previewUrl ?? undefined}
                  className="h-[320px] w-full object-contain"
                />
              ) : (
                <div className="flex h-[260px] items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
                  지원되지 않는 형식입니다.
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-400">
              <span>
                {file
                  ? `${file.name} · ${Math.round(file.size / 1024).toLocaleString()} KB · ${
                      file.type || "mime 없음"
                    }`
                  : "업로드된 파일 없음"}
              </span>
              <button
                type="button"
                onClick={() => void runOcr()}
                disabled={
                  !file ||
                  (!file.type.startsWith("image/") &&
                    file.type !== "application/pdf") ||
                  busy === "ocr"
                }
                className="inline-flex h-9 items-center justify-center rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-900 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
              >
                {busy === "ocr" ? "OCR 중…" : "OCR 텍스트 추출"}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              텍스트 (OCR/붙여넣기)
            </div>
            <div className="text-xs text-zinc-600 dark:text-zinc-400">
              조항 분리/리스크 탐지의 입력값
            </div>
          </div>
          <textarea
            className="h-[360px] w-full resize-none rounded-2xl border border-zinc-200 bg-white p-4 text-sm leading-6 outline-none focus:border-zinc-400 dark:border-white/10 dark:bg-black/20 dark:text-zinc-100 dark:focus:border-white/30"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`여기에 계약 텍스트를 붙여넣거나, 위의 OCR 추출을 눌러 주세요.\n\n예) 제1조(목적) ...`}
          />
          <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
            <span>분석 실행은 텍스트 40자 이상일 때 활성화됩니다.</span>
            <button
              type="button"
              onClick={() => void runAnalyze()}
              disabled={!canAnalyze || busy === "analyze"}
              className="inline-flex h-9 items-center justify-center rounded-xl bg-zinc-900 px-4 text-xs font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {busy === "analyze" ? "분석 중…" : "분석 실행"}
            </button>
          </div>
        </div>
      </div>

      {analysis ? (
        <div className="mt-8 space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 text-sm dark:border-white/10 dark:bg-black/20">
          <div className="flex items-center justify-between">
            <div className="font-medium text-zinc-900 dark:text-zinc-50">
              간단 요약
            </div>
            <div className="text-xs text-zinc-600 dark:text-zinc-400">
              전체 위험 점수: {analysis.scores.total}
            </div>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-zinc-700 dark:text-zinc-200">
            {analysis.summary.threeLines.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

