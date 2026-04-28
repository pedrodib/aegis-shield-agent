import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { GeminiProvider } from './llm/gemini.provider';
import { PlanChangesTool } from './tools/plan-changes.tool';
import { AuditModule } from '../audit/audit.module';
import { GithubModule } from '../github/github.module';
import { LoggerService } from '../common/logger/logger.service';

@Module({
  imports: [AuditModule, GithubModule],
  providers: [AgentService, GeminiProvider, PlanChangesTool, LoggerService],
  exports: [AgentService],
})
export class AgentModule {}
