export interface PlanStep {
  order: number;
  description: string;
  codeExample?: string;
  file?: string;
}

export interface ChangePlan {
  packageName: string;
  fromVersion: string;
  toVersion: string;
  severity: string;
  cvss: number | null;
  vulnerabilityTitle: string;
  steps: PlanStep[];
  filesAffected: string[];
  estimatedRisk: number;
  rollbackHint: string;
}

export interface AuditReport {
  projectPath: string;
  scannedAt: string;
  clean: boolean;
  plans: ChangePlan[];
  errors: Record<string, string>;
  agentErrors: string[];
}
