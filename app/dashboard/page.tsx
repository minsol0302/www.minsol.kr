import { analyzeContractMock } from "../lib/mockAnalyze";

const mockContractText = `제1조(목적) 본 계약은 갑이 을에게 서비스를 제공함에 있어 권리·의무 및 책임사항을 정함을 목적으로 한다.
제2조(계약기간) 계약기간은 1년으로 하며, 만료 30일 전 서면 해지 통지가 없는 경우 1년 단위로 자동 갱신된다.
제3조(손해배상) 을이 본 계약을 위반하여 갑에게 손해를 발생시킨 경우 을은 갑에게 발생한 손해 전액을 배상한다.
제4조(책임의 제한) 갑은 불가항력으로 인한 손해에 대하여 책임을 부담하지 아니한다.
제5조(일방적 변경) 갑은 서비스 운영상 필요하다고 판단되는 경우 본 계약의 일부를 사전 통지 후 변경할 수 있다.
제6조(관할) 본 계약과 관련한 분쟁은 갑의 본점 소재지 관할 법원을 전속 관할로 한다.`;

const analysis = analyzeContractMock({
  kind: "text",
  text: mockContractText,
});

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        대시보드
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        업로드된 계약들의 위험도, 요약, 핵심 포인트를 한눈에 보는 화면입니다. 아래는
        목 데이터로 구성된 예시입니다.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black/20">
          <div className="text-xs text-zinc-600 dark:text-zinc-400">
            전체 위험 점수
          </div>
          <div className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {analysis.scores.total}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black/20">
          <div className="text-xs text-zinc-600 dark:text-zinc-400">
            금전 / 책임 리스크
          </div>
          <div className="mt-2 text-sm text-zinc-800 dark:text-zinc-200">
            금전: {analysis.scores.money} · 책임: {analysis.scores.liability}
          </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black/20">
          <div className="text-xs text-zinc-600 dark:text-zinc-400">
            해지 / 자동 갱신
          </div>
          <div className="mt-2 text-sm text-zinc-800 dark:text-zinc-200">
            해지: {analysis.scores.termination} · 자동 갱신:{" "}
            {analysis.scores.autoRenewal}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 text-sm dark:border-white/10 dark:bg-black/20">
          <div className="font-medium text-zinc-900 dark:text-zinc-50">
            3줄 핵심 요약
          </div>
          <ul className="list-disc space-y-1 pl-5 text-zinc-700 dark:text-zinc-200">
            {analysis.summary.threeLines.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 text-sm dark:border-white/10 dark:bg-black/20">
          <div className="font-medium text-zinc-900 dark:text-zinc-50">
            핵심 포인트
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis.summary.bullets.map((b, i) => (
              <span
                key={i}
                className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200"
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

