import * as fs from 'node:fs';
import * as path from 'node:path';
import { ChangePlan } from '../../common/interfaces/plan.interface';
import { BreakingChange } from '../../common/interfaces/changelog.interface';
import { getStrings } from './translations';

export const AEGIS_DIR = path.join('ai', 'aegis-shield');

export class FileWriter {
  private readonly plansDir: string;
  private readonly t: ReturnType<typeof getStrings>;

  constructor(
    private readonly projectPath: string,
    lang = 'en',
  ) {
    this.plansDir = path.join(projectPath, AEGIS_DIR, 'plans');
    this.t = getStrings(lang);
  }

  ensureDirs(): void {
    fs.mkdirSync(this.plansDir, { recursive: true });
  }

  writePlan(plan: ChangePlan, breakingChanges: BreakingChange[] = []): string {
    const slug = plan.packageName.replace(/\//g, '__');
    const filePath = path.join(this.plansDir, `${slug}.md`);
    fs.writeFileSync(filePath, this.buildPlanMarkdown(plan, breakingChanges), 'utf8');
    return filePath;
  }

  writeSummary(content: string): string {
    const filePath = path.join(this.projectPath, AEGIS_DIR, 'SUMMARY.md');
    fs.writeFileSync(filePath, content, 'utf8');
    return filePath;
  }

  private buildPlanMarkdown(plan: ChangePlan, breakingChanges: BreakingChange[]): string {
    const t = this.t;
    const severityBadge = plan.severity.toUpperCase();
    const cvssStr = plan.cvss != null ? plan.cvss.toFixed(1) : 'N/A';
    const riskBar = '█'.repeat(plan.estimatedRisk) + '░'.repeat(10 - plan.estimatedRisk);

    const lines: string[] = [
      `# ${t.package}: \`${plan.packageName}\``,
      '',
      `> ${t.generatedBy} **Aegis Shield** — ${new Date().toISOString()}`,
      '',
      `## ${t.overview}`,
      '',
      `| ${t.field} | ${t.value} |`,
      `|---|---|`,
      `| ${t.package} | \`${plan.packageName}\` |`,
      `| ${t.currentVersion} | \`${plan.fromVersion}\` |`,
      `| ${t.targetVersion} | \`${plan.toVersion}\` |`,
      `| ${t.severity} | **${severityBadge}** |`,
      `| ${t.cvssScore} | ${cvssStr} |`,
      `| ${t.breakingRisk} | ${riskBar} ${plan.estimatedRisk}/10 |`,
      '',
      `## ${t.vulnerability}`,
      '',
      `**${plan.vulnerabilityTitle}**`,
      '',
      `## ${t.breakingChanges}`,
      '',
    ];

    if (breakingChanges.length > 0) {
      breakingChanges.forEach((bc, i) => {
        lines.push(
          `### ${i + 1}. ${bc.description}`,
          '',
          `- **${t.affectedApi}:** \`${bc.affectedApi}\``,
          `- **${t.migration}:** ${bc.migration}`,
          '',
        );
      });
    } else {
      lines.push(t.noBreakingChanges, '');
    }

    lines.push(`## ${t.upgradeSteps}`, '');
    plan.steps.forEach((step) => {
      lines.push(`${step.order}. ${step.description}`);
      if (step.codeExample) {
        lines.push('', `   \`\`\`bash`, `   ${step.codeExample}`, `   \`\`\``);
      }
      if (step.file) {
        lines.push(`   > File: \`${step.file}\``);
      }
      lines.push('');
    });

    if (plan.filesAffected.length > 0) {
      lines.push(`## ${t.filesToReview}`, '');
      plan.filesAffected.forEach((f) => lines.push(`- \`${f}\``));
      lines.push('');
    }

    lines.push(`## ${t.rollback}`, '', plan.rollbackHint, '');

    return lines.join('\n');
  }
}
