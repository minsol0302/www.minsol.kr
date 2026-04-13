"use client";

import { ChatPanel } from "../components/ChatPanel";
import {
  analyzeContractMock,
  answerContractQuestionMock,
} from "../lib/mockAnalyze";

const mockContractText = `제1조(목적) 본 계약은 갑이 을에게 서비스를 제공함에 있어 권리·의무 및 책임사항을 정함을 목적으로 한다.
제2조(계약기간) 계약기간은 1년으로 하며, 만료 30일 전 서면 해지 통지가 없는 경우 1년 단위로 자동 갱신된다.
제3조(손해배상) 을이 본 계약을 위반하여 갑에게 손해를 발생시킨 경우 을은 갑에게 발생한 손해 전액을 배상한다.
제4조(책임의 제한) 갑은 불가항력으로 인한 손해에 대하여 책임을 부담하지 아니한다.
제5조(일방적 변경) 갑은 서비스 운영상 필요하다고 판단되는 경우 본 계약의 일부를 사전 통지 후 변경할 수 있다.
제6조(관할) 본 계약과 관련한 분쟁은 갑의 본점 소재지 관할 법원을 전속 관할로 한다.`;

const mockAnalysis = analyzeContractMock({
  kind: "text",
  text: mockContractText,
});

export default function ChatPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        AI 계약 챗봇
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        업로드된 계약 내용을 바탕으로 해지 조건, 위약금, 특정 조항 설명 등 다양한 질문에
        답변하는 챗봇입니다. 아래는 목 데이터 기준 분석 결과와 연동된 응답입니다.
      </p>

      <div className="mt-6">
        <ChatPanel
          onAsk={async (q) => answerContractQuestionMock(q, mockAnalysis)}
        />
      </div>
    </div>
  );
}
