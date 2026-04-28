import { Annotation } from '@langchain/langgraph';
import { Vulnerability } from '../../common/interfaces/vulnerability.interface';
import { RepoInfo, ChangelogAnalysis } from '../../common/interfaces/changelog.interface';
import { ChangePlan } from '../../common/interfaces/plan.interface';

export interface PerVulnData {
  repo?: RepoInfo;
  analysis?: ChangelogAnalysis;
  plan?: ChangePlan;
  error?: string;
}

export const AegisState = Annotation.Root({
  projectPath: Annotation<string>(),
  severityFloor: Annotation<'high' | 'critical'>(),
  vulnerabilities: Annotation<Vulnerability[]>({
    reducer: (_, next) => next,
    default: () => [],
  }),
  currentVulnIndex: Annotation<number>({
    reducer: (_, next) => next,
    default: () => 0,
  }),
  perVuln: Annotation<Record<string, PerVulnData>>({
    reducer: (prev, next) => ({ ...prev, ...next }),
    default: () => ({}),
  }),
  errors: Annotation<string[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
});

export type AegisStateType = typeof AegisState.State;
