import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { AgentTool } from '../../common/interfaces/tool.interface';
import { ChangePlan } from '../../common/interfaces/plan.interface';
import { ChangelogAnalysis } from '../../common/interfaces/changelog.interface';
import { Vulnerability } from '../../common/interfaces/vulnerability.interface';
import { GeminiProvider } from '../llm/gemini.provider';
import { HumanMessage } from '@langchain/core/messages';
import { buildChangePlannerPrompt } from '../prompts/change-planner.prompt';

const inputSchema = z.object({
  vulnerability: z.any().describe('Vulnerability object from run_npm_audit'),
  changelogAnalysis: z.any().describe('ChangelogAnalysis object from analyze_changelog'),
  projectPath: z.string(),
});

type Input = z.infer<typeof inputSchema>;

@Injectable()
export class PlanChangesTool implements AgentTool<Input, ChangePlan> {
  readonly name = 'plan_changes';
  readonly description = 'Uses Gemini to generate a step-by-step upgrade plan for a vulnerable package';
  readonly inputSchema = inputSchema;

  constructor(private readonly gemini: GeminiProvider) {}

  async execute(input: Input): Promise<ChangePlan> {
    const { vulnerability, changelogAnalysis, projectPath } = input;

    const prompt = buildChangePlannerPrompt(
      vulnerability as Vulnerability,
      changelogAnalysis as ChangelogAnalysis,
      projectPath,
    );

    const response = await this.gemini.model.invoke([new HumanMessage(prompt)]);
    const text = typeof response.content === 'string'
      ? response.content
      : (response.content[0] as any).text ?? '';

    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const raw = JSON.parse(cleaned);

    return {
      packageName: vulnerability.packageName,
      fromVersion: changelogAnalysis.fromVersion,
      toVersion: changelogAnalysis.toVersion,
      severity: vulnerability.severity,
      cvss: vulnerability.cvss,
      vulnerabilityTitle: vulnerability.title,
      steps: raw.steps ?? [],
      filesAffected: raw.filesAffected ?? [],
      estimatedRisk: raw.estimatedRisk ?? 5,
      rollbackHint: raw.rollbackHint ?? 'git revert package.json and package-lock.json',
    };
  }
}
