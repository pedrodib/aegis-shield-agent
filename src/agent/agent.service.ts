import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { buildAegisGraph } from './graph/aegis.graph';
import { AuditService } from '../audit/audit.service';
import { RepoResolver } from '../github/repo.resolver';
import { AnalyzeChangelogTool } from '../github/tools/analyze-changelog.tool';
import { GeminiProvider } from './llm/gemini.provider';
import { AuditReport, ChangePlan } from '../common/interfaces/plan.interface';
import { LoggerService } from '../common/logger/logger.service';

@Injectable()
export class AgentService implements OnModuleInit {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private graph: any;
  private defaultLang = 'en';

  constructor(
    private readonly auditService: AuditService,
    private readonly repoResolver: RepoResolver,
    private readonly analyzeChangelog: AnalyzeChangelogTool,
    private readonly gemini: GeminiProvider,
    private readonly logger: LoggerService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit(): void {
    this.defaultLang = this.config.get<string>('aegisLang') ?? 'en';
    // Cast to any to avoid excessively deep LangGraph type instantiation
    this.graph = buildAegisGraph({
      auditService: this.auditService,
      repoResolver: this.repoResolver,
      analyzeChangelog: this.analyzeChangelog,
      llm: this.gemini.model as any,
      lang: this.defaultLang,
    }) as any;
  }

  async run(
    projectPath: string,
    severityFloor: 'high' | 'critical' = 'high',
    lang?: string,
  ): Promise<AuditReport> {
    const effectiveLang = lang ?? this.defaultLang;
    this.logger.log(`Starting Aegis Shield analysis on ${projectPath} [lang=${effectiveLang}]`, AgentService.name);

    // Rebuild graph if lang differs from the one used at init time
    let graph = this.graph;
    if (effectiveLang !== this.defaultLang) {
      graph = buildAegisGraph({
        auditService: this.auditService,
        repoResolver: this.repoResolver,
        analyzeChangelog: this.analyzeChangelog,
        llm: this.gemini.model as any,
        lang: effectiveLang,
      }) as any;
    }

    const finalState: any = await graph.invoke(
      {
        projectPath,
        severityFloor,
        vulnerabilities: [],
        currentVulnIndex: 0,
        perVuln: {},
        errors: [],
      },
      { recursionLimit: 200 },
    );

    const perVuln: Record<string, any> = finalState.perVuln ?? {};

    const plans: ChangePlan[] = Object.values(perVuln)
      .filter((d: any) => d?.plan != null)
      .map((d: any) => d.plan as ChangePlan);

    const agentErrors: string[] = finalState.errors ?? [];
    if (agentErrors.length > 0) {
      this.logger.warn(`Agent errors: ${agentErrors.join('; ')}`, AgentService.name);
    }

    return {
      projectPath,
      scannedAt: new Date().toISOString(),
      clean: (finalState.vulnerabilities ?? []).length === 0,
      plans,
      errors: Object.fromEntries(
        Object.entries(perVuln)
          .filter(([, d]: [string, any]) => d?.error)
          .map(([pkg, d]: [string, any]) => [pkg, d.error as string]),
      ),
      agentErrors,
    };
  }
}
