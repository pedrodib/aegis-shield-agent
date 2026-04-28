export type RiskLevel = 'low' | 'medium' | 'high';

export interface BreakingChange {
  description: string;
  affectedApi: string;
  migration: string;
}

export interface RepoInfo {
  owner: string;
  repo: string;
  defaultBranch: string;
  url: string;
}

export interface ChangelogAnalysis {
  fromVersion: string;
  toVersion: string;
  breakingChanges: BreakingChange[];
  rawChangelog: string;
  riskLevel: RiskLevel;
  affectedSymbols: string[];
}
