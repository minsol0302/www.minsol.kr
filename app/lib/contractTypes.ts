export type RiskLevel = "낮음" | "중간" | "높음";

export type ContractFileKind = "pdf" | "image" | "text";

export type ContractInput = {
  kind: ContractFileKind;
  filename?: string;
  mimeType?: string;
  text: string;
};

export type ContractSummary = {
  threeLines: string[];
  plain: string;
  practitionerRisk: string;
  bullets: string[];
};

export type ClauseAnalysis = {
  id: string;
  title: string;
  original: string;
  function: string;
  impact: string;
  keywords: string[];
};

export type RiskFinding = {
  id: string;
  title: string;
  level: RiskLevel;
  why: string;
  impact: string;
  similarCase: string;
  clauseId?: string;
};

export type RewriteSuggestion = {
  id: string;
  clauseId: string;
  original: string;
  suggested: string;
  reason: string;
};

export type RiskScores = {
  total: number; // 0~100
  money: number;
  liability: number;
  termination: number;
  autoRenewal: number;
};

export type ContractAnalysis = {
  summary: ContractSummary;
  clauses: ClauseAnalysis[];
  risks: RiskFinding[];
  rewrites: RewriteSuggestion[];
  scores: RiskScores;
};

