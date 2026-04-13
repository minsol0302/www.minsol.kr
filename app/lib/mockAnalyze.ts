import type {
  ClauseAnalysis,
  ContractAnalysis,
  ContractInput,
  RiskFinding,
  RiskLevel,
  RiskScores,
  RewriteSuggestion,
} from "./contractTypes";

function clampScore(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function levelFromScore(score01: number): RiskLevel {
  if (score01 >= 0.7) return "높음";
  if (score01 >= 0.4) return "중간";
  return "낮음";
}

function normalizeText(text: string) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function mockOcrExtract(input: {
  kind: "pdf" | "image";
  filename?: string;
}): string {
  const base = `※ OCR 추출 예시(목 데이터)

계약명: 서비스 이용 계약서
당사자: 갑(서비스 제공자) / 을(고객)

제1조(목적) 본 계약은 갑이 을에게 서비스를 제공함에 있어 권리·의무 및 책임사항을 정함을 목적으로 한다.
제2조(계약기간) 계약기간은 1년으로 하며, 만료 30일 전 서면 해지 통지가 없는 경우 1년 단위로 자동 갱신된다.
제3조(손해배상) 을이 본 계약을 위반하여 갑에게 손해를 발생시킨 경우 을은 갑에게 발생한 손해 전액을 배상한다.
제4조(책임의 제한) 갑은 천재지변, 시스템 장애 등 불가항력으로 인한 손해에 대하여 책임을 부담하지 아니한다.
제5조(일방적 변경) 갑은 서비스 운영상 필요하다고 판단되는 경우 본 계약의 일부를 사전 통지 후 변경할 수 있다.
제6조(관할) 본 계약과 관련한 분쟁은 갑의 본점 소재지 관할 법원을 전속 관할로 한다.
`;

  return `${base}\n[파일] ${input.filename ?? "(이름 없음)"}\n`;
}

function splitClauses(text: string): { title: string; body: string }[] {
  const t = normalizeText(text);
  if (!t) return [];

  const marker = /(^|\n)(제\s*\d+\s*조\s*\([^)]+\))/g;
  const parts: { idx: number; title: string }[] = [];
  for (const m of t.matchAll(marker)) {
    parts.push({ idx: m.index ?? 0, title: m[2].trim() });
  }
  if (parts.length === 0) {
    // Fallback: split by blank lines (paragraphs)
    return t
      .split(/\n\s*\n/)
      .map((p, i) => ({ title: `문단 ${i + 1}`, body: p.trim() }))
      .filter((x) => x.body.length > 0);
  }

  const out: { title: string; body: string }[] = [];
  for (let i = 0; i < parts.length; i++) {
    const start = parts[i].idx;
    const end = i + 1 < parts.length ? parts[i + 1].idx : t.length;
    const chunk = t.slice(start, end).trim();
    const title = parts[i].title;
    const body = chunk.replace(title, "").trim();
    out.push({ title, body: body || chunk });
  }
  return out;
}

function pickKeywords(s: string) {
  const dict = [
    "손해배상",
    "배상",
    "위약금",
    "자동 갱신",
    "해지",
    "면책",
    "책임",
    "일방",
    "변경",
    "관할",
    "전속",
    "모호",
    "불가항력",
  ];
  const hits = dict.filter((w) => s.includes(w));
  return Array.from(new Set(hits)).slice(0, 8);
}

