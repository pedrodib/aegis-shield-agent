import { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { HumanMessage } from '@langchain/core/messages';
import { buildChangelogAnalystPrompt } from '../../prompts/changelog-analyst.prompt';
import { BreakingChange, RiskLevel } from '../../../common/interfaces/changelog.interface';
import { AegisStateType } from '../state';

interface ReasoningOutput {
  breakingChanges: BreakingChange[];
  riskLevel: RiskLevel;
  affectedSymbols: string[];
}

export function createReasoningNode(llm: BaseChatModel, lang = 'en') {
  return async (state: AegisStateType): Promise<Partial<AegisStateType>> => {
    const vuln = state.vulnerabilities[state.currentVulnIndex];
    if (!vuln) return {};

    const vulnData = state.perVuln[vuln.packageName];
    if (!vulnData?.analysis) return {};

    const { analysis } = vulnData;

    process.stderr.write(
      `${new Date().toISOString()} INFO [reasoning] Analysing ${vuln.packageName} (${analysis.fromVersion} → ${analysis.toVersion})\n`,
    );

    const prompt = buildChangelogAnalystPrompt(
      vuln.packageName,
      analysis.fromVersion,
      analysis.toVersion,
      analysis.rawChangelog,
      lang,
    );

    try {
      const response = await llm.invoke([new HumanMessage(prompt)]);
      const text = typeof response.content === 'string'
        ? response.content
        : (response.content[0] as any).text ?? '';

      const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed: ReasoningOutput = JSON.parse(cleaned);

      return {
        perVuln: {
          [vuln.packageName]: {
            ...vulnData,
            analysis: {
              ...analysis,
              breakingChanges: parsed.breakingChanges ?? [],
              riskLevel: parsed.riskLevel ?? 'medium',
              affectedSymbols: parsed.affectedSymbols ?? [],
            },
          },
        },
      };
    } catch (err) {
      const msg = `${vuln.packageName} reasoning: ${(err as Error).message}`;
      process.stderr.write(`${new Date().toISOString()} ERROR [reasoning] ${msg}\n`);
      return {
        errors: [msg],
      };
    }
  };
}
