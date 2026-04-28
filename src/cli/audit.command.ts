import { Command, CommandRunner, Option } from 'nest-commander';
import * as path from 'node:path';
import { AgentService } from '../agent/agent.service';
import { AuditService } from '../audit/audit.service';
import { JsonRenderer } from './output/json.renderer';
import { FileWriter, AEGIS_DIR } from './output/file.writer';
import { generateSummary } from './output/summary.generator';
import { AuditReport } from '../common/interfaces/plan.interface';

interface AuditCommandOptions {
  severity: 'high' | 'critical';
  json: boolean;
  noLlm: boolean;
  noWrite: boolean;
  lang: string;
}

const RESET = '\x1b[0m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const BOLD = '\x1b[1m';
const CYAN = '\x1b[36m';
const DIM = '\x1b[2m';

@Command({
  name: 'audit',
  arguments: '[projectPath]',
  description: 'Audit npm vulnerabilities and generate a safe upgrade plan',
})
export class AuditCommand extends CommandRunner {
  private readonly jsonRenderer = new JsonRenderer();

  constructor(
    private readonly agentService: AgentService,
    private readonly auditService: AuditService,
  ) {
    super();
  }

  async run(passedParams: string[], options: AuditCommandOptions): Promise<void> {
    const projectPath = path.resolve(passedParams[0] ?? process.cwd());
    const lang = options.lang;

    let report: AuditReport;

    if (options.noLlm) {
      const result = await this.auditService.run(projectPath, options.severity);
      report = {
        projectPath,
        scannedAt: new Date().toISOString(),
        clean: result.vulnerabilities.length === 0,
        plans: [],
        errors: {},
        agentErrors: [],
      };
    } else {
      report = await this.agentService.run(projectPath, options.severity, lang);
    }

    if (options.json) {
      process.stdout.write(this.jsonRenderer.render(report) + '\n');
      return;
    }

    if (report.clean) {
      process.stdout.write(`\n${GREEN}${BOLD}✔ No high/critical vulnerabilities found.${RESET}\n\n`);
      return;
    }

    // Write plan files and summary
    const planFiles: Record<string, string> = {};
    const aegisDir = path.join(projectPath, AEGIS_DIR);

    if (!options.noWrite && report.plans.length > 0) {
      const writer = new FileWriter(projectPath, lang);
      writer.ensureDirs();

      for (const plan of report.plans) {
        planFiles[plan.packageName] = writer.writePlan(plan);
      }

      const summaryContent = generateSummary(report, planFiles, lang);
      writer.writeSummary(summaryContent);
    }

    this.printTerminalSummary(report, aegisDir, planFiles, options.noWrite);

    const hasIssues = !report.clean || Object.keys(report.errors).length > 0;
    process.exitCode = hasIssues ? 1 : 0;
  }

  private printTerminalSummary(
    report: AuditReport,
    aegisDir: string,
    planFiles: Record<string, string>,
    noWrite: boolean,
  ): void {
    const vulnCount = report.plans.length + Object.keys(report.errors).length;
    const planCount = report.plans.length;

    process.stdout.write('\n');
    process.stdout.write(`${BOLD}${CYAN}Aegis Shield${RESET}  ${DIM}${report.scannedAt}${RESET}\n`);
    process.stdout.write(`${DIM}Project: ${RESET}${report.projectPath}\n\n`);

    process.stdout.write(
      `${YELLOW}${BOLD}⚠  ${vulnCount} vulnerable package(s) found.${RESET}` +
      `  ${planCount} plan(s) generated.\n\n`,
    );

    if (!noWrite && planCount > 0) {
      process.stdout.write(`${BOLD}📁 Files generated:${RESET}\n`);
      process.stdout.write(`   ${CYAN}${aegisDir}/${RESET}\n`);
      process.stdout.write(`   ${DIM}├─ SUMMARY.md${RESET}   ← start here\n`);
      process.stdout.write(`   ${DIM}└─ plans/${RESET}\n`);
      Object.keys(planFiles).forEach((pkg) => {
        process.stdout.write(`      ${DIM}└─ ${pkg.replace(/\//g, '__')}.md${RESET}\n`);
      });
      process.stdout.write('\n');

      process.stdout.write(`${BOLD}💡 Next step:${RESET}\n`);
      process.stdout.write(`   Attach the files above as context in your AI assistant.\n`);
      process.stdout.write(`   Then send:\n\n`);
      process.stdout.write(
        `   ${CYAN}"Follow the Aegis Shield upgrade plan to fix the vulnerabilities.\n` +
        `    Start with SUMMARY.md to see the recommended order."${RESET}\n\n`,
      );
    }

    if (report.agentErrors.length > 0) {
      process.stdout.write(`${YELLOW}Warnings (${report.agentErrors.length}):${RESET}\n`);
      report.agentErrors.slice(0, 5).forEach((e) => {
        process.stdout.write(`  ${DIM}• ${e}${RESET}\n`);
      });
      process.stdout.write('\n');
    }
  }

  @Option({
    flags: '--severity <level>',
    description: 'Minimum severity: high | critical',
    defaultValue: 'high',
  })
  parseSeverity(value: string): 'high' | 'critical' {
    if (value !== 'high' && value !== 'critical') {
      throw new Error('--severity must be "high" or "critical"');
    }
    return value;
  }

  @Option({
    flags: '--lang <locale>',
    description: 'Language for generated files (default: $AEGIS_LANG or "en"). Examples: en, pt-BR',
    defaultValue: process.env.AEGIS_LANG ?? 'en',
  })
  parseLang(value: string): string {
    return value;
  }

  @Option({
    flags: '--json',
    description: 'Output full report as JSON instead of terminal summary',
    defaultValue: false,
  })
  parseJson(value: string): boolean {
    return value !== undefined ? true : false;
  }

  @Option({
    flags: '--no-llm',
    description: 'Skip LLM analysis, only run npm audit (useful for CI)',
    defaultValue: false,
  })
  parseNoLlm(value: string): boolean {
    return value !== undefined ? true : false;
  }

  @Option({
    flags: '--no-write',
    description: 'Skip writing plan files to disk',
    defaultValue: false,
  })
  parseNoWrite(value: string): boolean {
    return value !== undefined ? true : false;
  }
}