function buildRiskFindings(clauses: ClauseAnalysis[]): RiskFinding[] {
  const risks: RiskFinding[] = [];
  const add = (r: Omit<RiskFinding, "id">) =>
    risks.push({ id: `risk_${risks.length + 1}`, ...r });

  for (const c of clauses) {
    const s = c.original;
    if (/손해\s*배상|전액\s*배상|무제한\s*배상/.test(s)) {
      add({
        title: "과도한 손해배상 가능성",
        level: "높음",
        why: "손해 범위·상한이 없거나 ‘전액 배상’으로 규정되면 예측 불가능한 비용 리스크가 커집니다.",
        impact: "분쟁 시 을(사용자)이 손해액 산정 전반을 부담하게 되어 협상력이 약화됩니다.",
        similarCase:
          "실무에서는 ‘직접손해에 한정’ 또는 ‘연간 이용료 한도’ 등으로 상한을 두는 방식이 흔합니다.",
        clauseId: c.id,
      });
    }

    if (/자동\s*갱신|묵시\s*갱신/.test(s)) {
      add({
        title: "자동 갱신(묵시 갱신) 조항",
        level: "중간",
        why: "갱신 거절 기한이 짧거나 통지 방식이 불명확하면 원치 않는 비용이 발생할 수 있습니다.",
        impact: "해지 시점 실수로 계약이 연장되어 추가 비용/의무가 이어질 수 있습니다.",
        similarCase:
          "갱신 60일 전, 이메일 포함 등 ‘명확한 통지 방식 + 충분한 기간’으로 정리하는 편이 안전합니다.",
        clauseId: c.id,
      });
    }

    if (/책임.*부담하지|면책|일체\s*책임\s*없/.test(s)) {
      add({
        title: "책임 면제/책임 제한 조항",
        level: "중간",
        why: "제공자 책임이 과도하게 면제되면 장애/데이터 손실 등 핵심 손해에 대해 구제가 어려울 수 있습니다.",
        impact: "서비스 문제 발생 시 손해 회복이 제한되어 운영 리스크가 커집니다.",
        similarCase:
          "고의·중과실은 제외, SLA/환불/크레딧 규정 등으로 균형을 맞추는 구조가 일반적입니다.",
        clauseId: c.id,
      });
    }

    if (/일방.*변경|사전\s*통지\s*후\s*변경/.test(s)) {
      add({
        title: "일방적 계약 변경 조항",
        level: "중간",
        why: "변경 범위·거절권·해지권이 없으면 불리한 조건으로 일방 변경될 수 있습니다.",
        impact: "조건 변경에 동의하지 않아도 계약이 유지되는 상황이 생길 수 있습니다.",
        similarCase:
          "중요 변경 시 을의 동의, 또는 변경 통지 후 해지권 부여가 자주 사용됩니다.",
        clauseId: c.id,
      });
    }

    if (/전속\s*관할|관할\s*법원/.test(s)) {
      add({
        title: "불리한 관할(전속 관할) 조항",
        level: "낮음",
        why: "상대방 소재지 관할로 고정되면 분쟁 대응 비용(이동/대리인 선임)이 증가할 수 있습니다.",
        impact: "소송·조정 등 분쟁 절차에서 비용/시간 부담이 커질 수 있습니다.",
        similarCase:
          "중립적 관할 또는 민사소송법 일반 관할을 따르도록 조정하는 사례가 많습니다.",
        clauseId: c.id,
      });
    }
  }

  return risks.slice(0, 12);
}

function buildRewriteSuggestions(
  clauses: ClauseAnalysis[],
  risks: RiskFinding[],
): RewriteSuggestion[] {
  const rewrites: RewriteSuggestion[] = [];
  const riskByClause = new Map<string, RiskFinding[]>();
  for (const r of risks) {
    if (!r.clauseId) continue;
    riskByClause.set(r.clauseId, [...(riskByClause.get(r.clauseId) ?? []), r]);
  }

  for (const c of clauses) {
    const rs = riskByClause.get(c.id) ?? [];
    if (rs.length === 0) continue;

    const original = c.original.trim();
    let suggested = original;
    let reason = rs[0].why;

    if (rs.some((r) => r.title.includes("손해배상"))) {
      suggested = original
        .replace(/전액/g, "직접손해에 한하여")
        .concat(
          "\n(예: 손해배상 한도는 최근 12개월 지급한 이용료 총액을 초과하지 않는다.)",
        );
      reason =
        "손해 범위를 ‘직접손해’로 한정하고 배상 상한을 두면 예측 가능한 리스크 관리가 가능합니다.";
    } else if (rs.some((r) => r.title.includes("자동 갱신"))) {
      suggested = original.concat(
        "\n(예: 만료 60일 전까지 이메일 또는 서면으로 해지 통지 시 갱신되지 않는다.)",
      );
      reason =
        "갱신 거절 기한과 통지 수단을 명확히 하면 의도치 않은 연장 리스크를 줄일 수 있습니다.";
    } else if (rs.some((r) => r.title.includes("일방적 계약 변경"))) {
      suggested = original.concat(
        "\n(예: 중요 변경은 을의 사전 동의를 받으며, 동의하지 않을 경우 을은 위약금 없이 해지할 수 있다.)",
      );
      reason =
        "변경 범위·절차·거절권(해지권)을 두어 일방 변경으로 인한 불이익을 완화합니다.";
    } else if (rs.some((r) => r.title.includes("책임 면제"))) {
      suggested = original.concat(
        "\n(예: 갑의 고의 또는 중과실로 인한 손해는 면책 대상에서 제외한다.)",
      );
      reason =
        "고의/중과실 예외를 두면 서비스 제공자의 최소한의 책임을 확보할 수 있습니다.";
    } else if (rs.some((r) => r.title.includes("관할"))) {
      suggested = original.replace(
        /갑의 본점 소재지 관할 법원.*$/m,
        "민사소송법상 관할 법원에 따른다.",
      );
      reason = "전속 관할을 완화하면 분쟁 대응 비용을 줄일 수 있습니다.";
    }

    rewrites.push({
      id: `rw_${rewrites.length + 1}`,
      clauseId: c.id,
      original,
      suggested,
      reason,
    });
  }

  return rewrites.slice(0, 8);
}

