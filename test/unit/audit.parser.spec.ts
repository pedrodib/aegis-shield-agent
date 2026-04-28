import * as fs from 'node:fs';
import * as path from 'node:path';
import { AuditParser } from '../../src/audit/audit.parser';
import { AuditParseError } from '../../src/common/errors/domain.errors';

const fixturesDir = path.join(__dirname, '../fixtures');

describe('AuditParser', () => {
  let parser: AuditParser;

  beforeEach(() => {
    parser = new AuditParser();
  });

  it('parses vulnerable audit output and returns high+critical vulns', () => {
    const raw = fs.readFileSync(path.join(fixturesDir, 'npm-audit-vulnerable.json'), 'utf8');
    const result = parser.parse(raw, '/project');

    expect(result.vulnerabilities).toHaveLength(2);
    expect(result.vulnerabilities.map((v) => v.packageName)).toContain('lodash');
    expect(result.vulnerabilities.map((v) => v.packageName)).toContain('axios');

    const lodash = result.vulnerabilities.find((v) => v.packageName === 'lodash')!;
    expect(lodash.severity).toBe('critical');
    expect(lodash.fixedVersion).toBe('4.17.21');
  });

  it('filters only critical when severityFloor is critical', () => {
    const raw = fs.readFileSync(path.join(fixturesDir, 'npm-audit-vulnerable.json'), 'utf8');
    const result = parser.parse(raw, '/project', 'critical');

    expect(result.vulnerabilities).toHaveLength(1);
    expect(result.vulnerabilities[0].packageName).toBe('lodash');
  });

  it('returns empty vulnerabilities for clean audit', () => {
    const raw = fs.readFileSync(path.join(fixturesDir, 'npm-audit-clean.json'), 'utf8');
    const result = parser.parse(raw, '/project');

    expect(result.vulnerabilities).toHaveLength(0);
    expect(result.summary.total).toBe(0);
  });

  it('throws AuditParseError for invalid JSON', () => {
    expect(() => parser.parse('not-json', '/project')).toThrow(AuditParseError);
  });
});
