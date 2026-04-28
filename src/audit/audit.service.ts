import { Injectable } from '@nestjs/common';
import { execFile } from 'node:child_process';
import { AuditFailedError } from '../common/errors/domain.errors';
import { AuditResult } from '../common/interfaces/vulnerability.interface';
import { AuditParser } from './audit.parser';
import { LoggerService } from '../common/logger/logger.service';

function runNpmAudit(cwd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile('npm', ['audit', '--json'], { cwd, maxBuffer: 10 * 1024 * 1024 }, (err, stdout) => {
      if (err && !stdout) {
        reject(err);
      } else {
        // npm audit exits with code 1 when vulnerabilities are found — stdout still has the JSON
        resolve(stdout);
      }
    });
  });
}

@Injectable()
export class AuditService {
  constructor(
    private readonly parser: AuditParser,
    private readonly logger: LoggerService,
  ) {}

  async run(projectPath: string, severityFloor: 'high' | 'critical' = 'high'): Promise<AuditResult> {
    this.logger.log(`Running npm audit in ${projectPath}`, AuditService.name);

    let stdout: string;

    try {
      stdout = await runNpmAudit(projectPath);
    } catch (err: any) {
      throw new AuditFailedError(`npm audit failed in "${projectPath}": ${err.message}`, err);
    }

    return this.parser.parse(stdout, projectPath, severityFloor);
  }
}
