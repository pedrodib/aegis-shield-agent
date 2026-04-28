import { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { HumanMessage } from '@langchain/core/messages';
import { buildChangePlannerPrompt } from '../../prompts/change-planner.prompt';
import { ChangePlan } from '../../../common/interfaces/plan.interface';
import { AegisStateType } from '../state';

export function createPlannerNode(llm: BaseChatModel, lang = 'en') {
  return async (state: AegisStateType): Promise<Partial<AegisStateType>> => {
    const vuln = state.vulnerabilities[state.currentVulnIndex];
    if (!vuln) return {};

    const vulnData = state.perVuln[vuln.packageName];
    if (!vulnData?.analysis) return {};

    const { analysis } = vulnData;

    process.stderr.write(
      `${new Date().toISOString()} INFO [planner] Building upgrade plan for ${vuln.packageName}\n`,
    );

    const prompt = buildChangePlannerPrompt(vuln, analysis, state.projectPath, lang);

    try {
      const response = await llm.invoke([new HumanMessage(prompt)]);
      const text = typeof response.content === 'string'
        ? response.content
        : (response.content[0] as any).text ?? '';

      const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const raw = JSON.parse(cleaned);

      const plan: ChangePlan = {
        packageName: vuln.packageName,
        fromVersion: analysis.fromVersion,
        toVersion: analysis.toVersion,
        severity: vuln.severity,
        cvss: vuln.cvss,
        vulnerabilityTitle: vuln.title,
        steps: raw.steps ?? [],
        filesAffected: raw.filesAffected ?? [],
        estimatedRisk: raw.estimatedRisk ?? 5,
        rollbackHint: raw.rollbackHint ?? 'git revert package.json and package-lock.json',
      };

      return {
        perVuln: {
          [vuln.packageName]: { ...vulnData, plan },
        },
      };
    } catch (err) {
      const msg = `${vuln.packageName} planner: ${(err as Error).message}`;
      process.stderr.write(`${new Date().toISOString()} ERROR [planner] ${msg}\n`);
      return {
        errors: [msg],
      };
    }
  };
}
