import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { RepoNotFoundError } from '../common/errors/domain.errors';
import { RepoInfo } from '../common/interfaces/changelog.interface';
import { LoggerService } from '../common/logger/logger.service';

@Injectable()
export class RepoResolver {
  constructor(
    private readonly http: HttpService,
    private readonly logger: LoggerService,
  ) {}

  async resolve(packageName: string): Promise<RepoInfo> {
    this.logger.log(`Resolving GitHub repo for ${packageName}`, RepoResolver.name);

    let data: any;

    try {
      const response = await firstValueFrom(
        this.http.get(`https://registry.npmjs.org/${encodeURIComponent(packageName)}`),
      );
      data = response.data;
    } catch {
      throw new RepoNotFoundError(packageName);
    }

    const repoUrl: string | undefined =
      data?.repository?.url ?? data?.repository;

    if (!repoUrl) throw new RepoNotFoundError(packageName);

    const normalized = repoUrl
      .replace(/^git\+/, '')
      .replace(/\.git$/, '')
      .replace(/^git:\/\//, 'https://');

    const match = normalized.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) throw new RepoNotFoundError(packageName);

    const [, owner, repo] = match;

    return {
      owner,
      repo,
      defaultBranch: data?.repository?.branch ?? 'main',
      url: `https://github.com/${owner}/${repo}`,
    };
  }
}
