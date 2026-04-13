export default function ManagePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        계약 관리
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        계약서 히스토리, 태그, 즐겨찾기, 팀별 권한 등을 관리하는 화면입니다. 아래는 UI 확인용 목 데이터입니다.
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-black/20">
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
  );
}
