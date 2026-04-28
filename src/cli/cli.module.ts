import { Module } from '@nestjs/common';
import { AuditCommand } from './audit.command';
import { VersionCommand } from './version.command';
import { AgentModule } from '../agent/agent.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [AgentModule, AuditModule],
  providers: [AuditCommand, VersionCommand],
})
export class CliModule {}
