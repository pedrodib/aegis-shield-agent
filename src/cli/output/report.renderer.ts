import * as CliTable3 from 'cli-table3';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Table = (CliTable3 as any).default ?? CliTable3;
import { AuditReport } from '../../common/interfaces/plan.interface';

const RESET = '\x1b[0m';
const RED = '\x1b[31m';
const YELLOW = '\x1b[33m';
const GREEN = '\x1b[32m';
const BOLD = '\x1b[1m';
const CYAN = '\x1b[36m';
const DIM = '\x1b[2m';

export class ReportRenderer {
  render(report: AuditReport): string {
    const lines: string[] = [];

    lines.push('');
    lines.push(`${BOLD}${CYAN}╔══════════════════════════════════════╗${RESET}`);
    lines.push(`${BOLD}${CYAN}║         AEGIS SHIELD REPORT          ║${RESET}`);
    lines.push(`${BOLD}${CYAN}╚══════════════════════════════════════╝${RESET}`);
    lines.push('');
    lines.push(`${DIM}Project:   ${RESET}${report.projectPath}`);
    lines.push(`${DIM}Scanned:   ${RESET}${report.scannedAt}`);
    lines.push('');

    if (report.clean) {
      lines.push(`${GREEN}${BOLD}✔ No High/Critical vulnerabilities found.${RESET}`);
      lines.push('');
      return lines.join('\n');
    }

    lines.push(`${RED}${BOLD}✘ Found ${report.plans.length} vulnerability plan(s)${RESET}`);
    lines.push('');

    for (const plan of report.plans) {
      const riskColor = plan.estimatedRisk >= 7 ? RED : plan.estimatedRisk >= 4 ? YELLOW : GREEN;

      lines.push(`${BOLD}${YELLOW}▶ Package: ${plan.packageName}${RESET}`);
      lines.push(`  ${DIM}Version:${RESET}  ${plan.fromVersion}  →  ${GREEN}${plan.toVersion}${RESET}`);
      lines.push(`  ${DIM}Risk:${RESET}     ${riskColor}${plan.estimatedRisk}/10${RESET}`);
      lines.push('');

      if (plan.steps.length > 0) {
        lines.push(`  ${BOLD}Upgrade Plan:${RESET}`);
        for (const step of plan.steps) {
          lines.push(`  ${DIM}${step.order}.${RESET} ${step.description}`);
          if (step.codeExample) {
            lines.push(`     ${DIM}${step.codeExample}${RESET}`);
          }
        }
        lines.push('');
      }

      if (plan.filesAffected.length > 0) {
        const table = new Table({
          head: [`${BOLD}Files to Review${RESET}`],
          style: { head: [], border: ['dim'] },
        });
        plan.filesAffected.forEach((f) => table.push([f]));
        lines.push(table.toString());
        lines.push('');
      }

      lines.push(`  ${DIM}Rollback:${RESET} ${plan.rollbackHint}`);
      lines.push(`  ${'─'.repeat(50)}`);
      lines.push('');
    }

    if (Object.keys(report.errors).length > 0) {
      lines.push(`${YELLOW}${BOLD}Warnings:${RESET}`);
      for (const [pkg, msg] of Object.entries(report.errors)) {
        lines.push(`  ${YELLOW}⚠ ${pkg}:${RESET} ${msg}`);
      }
      lines.push('');
    }

    if (report.agentErrors?.length > 0) {
      lines.push(`${RED}${BOLD}Agent errors (LLM/graph failures):${RESET}`);
      for (const msg of report.agentErrors) {
        lines.push(`  ${RED}✘${RESET} ${msg}`);
      }
      lines.push('');
    }

    return lines.join('\n');
  }
}
