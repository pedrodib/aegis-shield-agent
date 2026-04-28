import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { AgentTool } from '../../common/interfaces/tool.interface';
import { RepoInfo } from '../../common/interfaces/changelog.interface';
import { RepoResolver } from '../repo.resolver';

const inputSchema = z.object({
  packageName: z.string().describe('npm package name, e.g. "lodash" or "@nestjs/common"'),
});

type Input = z.infer<typeof inputSchema>;

@Injectable()
export class FetchGithubRepoTool implements AgentTool<Input, RepoInfo> {
  readonly name = 'fetch_github_repo';
  readonly description = 'Resolves the GitHub repository for an npm package by querying the npm registry';
  readonly inputSchema = inputSchema;

  constructor(private readonly resolver: RepoResolver) {}

  execute(input: Input): Promise<RepoInfo> {
    return this.resolver.resolve(input.packageName);
  }
}
