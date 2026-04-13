"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";
import { ChatPanel } from "./components/ChatPanel";
import { FileDropzone } from "./components/FileDropzone";
import { Tabs, type TabKey } from "./components/Tabs";
import type { ContractAnalysis, ContractInput } from "./lib/contractTypes";
import {
  analyzeContractMock,
  answerContractQuestionMock,
  mockOcrExtract,
} from "./lib/mockAnalyze";

function pill(level: "낮음" | "중간" | "높음") {
  if (level === "높음")
    return "bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-200 dark:ring-red-500/20";
  if (level === "중간")
    return "bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-100 dark:ring-amber-500/20";
  return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-100 dark:ring-emerald-500/20";
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-800 dark:text-zinc-200">{label}</span>
        <span className="font-medium text-zinc-900 dark:text-zinc-50">
          {value}
        </span>
      </div>
      <div className="h-2 rounded-full bg-zinc-100 dark:bg-white/10">
        <div
          className="h-2 rounded-full bg-zinc-900 dark:bg-white"
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

export default function Home() {
  const [tab, setTab] = useState<TabKey>("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<ContractAnalysis | null>(null);
  const [busy, setBusy] = useState<"ocr" | "analyze" | null>(null);

  const kind = useMemo<ContractInput["kind"]>(() => {
    if (!selectedFile) return "text";
    if (selectedFile.type === "application/pdf") return "pdf";
    if (selectedFile.type.startsWith("image/")) return "image";
    return "text";
  }, [selectedFile]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const canAnalyze = useMemo(() => text.trim().length > 40, [text]);

  async function runOcr() {
    if (!selectedFile) return;
    if (kind !== "pdf" && kind !== "image") return;
    setBusy("ocr");
    try {
      const extracted = mockOcrExtract({
        kind,
        filename: selectedFile.name,
      });
      setText(extracted);
      setTab("dashboard");
    } finally {
      setBusy(null);
    }
  }

  async function runAnalyze() {
    setBusy("analyze");
    try {
      const input: ContractInput = {
        kind: selectedFile ? kind : "text",
        filename: selectedFile?.name,
        mimeType: selectedFile?.type,
        text,
      };
      const result = analyzeContractMock(input);
      setAnalysis(result);
      setTab("dashboard");
    } finally {
      setBusy(null);
    }
  }

  const headerHero = (
    <section
      id="upload"
      className="rounded-3xl border border-zinc-200 bg-white px-6 py-10 shadow-sm sm:px-10 sm:py-12 dark:border-white/10 dark:bg-zinc-950"
    >
      <div className="space-y-3">
        <p className="text-xs font-medium text-rose-600 dark:text-rose-300">
          계약한눈 (OneLook Contract)
        </p>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          계약을 한눈에, 위험은 먼저.
        </h1>
        <p className="max-w-2xl text-sm leading-7 text-zinc-600 dark:text-zinc-300">
          계약서를 업로드하면 조항을 자동으로 나누고, 요약·위험 조항·수정 제안까지
          한 화면에서 확인할 수 있는 AI 계약 분석 서비스입니다.
        </p>
      </div>
    </section>
  );

  const tabItems = [
    {
      key: "upload",
      label: "계약 업로드 및 분석",
      content: (
        <div className="space-y-5">
          <FileDropzone
            accept="application/pdf,image/png,image/jpeg"
            maxSizeBytes={25 * 1024 * 1024}
            onFileSelected={(f) => {
              setSelectedFile(f);
              setAnalysis(null);
            }}
          />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  원본 미리보기
                </div>
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  PDF/이미지 미리보기
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-black/20">
                {!selectedFile ? (
                  <div className="flex h-[260px] items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
                    파일을 업로드하면 여기에 미리보기가 표시됩니다.
                  </div>
                ) : selectedFile.type === "application/pdf" ? (
                  <iframe
                    title="pdf-preview"
                    src={previewUrl ?? undefined}
                    className="h-[320px] w-full"
                  />
                ) : selectedFile.type.startsWith("image/") ? (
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

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  {selectedFile ? (
                    <>
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {selectedFile.name}
                      </span>{" "}
                      · {Math.round(selectedFile.size / 1024).toLocaleString()}{" "}
                      KB · {selectedFile.type || "mime 없음"}
                    </>
                  ) : (
                    "업로드된 파일 없음"
                  )}
                </div>
                <button
                  type="button"
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-zinc-200 bg-white/80 px-4 text-sm font-medium text-zinc-900 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
                  disabled={
                    !selectedFile ||
                    (kind !== "pdf" && kind !== "image") ||
                    busy !== null
                  }
                  onClick={() => void runOcr()}
                >
                  {busy === "ocr" ? "OCR 중…" : "OCR 텍스트 추출"}
                </button>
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
                className="h-[420px] w-full resize-none rounded-2xl border border-zinc-200 bg-white p-4 text-sm leading-6 outline-none focus:border-zinc-400 dark:border-white/10 dark:bg-black/20 dark:text-zinc-100 dark:focus:border-white/30"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`여기에 계약 텍스트를 붙여넣거나, 위에서 OCR 추출을 눌러 주세요.\n\n예) 제1조(목적) ...`}
              />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  팁: 분석 실행은 텍스트 40자 이상일 때 활성화됩니다.
                </div>
                <button
                  type="button"
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#367bb8] px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#2d6495] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#367bb8] dark:hover:bg-[#2d6495]"
                  disabled={!canAnalyze || busy !== null}
                  onClick={() => void runAnalyze()}
                >
                  {busy === "analyze" ? "분석 중…" : "AI 분석 실행"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "dashboard",
      label: "대시보드",
      badge: analysis ? `${analysis.risks.length} 리스크` : undefined,
      content: !analysis ? (
        <div className="space-y-2">
          <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
            아직 분석 결과가 없습니다.
          </div>
          <div className="text-sm text-zinc-600 dark:text-zinc-400">
            먼저 `계약 업로드 및 분석` 탭에서 계약을 업로드하고 분석을 실행해 주세요.
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                3줄 핵심 요약
              </div>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-zinc-800 dark:text-zinc-200">
                {analysis.summary.threeLines.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-3">
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                리스크 점수 (0~100)
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black/20">
                <div className="flex items-end justify-between">
                  <div className="text-sm text-zinc-600 dark:text-zinc-400">
                    전체 위험도
                  </div>
                  <div className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                    {analysis.scores.total}
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <ScoreBar label="금전 리스크" value={analysis.scores.money} />
                  <ScoreBar
                    label="책임 리스크"
                    value={analysis.scores.liability}
                  />
                  <ScoreBar
                    label="해지 리스크"
                    value={analysis.scores.termination}
                  />
                  <ScoreBar
                    label="자동 갱신 리스크"
                    value={analysis.scores.autoRenewal}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                일반인용 쉬운 요약
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-sm leading-6 text-zinc-800 dark:border-white/10 dark:bg-black/20 dark:text-zinc-200">
                {analysis.summary.plain}
              </div>
            </div>
            <div className="space-y-3">
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                실무자용 리스크 요약
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-sm leading-6 text-zinc-800 dark:border-white/10 dark:bg-black/20 dark:text-zinc-200">
                {analysis.summary.practitionerRisk}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              핵심 포인트
            </div>
            <div className="flex flex-wrap gap-2">
              {analysis.summary.bullets.map((b, i) => (
                <span
                  key={i}
                  className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  위험 조항 탐지
                </div>
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  {analysis.risks.length}건
                </div>
              </div>
              <div className="space-y-3">
                {analysis.risks.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black/20"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                          {r.title}
                        </div>
                        <div className="text-sm text-zinc-700 dark:text-zinc-300">
                          {r.why}
                        </div>
                      </div>
                      <span
                        className={[
                          "shrink-0 rounded-full px-3 py-1 text-xs font-medium",
                          pill(r.level),
                        ].join(" ")}
                      >
                        {r.level}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                      <div>
                        <span className="font-medium text-zinc-900 dark:text-zinc-200">
                          사용자 영향:
                        </span>{" "}
                        {r.impact}
                      </div>
                      <div>
                        <span className="font-medium text-zinc-900 dark:text-zinc-200">
                          유사 사례:
                        </span>{" "}
                        {r.similarCase}
                      </div>
                    </div>
                  </div>
                ))}
                {analysis.risks.length === 0 ? (
                  <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600 dark:border-white/10 dark:bg-black/20 dark:text-zinc-400">
                    탐지된 리스크가 없습니다.
                  </div>
                ) : null}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  수정 제안
                </div>
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  {analysis.rewrites.length}건
                </div>
              </div>

              <div className="space-y-3">
                {analysis.rewrites.map((rw) => (
                  <div
                    key={rw.id}
                    className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black/20"
                  >
                    <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                      제안 #{rw.id.replace("rw_", "")}
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-3">
                      <div>
                        <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          원본
                        </div>
                        <pre className="mt-1 whitespace-pre-wrap rounded-xl bg-zinc-50 p-3 text-xs leading-5 text-zinc-800 dark:bg-white/5 dark:text-zinc-200">
                          {rw.original}
                        </pre>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          AI 수정안
                        </div>
                        <pre className="mt-1 whitespace-pre-wrap rounded-xl bg-zinc-900 p-3 text-xs leading-5 text-white dark:bg-white dark:text-zinc-900">
                          {rw.suggested}
                        </pre>
                        <div className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
                          {rw.reason}
                        </div>
                        <div className="mt-3">
                          <button
                            type="button"
                            className="inline-flex h-9 items-center justify-center rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-900 hover:bg-zinc-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
                            onClick={() =>
                              void navigator.clipboard.writeText(rw.suggested)
                            }
                          >
                            수정안 복사
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {analysis.rewrites.length === 0 ? (
                  <div className="rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600 dark:border-white/10 dark:bg-black/20 dark:text-zinc-400">
                    수정 제안이 없습니다.
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                조항별 분석
              </div>
              <div className="text-xs text-zinc-600 dark:text-zinc-400">
                {analysis.clauses.length}개
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {analysis.clauses.slice(0, 12).map((c) => (
                <details
                  key={c.id}
                  className="group rounded-2xl border border-zinc-200 bg-white p-4 open:bg-zinc-50 dark:border-white/10 dark:bg-black/20 dark:open:bg-white/5"
                >
                  <summary className="cursor-pointer list-none">
                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                          {c.title}
                        </div>
                        <div className="text-xs text-zinc-600 dark:text-zinc-400">
                          키워드: {c.keywords.join(", ") || "(없음)"}
                        </div>
                      </div>
                      <span className="text-xs text-zinc-500 group-open:hidden dark:text-zinc-400">
                        펼치기
                      </span>
                      <span className="hidden text-xs text-zinc-500 group-open:inline dark:text-zinc-400">
                        접기
                      </span>
                    </div>
                  </summary>
                  <div className="mt-3 grid grid-cols-1 gap-3">
                    <pre className="whitespace-pre-wrap rounded-xl bg-white p-3 text-xs leading-5 text-zinc-800 ring-1 ring-zinc-200 dark:bg-black/30 dark:text-zinc-200 dark:ring-white/10">
                      {c.original}
                    </pre>
                    <div className="grid grid-cols-1 gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                      <div>
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          기능:
                        </span>{" "}
                        {c.function}
                      </div>
                      <div>
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          영향:
                        </span>{" "}
                        {c.impact}
                      </div>
                    </div>
                  </div>
                </details>
              ))}
              {analysis.clauses.length > 12 ? (
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  화면에는 상위 12개 조항만 표시합니다.
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "chat",
      label: "AI 계약 챗봇",
      content: (
        <div className="space-y-3">
          <div className="text-sm text-zinc-600 dark:text-zinc-400">
            업로드/입력된 계약 내용을 기반으로 질문에 답하는 AI 챗봇입니다.
          </div>
          <ChatPanel
            disabled={!analysis}
            onAsk={async (q) => {
              if (!analysis) return "먼저 계약을 업로드하고 분석을 실행해 주세요.";
              return answerContractQuestionMock(q, analysis);
            }}
          />
        </div>
      ),
    },
    {
      key: "manage",
      label: "계약 관리",
      content: (
        <div className="space-y-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            계약서 히스토리와 상태를 한곳에서 확인합니다. 아래 목록은 UI 확인용 목 데이터입니다.
          </p>
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-black/20">
            <table className="min-w-full border-separate border-spacing-0 text-sm">
              <thead className="bg-zinc-50 text-xs text-zinc-500 dark:bg-white/5 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">계약명</th>
                  <th className="px-4 py-2 text-left font-medium">업로드 일시</th>
                  <th className="px-4 py-2 text-left font-medium">위험 점수</th>
                  <th className="px-4 py-2 text-left font-medium">상태</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-zinc-200 text-zinc-700 dark:border-white/10 dark:text-zinc-200">
                  <td className="px-4 py-3">B2B 서비스 이용 계약</td>
                  <td className="px-4 py-3">2026-04-01 09:12</td>
                  <td className="px-4 py-3">72 / 100</td>
                  <td className="px-4 py-3">분석 완료</td>
                </tr>
                <tr className="border-t border-zinc-200 text-zinc-700 dark:border-white/10 dark:text-zinc-200">
                  <td className="px-4 py-3">클라우드 SaaS 구독 계약</td>
                  <td className="px-4 py-3">2026-03-18 14:40</td>
                  <td className="px-4 py-3">64 / 100</td>
                  <td className="px-4 py-3">검토 중</td>
                </tr>
                <tr className="border-t border-zinc-200 text-zinc-700 dark:border-white/10 dark:text-zinc-200">
                  <td className="px-4 py-3">프리랜서 용역 계약</td>
                  <td className="px-4 py-3">2026-03-02 11:05</td>
                  <td className="px-4 py-3">58 / 100</td>
                  <td className="px-4 py-3">분석 완료</td>
                </tr>
                <tr className="border-t border-zinc-200 text-zinc-700 dark:border-white/10 dark:text-zinc-200">
                  <td className="px-4 py-3">비밀유지(NDA) 합의서</td>
                  <td className="px-4 py-3">2026-02-24 10:00</td>
                  <td className="px-4 py-3">41 / 100</td>
                  <td className="px-4 py-3">보관</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
  ] satisfies {
    key: string;
    label: string;
    badge?: string | number;
    content: ReactNode;
  }[];

  return (
    <div className="font-sans text-zinc-900 dark:text-zinc-50">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {headerHero}

        <div className="mt-10">
          <Tabs value={tab} onChange={setTab} items={tabItems} />
        </div>

        <footer className="mt-10 text-xs text-zinc-500 dark:text-zinc-400">
          주의: 본 서비스는 법률 자문을 제공하지 않습니다. 계약 및 개인정보는 관련
          법령과 내부 정책에 따라 안전하게 처리해야 합니다.
        </footer>
      </div>
    </div>
  );
}
