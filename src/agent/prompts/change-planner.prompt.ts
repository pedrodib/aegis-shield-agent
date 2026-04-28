import { ChangelogAnalysis } from '../../common/interfaces/changelog.interface';
import { Vulnerability } from '../../common/interfaces/vulnerability.interface';

export function buildChangePlannerPrompt(
  vulnerability: Vulnerability,
  analysis: ChangelogAnalysis,
  projectPath: string,
  lang = 'en',
): string {
  const breaking = analysis.breakingChanges
    .map((b, i) => `${i + 1}. ${b.description}\n   API: ${b.affectedApi}\n   Migration: ${b.migration}`)
    .join('\n');

  return `You are a senior Node.js engineer creating an upgrade plan.
Write ALL text fields (description, rollbackHint, steps descriptions) in the language: "${lang}".

VULNERABILITY:
- Package: ${vulnerability.packageName}
- Current version range: ${vulnerability.currentVersion}
- Safe version: ${vulnerability.fixedVersion ?? toVersion(analysis)}
- CVE: ${vulnerability.title}
- CVSS Score: ${vulnerability.cvss ?? 'N/A'}

BREAKING CHANGES IN THIS UPGRADE:
${breaking || 'No breaking changes identified.'}

AFFECTED SYMBOLS: ${analysis.affectedSymbols.join(', ') || 'None identified'}
RISK LEVEL: ${analysis.riskLevel}
PROJECT PATH: ${projectPath}

Create a detailed, actionable upgrade plan. Respond with a JSON object (no markdown, raw JSON only):
{
  "steps": [
    {
      "order": 1,
      "description": "what to do",
      "codeExample": "optional code snippet",
      "file": "optional file path"
    }
  ],
  "filesAffected": ["list of files likely to need changes"],
  "estimatedRisk": 1-10,
  "rollbackHint": "how to rollback if the upgrade fails"
}

Always include as the first step: running npm install to update the package.
Always include as the last step: running the test suite.`;
}

function toVersion(analysis: ChangelogAnalysis): string {
  return analysis.toVersion;
}
