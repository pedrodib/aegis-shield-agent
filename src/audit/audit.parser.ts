import { Injectable } from '@nestjs/common';
import { AuditParseError } from '../common/errors/domain.errors';
import { Severity, Vulnerability, AuditSummary, AuditResult } from '../common/interfaces/vulnerability.interface';

const TARGET_SEVERITIES: Severity[] = ['high', 'critical'];

@Injectable()
export class AuditParser {
  parse(rawJson: string, projectPath: string, severityFloor: 'high' | 'critical' = 'high'): AuditResult {
    let data: any;

    try {
      data = JSON.parse(rawJson);
    } catch {
      throw new AuditParseError('npm audit output is not valid JSON');
    }

    const floor = severityFloor === 'critical' ? ['critical'] : TARGET_SEVERITIES;

    const vulnerabilities: Vulnerability[] = [];
    const advisories: Record<string, any> = data.vulnerabilities ?? data.advisories ?? {};

    for (const [pkgName, vuln] of Object.entries<any>(advisories)) {
      const severity: Severity = vuln.severity ?? 'low';

      if (!floor.includes(severity)) continue;

      const via = Array.isArray(vuln.via) ? vuln.via : [];
      const advisory = via.find((v: any) => typeof v === 'object') ?? {};

      vulnerabilities.push({
        id: advisory.source?.toString() ?? pkgName,
        packageName: pkgName,
        severity,
        title: advisory.title ?? vuln.name ?? pkgName,
        url: advisory.url ?? `https://www.npmjs.com/advisories/${advisory.source}`,
        currentVersion: vuln.range ?? '*',
        fixedVersion: vuln.fixAvailable === true
          ? 'latest'
          : typeof vuln.fixAvailable === 'object'
            ? vuln.fixAvailable?.version ?? null
            : null,
        range: vuln.range ?? '*',
        cwe: advisory.cwe ?? [],
        cvss: advisory.cvss?.score ?? null,
      });
    }

    const metadata = data.metadata?.vulnerabilities ?? {};
    const summary: AuditSummary = {
      total: vulnerabilities.length,
      high: metadata.high ?? vulnerabilities.filter((v) => v.severity === 'high').length,
      critical: metadata.critical ?? vulnerabilities.filter((v) => v.severity === 'critical').length,
      moderate: metadata.moderate ?? 0,
      low: metadata.low ?? 0,
      projectPath,
    };

    return { vulnerabilities, summary };
  }
}
