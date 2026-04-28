import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { GithubMcpClient } from './github-mcp.client';
import { RepoResolver } from './repo.resolver';
import { ChangelogParser } from './changelog.parser';
import { FetchGithubRepoTool } from './tools/fetch-github-repo.tool';
import { AnalyzeChangelogTool } from './tools/analyze-changelog.tool';
import { LoggerService } from '../common/logger/logger.service';

@Module({
  imports: [HttpModule],
  providers: [
    GithubMcpClient,
    RepoResolver,
    ChangelogParser,
    FetchGithubRepoTool,
    AnalyzeChangelogTool,
    LoggerService,
  ],
  exports: [GithubMcpClient, RepoResolver, FetchGithubRepoTool, AnalyzeChangelogTool],
})
export class GithubModule {}
