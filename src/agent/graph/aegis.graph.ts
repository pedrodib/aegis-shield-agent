import { StateGraph, END, START } from '@langchain/langgraph';
import { AegisState, AegisStateType } from './state';
import { createAuditNode } from './nodes/audit.node';
import { createResolveRepoNode } from './nodes/resolve-repo.node';
import { createChangelogNode } from './nodes/changelog.node';
import { createReasoningNode } from './nodes/reasoning.node';
import { createPlannerNode } from './nodes/planner.node';
import { AuditService } from '../../audit/audit.service';
import { RepoResolver } from '../../github/repo.resolver';
import { AnalyzeChangelogTool } from '../../github/tools/analyze-changelog.tool';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';

export interface AegisDependencies {
  auditService: AuditService;
  repoResolver: RepoResolver;
  analyzeChangelog: AnalyzeChangelogTool;
  llm: BaseChatModel;
  lang: string;
}

function hasVulnerabilities(state: AegisStateType): string {
  return state.vulnerabilities.length > 0 ? 'process' : END;
}

function hasMoreVulns(state: AegisStateType): string {
  const next = state.currentVulnIndex + 1;
  return next < state.vulnerabilities.length ? 'increment' : END;
}

function hasRepo(state: AegisStateType): string {
  const vuln = state.vulnerabilities[state.currentVulnIndex];
  if (!vuln) return END;
  return state.perVuln[vuln.packageName]?.repo ? 'changelog' : 'increment';
}

export function buildAegisGraph(deps: AegisDependencies) {
  const graph = new StateGraph(AegisState);

  const auditNode = createAuditNode(deps.auditService);
  const resolveRepoNode = createResolveRepoNode(deps.repoResolver);
  const changelogNode = createChangelogNode(deps.analyzeChangelog);
  const reasoningNode = createReasoningNode(deps.llm, deps.lang);
  const plannerNode = createPlannerNode(deps.llm, deps.lang);

  const incrementNode = async (state: AegisStateType): Promise<Partial<AegisStateType>> => ({
    currentVulnIndex: state.currentVulnIndex + 1,
  });

  graph
    .addNode('audit', auditNode)
    .addNode('resolveRepo', resolveRepoNode)
    .addNode('changelog', changelogNode)
    .addNode('reasoning', reasoningNode)
    .addNode('planner', plannerNode)
    .addNode('increment', incrementNode)
    .addEdge(START, 'audit')
    .addConditionalEdges('audit', hasVulnerabilities, { process: 'resolveRepo', [END]: END })
    .addConditionalEdges('resolveRepo', hasRepo, { changelog: 'changelog', increment: 'increment' })
    .addEdge('changelog', 'reasoning')
    .addEdge('reasoning', 'planner')
    .addConditionalEdges('planner', hasMoreVulns, { increment: 'increment', [END]: END })
    .addEdge('increment', 'resolveRepo');

  return graph.compile();
}
