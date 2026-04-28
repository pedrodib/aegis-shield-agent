import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { AgentTool } from '../../common/interfaces/tool.interface';
import { ChangelogAnalysis } from '../../common/interfaces/changelog.interface';
import { GithubMcpClient } from '../github-mcp.client';
import { ChangelogParser } from '../changelog.parser';
import { ChangelogNotFoundError } from '../../common/errors/domain.errors';
import { LoggerService } from '../../common/logger/logger.service';

const inputSchema = z.object({
  owner: z.string(),
  repo: z.string(),
  fromVersion: z.string().describe('Current (vulnerable) version'),
  toVersion: z.string().describe('Target (safe) version'),
});

type Input = z.infer<typeof inputSchema>;

const CHANGELOG_PATHS = ['CHANGELOG.md', 'CHANGELOG', 'HISTORY.md', 'CHANGES.md'];

@Injectable()
export class AnalyzeChangelogTool implements AgentTool<Input, ChangelogAnalysis> {
  readonly name = 'analyze_changelog';
  readonly description =
    'Fetches the CHANGELOG from a GitHub repo via GitHub MCP and extracts the sections between fromVersion and toVersion';
  readonly inputSchema = inputSchema;

  constructor(
    private readonly mcpClient: GithubMcpClient,
    private readonly parser: ChangelogParser,
    private readonly logger: LoggerService,
  ) {}

  async execute(input: Input): Promise<ChangelogAnalysis> {
    const { owner, repo, fromVersion, toVersion } = input;

    const rawChangelog = await this.fetchChangelog(owner, repo);

    const relevant = this.parser.extractRange(rawChangelog, fromVersion, toVersion);

    return {
      fromVersion,
      toVersion,
      breakingChanges: [],
      rawChangelog: relevant || rawChangelog.slice(0, 4000),
      riskLevel: 'medium',
      affectedSymbols: [],
    };
  }

  private async fetchChangelog(owner: string, repo: string): Promise<string> {
    for (const path of CHANGELOG_PATHS) {
      try {
        const content = await this.mcpClient.getFileContents(owner, repo, path);
        this.logger.log(`Found changelog at ${path} for ${owner}/${repo}`, AnalyzeChangelogTool.name);
        return content;
      } catch {
        // try next path
      }
    }

    // Fallback: collect release notes
    try {
      const releases = await this.mcpClient.listReleases(owner, repo);
      if (releases.length > 0) {
        return releases
          .map((r: any) => `## ${r.tag_name}\n\n${r.body ?? ''}`)
          .join('\n\n---\n\n');
      }
    } catch {
      // ignore
    }

    throw new ChangelogNotFoundError(owner, repo);
  }
}
