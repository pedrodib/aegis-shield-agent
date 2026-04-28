import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { AgentTool } from '../../common/interfaces/tool.interface';
import { AuditResult } from '../../common/interfaces/vulnerability.interface';
import { AuditService } from '../audit.service';

const inputSchema = z.object({
  projectPath: z.string().describe('Absolute or relative path to the Node.js project to audit'),
  severityFloor: z.enum(['high', 'critical']).optional().describe('Minimum severity to report'),
});

type Input = z.infer<typeof inputSchema>;

@Injectable()
export class RunNpmAuditTool implements AgentTool<Input, AuditResult> {
  readonly name = 'run_npm_audit';
  readonly description = 'Runs npm audit on a given project path and returns High/Critical vulnerabilities';
  readonly inputSchema = inputSchema;

  constructor(private readonly auditService: AuditService) {}

  execute(input: Input): Promise<AuditResult> {
    return this.auditService.run(input.projectPath, input.severityFloor ?? 'high');
  }
}