function computeScores(clauses: ClauseAnalysis[], risks: RiskFinding[]): RiskScores {
  const text = clauses.map((c) => c.original).join("\n");
  const money =
    (/(손해\s*배상|위약금|배상)/.test(text) ? 35 : 10) +
    (/(전액\s*배상|무제한)/.test(text) ? 30 : 0);
  const liability =
    (/(면책|책임.*부담하지|일체\s*책임\s*없)/.test(text) ? 35 : 12) +
    (/(고의|중과실)/.test(text) ? -8 : 0);
  const termination =
    (/(해지|해제)/.test(text) ? 18 : 28) +
    (/(서면\s*통지|사전\s*통지)/.test(text) ? -6 : 4);
  const autoRenewal = /(자동\s*갱신|묵시\s*갱신)/.test(text) ? 60 : 15;

  const riskWeight = risks.reduce((acc, r) => {
    const w = r.level === "높음" ? 18 : r.level === "중간" ? 10 : 6;
    return acc + w;
  }, 0);

  const total = clampScore(
    0.25 * money +
      0.25 * liability +
      0.2 * termination +
      0.3 * autoRenewal +
      0.4 * (riskWeight / 3),
  );

  return {
    total,
    money: clampScore(money),
    liability: clampScore(liability),
    termination: clampScore(termination),
    autoRenewal: clampScore(autoRenewal),
  };
}

export function analyzeContractMock(input: ContractInput): ContractAnalysis {
  const text = normalizeText(input.text);
  const rawClauses = splitClauses(text);

  const clauses: ClauseAnalysis[] = rawClauses.slice(0, 40).map((c, idx) => {
    const original = [c.title, c.body].filter(Boolean).join("\n").trim();
    const keywords = pickKeywords(original);
    return {
      id: `cl_${idx + 1}`,
      title: c.title,
      original,
      function:
        "해당 조항이 계약에서 어떤 역할을 하는지(의무/권리/면책/기간 등)를 설명합니다.",
      impact:
        "사용자(을)에게 생길 수 있는 실질적 영향(비용/운영/법적 부담)을 요약합니다.",
      keywords,
    };
  });

  const risks = buildRiskFindings(clauses);
  const scores = computeScores(clauses, risks);

  const summary = {
    threeLines: [
      "계약의 목적/기간/책임 구조를 중심으로 핵심 의무를 요약합니다.",
      "자동 갱신 및 손해배상 범위가 사용자에게 비용 리스크를 줄 수 있습니다.",
      "일방 변경·면책 조항은 구제 수단을 약화시킬 수 있어 조정이 권장됩니다.",
    ],
    plain:
      "이 계약은 서비스 제공자가 고객에게 서비스를 제공하는 조건을 정합니다. 자동 갱신, 손해배상, 책임 제한, 관할 등에서 사용자에게 불리할 수 있는 표현이 포함되어 있어 확인이 필요합니다.",
    practitionerRisk:
      "리스크 포인트: 손해배상 상한 부재(전액 배상), 자동 갱신(통지 기한/수단), 면책 범위 과다, 일방 변경(거절권 부재), 전속 관할.",
    bullets: [
      "계약기간/갱신: 자동 갱신 + 해지 통지 요건 확인",
      "손해배상: 범위/상한/간접손해 배제 여부 확인",
      "책임 제한: 고의·중과실 예외 및 SLA/환불 조항 확인",
      "변경 조항: 중요 변경 시 동의/해지권 확보",
      "관할: 전속 관할 완화 검토",
    ],
  };

  const rewrites = buildRewriteSuggestions(clauses, risks);

  return { summary, clauses, risks, rewrites, scores };
}

export function answerContractQuestionMock(
  question: string,
  analysis: ContractAnalysis,
): string {
  const q = question.trim();
  if (!q) return "질문을 입력해 주세요.";

  const lc = q.toLowerCase();
  if (lc.includes("해지")) {
    const hit = analysis.clauses.find((c) => c.original.includes("해지"));
    return hit
      ? `계약서에서 해지 관련 문구가 보입니다:\n\n${hit.original}\n\n실무적으로는 해지 통지 기한/방식(이메일 가능 여부), 위약금/환불 조건을 함께 확인하세요.`
      : "현재 텍스트에서 ‘해지’ 관련 문구를 명확히 찾지 못했어요. 계약기간/갱신 조항을 다시 확인해 주세요.";
  }

  if (lc.includes("위약") || lc.includes("손해")) {
    const hit = analysis.risks.find((r) => r.title.includes("손해배상"));
    return hit
      ? `손해배상/위약 관련 리스크가 탐지됐습니다:\n- 위험도: ${hit.level}\n- 이유: ${hit.why}\n\n원 조항에 ‘상한’이 없다면 협상으로 한도를 두는 것을 권장합니다.`
      : "손해배상/위약금 관련 핵심 표현을 찾지 못했어요.";
  }

  if (lc.includes("조항") || lc.includes("제")) {
    const m = q.match(/제\s*(\d+)\s*조/);
    if (m) {
      const n = Number(m[1]);
      const clause = analysis.clauses[n - 1];
      if (clause) {
        return `요청하신 조항 요약입니다.\n\n[${clause.title}]\n${clause.function}\n\n영향: ${clause.impact}\n키워드: ${clause.keywords.join(", ") || "(없음)"}`;
      }
    }
  }

  return `질문을 계약서 맥락에서 정리해 답변합니다.\n\n- 질문: ${q}\n- 참고: 업로드된 계약 본문과 분석 결과를 함께 확인해 주세요.`;
}

