"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import {
  DEFAULT_MOCK_USER,
  MOCK_USER_STORAGE_KEY,
} from "../lib/mockSession";

function saveMockSession(email: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    MOCK_USER_STORAGE_KEY,
    JSON.stringify({
      ...DEFAULT_MOCK_USER,
      email: email.trim() || DEFAULT_MOCK_USER.email,
      loggedInAt: new Date().toISOString(),
    }),
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  function goHomeAfterLogin(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    setBusy(true);
    saveMockSession(email);
    setTimeout(() => {
      setBusy(false);
      router.push("/mypage");
    }, 200);
  }

  function socialLogin(provider: string) {
    setBusy(true);
    saveMockSession(`${provider}.user@example.com`);
    setTimeout(() => {
      setBusy(false);
      router.push("/mypage");
    }, 200);
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-950">
        <div className="text-center">
          <p className="text-xs font-medium text-[#367bb8] dark:text-[#95c4f0]">
            계약한눈
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            로그인
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            이메일로 로그인하거나 소셜 계정으로 연결하세요.
          </p>
        </div>

        <form className="mt-8 space-y-4" onSubmit={goHomeAfterLogin}>
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              이메일
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm outline-none ring-[#367bb8]/0 transition focus:border-[#367bb8] focus:ring-2 focus:ring-[#367bb8]/20 dark:border-white/10 dark:bg-black/30 dark:text-zinc-100"
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                비밀번호
              </label>
              <a
                href="#"
                className="text-xs text-[#367bb8] hover:underline dark:text-[#95c4f0]"
                onClick={(e) => e.preventDefault()}
              >
                비밀번호 찾기
              </a>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#367bb8] focus:ring-2 focus:ring-[#367bb8]/20 dark:border-white/10 dark:bg-black/30 dark:text-zinc-100"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex h-11 w-full items-center justify-center rounded-xl bg-[#367bb8] text-sm font-semibold text-white shadow-sm hover:bg-[#2d6495] disabled:opacity-60 dark:bg-[#367bb8] dark:hover:bg-[#2d6495]"
          >
            {busy ? "처리 중…" : "이메일로 로그인"}
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-200 dark:border-white/10" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-3 text-zinc-500 dark:bg-zinc-950 dark:text-zinc-400">
              또는 소셜 계정으로 계속
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => socialLogin("google")}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:bg-white/10"
          >
            <span className="text-base" aria-hidden>
              G
            </span>
            Google
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => socialLogin("naver")}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#03C75A] text-sm font-semibold text-white hover:bg-[#02b351] disabled:opacity-60"
          >
            <span className="font-black" aria-hidden>
              N
            </span>
            네이버
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => socialLogin("kakao")}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#FEE500] text-sm font-semibold text-[#191919] hover:bg-[#f5dc00] disabled:opacity-60"
          >
            <span aria-hidden>💬</span>
            카카오
          </button>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => socialLogin("apple")}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          Apple로 계속하기
        </button>

        <p className="mt-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
          계정이 없으신가요?{" "}
          <a
            href="#"
            className="font-medium text-[#367bb8] hover:underline dark:text-[#95c4f0]"
            onClick={(e) => e.preventDefault()}
          >
            회원가입
          </a>
        </p>
      </div>
    </div>
  );
}
