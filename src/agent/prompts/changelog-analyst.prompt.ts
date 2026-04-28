export function buildChangelogAnalystPrompt(
  packageName: string,
  fromVersion: string,
  toVersion: string,
  changelog: string,
  lang = 'en',
): string {
  return `You are a senior software engineer analyzing a package upgrade.
Write ALL text fields (description, affectedApi, migration) in the language: "${lang}".

Package: ${packageName}
Upgrading FROM: ${fromVersion}
Upgrading TO: ${toVersion}

Below is the relevant CHANGELOG content:
---
${changelog}
---

Analyze the changelog and respond with a JSON object (no markdown, raw JSON only):
{
  "breakingChanges": [
    {
      "description": "what changed",
      "affectedApi": "the function/class/config that changed",
      "migration": "how to migrate"
    }
  ],
  "riskLevel": "low" | "medium" | "high",
  "affectedSymbols": ["list", "of", "symbols", "that", "changed"]
}

Rules:
- riskLevel is "high" if there are breaking changes that require code changes
- riskLevel is "medium" if there are deprecations or behavior changes
- riskLevel is "low" if only bug fixes and no API changes
- If the changelog is empty or unclear, return riskLevel "medium" and empty arrays`;
}
