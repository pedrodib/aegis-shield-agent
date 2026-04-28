import { ChangePlan, AuditReport } from '../../common/interfaces/plan.interface';
import { getStrings } from './translations';

const SEVERITY_WEIGHT: Record<string, number> = {
  critical: 40,
  high: 30,
  moderate: 20,
  low: 10,
};

function urgencyScore(plan: ChangePlan): number {
  const severityPoints = SEVERITY_WEIGHT[plan.severity] ?? 10;
  const cvssPoints = plan.cvss ?? 5;
  return severityPoints + cvssPoints - plan.estimatedRisk * 0.5;
}

function reasonFor(plan: ChangePlan, t: ReturnType<typeof getStrings>): string {
  const parts: string[] = [];
  if (plan.severity === 'critical') parts.push(t.reasonCritical);
  else if (plan.severity === 'high') parts.push(t.reasonHigh);
  if (plan.cvss != null && plan.cvss >= 9) parts.push(`${t.reasonHighCvss} ${plan.cvss.toFixed(1)}`);
  if (plan.estimatedRisk <= 3) parts.push(t.reasonLowBreaking);
  else if (plan.estimatedRisk >= 7) parts.push(t.reasonHighBreaking);
  return parts.join(', ') || t.reasonModerate;
}

export function generateSummary(
  report: AuditReport,
  planFiles: Record<string, string>,
  lang = 'en',
): string {
  const t = getStrings(lang);
  const sorted = [...report.plans].sort((a, b) => urgencyScore(b) - urgencyScore(a));

  const lines: string[] = [
    `# ${t.summaryTitle}`,
    '',
    `> ${t.generated} ${report.scannedAt}  `,
    `> ${t.project}: \`${report.projectPath}\``,
    '',
    `## ${t.overviewSection}`,
    '',
    `| | |`,
    `|---|---|`,
    `| ${t.vulnsFound} | ${report.plans.length} |`,
    `| ${t.packagesWithPlans} | ${sorted.length} |`,
    `| ${t.packagesWithErrors} | ${Object.keys(report.errors).length} |`,
    '',
    `## ${t.recommendedOrder}`,
    '',
    `> ${t.sortedBy}: ${t.sortedByDesc}`,
    '',
    `| ${t.priority} | ${t.package} | ${t.severity} | ${t.cvssScore} | ${t.breakingRisk} | ${t.score} | ${t.plan} | ${t.reason} |`,
    `|---|---------|----------|------|---------------|-------|------|--------|`,
  ];

  sorted.forEach((plan, i) => {
    const score = urgencyScore(plan).toFixed(1);
    const cvssStr = plan.cvss != null ? plan.cvss.toFixed(1) : 'N/A';
    const relPath = planFiles[plan.packageName]
      ? `[📄](plans/${plan.packageName.replace(/\//g, '__')}.md)`
      : '—';
    lines.push(
      `| ${i + 1} | \`${plan.packageName}\` | **${plan.severity.toUpperCase()}** | ${cvssStr} | ${plan.estimatedRisk}/10 | ${score} | ${relPath} | ${reasonFor(plan, t)} |`,
    );
  });

  lines.push('');

  if (Object.keys(report.errors).length > 0) {
    lines.push(`## ${t.errorsSection}`, '');
    for (const [pkg, msg] of Object.entries(report.errors)) {
      lines.push(`- \`${pkg}\`: ${msg}`);
    }
    lines.push('');
  }

  if (report.agentErrors?.length > 0) {
    lines.push(`## ${t.agentErrorsSection}`, '');
    report.agentErrors.forEach((e) => lines.push(`- ${e}`));
    lines.push('');
  }

  lines.push(
    `## ${t.scoringMethod}`,
    '',
    `| Factor | Weight |`,
    `|---|---|`,
    `| Severity: critical | +40 pts |`,
    `| Severity: high | +30 pts |`,
    `| Severity: moderate | +20 pts |`,
    `| Severity: low | +10 pts |`,
    `| CVSS | +0–10 pts |`,
    `| ${t.breakingRisk} (1–10) | −0.5 pts each |`,
    '',
    t.scoringNote,
    '',
  );

  return lines.join('\n');
}
