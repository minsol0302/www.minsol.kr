"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DEFAULT_MOCK_USER,
  MOCK_USER_STORAGE_KEY,
  type MockUser,
} from "../lib/mockSession";

const recentContracts = [
  {
    title: "B2B 서비스 이용 계약",
    date: "2026-04-01",
    score: 72,
    tag: "분석 완료",
  },
  {
    title: "클라우드 SaaS 구독 계약",
    date: "2026-03-18",
    score: 64,
    tag: "검토 중",
  },
  {
    title: "프리랜서 용역 계약",
    date: "2026-03-02",
    score: 58,
    tag: "분석 완료",
  },
];

export default function MyPage() {
  const [user, setUser] = useState<MockUser>(DEFAULT_MOCK_USER);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(MOCK_USER_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as MockUser;
      if (parsed?.name && parsed?.email) {
        setUser({ name: parsed.name, email: parsed.email, loggedInAt: parsed.loggedInAt });
      }
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-gradient-to-br from-white via-[#f4f8fc] to-white shadow-sm dark:border-white/10 dark:from-zinc-950 dark:via-zinc-900/80 dark:to-zinc-950">
        <div className="border-b border-zinc-200/80 bg-[#367bb8]/10 px-6 py-8 dark:border-white/10 dark:bg-[#367bb8]/15">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#367bb8] text-xl font-bold text-white shadow-md">
                박
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {user.name}
                </h1>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {user.email}
                </p>
                {user.loggedInAt ? (
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                    최근 로그인:{" "}
                    {new Date(user.loggedInAt).toLocaleString("ko-KR", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/upload"
                className="inline-flex items-center justify-center rounded-full bg-[#367bb8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#2d6495]"
              >
                새 계약 분석
              </Link>
              <Link
                href="/manage"
                className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white/80 px-5 py-2.5 text-sm font-medium text-zinc-800 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
              >
                계약 관리
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-black/20">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              이번 달 분석
            </div>
            <div className="mt-2 text-3xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
              12
            </div>
            <div className="mt-1 text-xs text-zinc-500">건 (목 데이터)</div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-black/20">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              저장된 계약
            </div>
            <div className="mt-2 text-3xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
              5
            </div>
            <div className="mt-1 text-xs text-zinc-500">건 (목 데이터)</div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-black/20">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              즐겨찾기 조항
            </div>
            <div className="mt-2 text-3xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
              3
            </div>
            <div className="mt-1 text-xs text-zinc-500">건 (목 데이터)</div>
          </div>
        </div>

        <div className="border-t border-zinc-200 px-6 py-6 dark:border-white/10">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              최근 본 계약
            </h2>
            <Link
              href="/manage"
              className="text-sm font-medium text-[#367bb8] hover:underline dark:text-[#95c4f0]"
            >
              전체 보기
            </Link>
          </div>
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-black/20">
            <table className="min-w-full border-separate border-spacing-0 text-sm">
              <thead className="bg-zinc-50 text-xs text-zinc-500 dark:bg-white/5 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-2.5 text-left font-medium">계약명</th>
                  <th className="px-4 py-2.5 text-left font-medium">날짜</th>
                  <th className="px-4 py-2.5 text-left font-medium">위험 점수</th>
                  <th className="px-4 py-2.5 text-left font-medium">상태</th>
                </tr>
              </thead>
              <tbody>
                {recentContracts.map((row) => (
                  <tr
                    key={row.title}
                    className="border-t border-zinc-200 text-zinc-800 dark:border-white/10 dark:text-zinc-200"
                  >
                    <td className="px-4 py-3 font-medium">{row.title}</td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                      {row.date}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{row.score} / 100</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-white/10 dark:text-zinc-300">
                        {row.tag}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-zinc-200 p-6 sm:grid-cols-2 dark:border-white/10">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-5 dark:border-white/10 dark:bg-white/5">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              알림 설정
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              분석 완료·위험도 변동 시 이메일로 알림을 받을 수 있습니다. (UI만 표시)
            </p>
            <button
              type="button"
              className="mt-4 text-sm font-medium text-[#367bb8] hover:underline dark:text-[#95c4f0]"
            >
              설정 열기 →
            </button>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-5 dark:border-white/10 dark:bg-white/5">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              계정 · 보안
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              비밀번호 변경, 로그인 기록, 연동된 소셜 계정을 관리합니다.
            </p>
            <Link
              href="/login"
              className="mt-4 inline-block text-sm font-medium text-[#367bb8] hover:underline dark:text-[#95c4f0]"
            >
              로그인 화면으로 →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
