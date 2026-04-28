import * as fs from 'node:fs';
import * as path from 'node:path';
import * as childProcess from 'node:child_process';
import { AuditService } from '../../src/audit/audit.service';
import { AuditParser } from '../../src/audit/audit.parser';
import { LoggerService } from '../../src/common/logger/logger.service';
import { AuditFailedError } from '../../src/common/errors/domain.errors';

jest.mock('node:child_process');

const fixturesDir = path.join(__dirname, '../fixtures');

describe('AuditService', () => {
  let service: AuditService;
  const mockExecFile = childProcess.execFile as jest.MockedFunction<typeof childProcess.execFile>;

  beforeEach(() => {
    jest.clearAllMocks();
    const logger = new LoggerService();
    service = new AuditService(new AuditParser(), logger);
  });

  it('returns vulnerabilities when npm audit exits with code 1 (vulns found)', async () => {
    const stdout = fs.readFileSync(path.join(fixturesDir, 'npm-audit-vulnerable.json'), 'utf8');

    // exit code 1 = vulnerabilities found; stdout still has the JSON
    mockExecFile.mockImplementation((_cmd, _args, _opts, callback: any) => {
      const error = Object.assign(new Error('exit 1'), { code: 1 });
      callback(error, stdout, '');
      return {} as any;
    });

    const result = await service.run('/fake/project');
    expect(result.vulnerabilities.length).toBeGreaterThan(0);
  });

  it('returns empty when npm audit exits with code 0 (clean)', async () => {
    const stdout = fs.readFileSync(path.join(fixturesDir, 'npm-audit-clean.json'), 'utf8');

    // clean project: exit 0
    mockExecFile.mockImplementation((_cmd, _args, _opts, callback: any) => {
      callback(null, stdout, '');
      return {} as any;
    });

    const result = await service.run('/fake/project');
    expect(result.vulnerabilities).toHaveLength(0);
  });

  it('throws AuditFailedError when npm is not available', async () => {
    // no stdout at all: npm itself failed to run
    mockExecFile.mockImplementation((_cmd, _args, _opts, callback: any) => {
      callback(new Error('npm not found'), '', '');
      return {} as any;
    });

    await expect(service.run('/fake/project')).rejects.toThrow(AuditFailedError);
  });
});
