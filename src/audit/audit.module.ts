import { Module } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditParser } from './audit.parser';
import { RunNpmAuditTool } from './tools/run-npm-audit.tool';
import { LoggerService } from '../common/logger/logger.service';

@Module({
  providers: [AuditService, AuditParser, RunNpmAuditTool, LoggerService],
  exports: [AuditService, RunNpmAuditTool],
})
export class AuditModule {}
