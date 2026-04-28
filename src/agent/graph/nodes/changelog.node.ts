import { AnalyzeChangelogTool } from '../../../github/tools/analyze-changelog.tool';
import { AegisStateType } from '../state';

export function createChangelogNode(analyzeChangelog: AnalyzeChangelogTool) {
  return async (state: AegisStateType): Promise<Partial<AegisStateType>> => {
    const vuln = state.vulnerabilities[state.currentVulnIndex];
    if (!vuln) return {};

    const vulnData = state.perVuln[vuln.packageName];
    if (!vulnData?.repo) return {};

    const { owner, repo } = vulnData.repo;
    const fromVersion = vuln.currentVersion.replace(/[^0-9.]/g, '').split(' ')[0] || '0.0.0';
    const toVersion = vuln.fixedVersion ?? 'latest';

    try {
      const analysis = await analyzeChangelog.execute({
        owner,
        repo,
        fromVersion,
        toVersion,
      });

      return {
        perVuln: {
          [vuln.packageName]: { ...vulnData, analysis },
        },
      };
    } catch (err) {
      return {
        perVuln: {
          [vuln.packageName]: {
            ...vulnData,
            error: (err as Error).message,
          },
        },
        errors: [`${vuln.packageName} changelog: ${(err as Error).message}`],
      };
    }
  };
}
