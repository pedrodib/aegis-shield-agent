import nock from 'nock';
import { HttpService } from '@nestjs/axios';
import axios from 'axios';
import { AxiosInstance } from 'axios';
import { of } from 'rxjs';
import { RepoResolver } from '../../src/github/repo.resolver';
import { LoggerService } from '../../src/common/logger/logger.service';
import { RepoNotFoundError } from '../../src/common/errors/domain.errors';
import * as fs from 'node:fs';
import * as path from 'node:path';

const fixturesDir = path.join(__dirname, '../fixtures');

describe('RepoResolver', () => {
  let resolver: RepoResolver;
  let httpService: jest.Mocked<HttpService>;

  beforeEach(() => {
    httpService = {
      get: jest.fn(),
    } as any;
    resolver = new RepoResolver(httpService, new LoggerService());
  });

  it('resolves lodash GitHub repo from npm registry', async () => {
    const fixture = JSON.parse(
      fs.readFileSync(path.join(fixturesDir, 'npm-registry-lodash.json'), 'utf8'),
    );
    httpService.get.mockReturnValueOnce(of({ data: fixture } as any));

    const result = await resolver.resolve('lodash');

    expect(result.owner).toBe('lodash');
    expect(result.repo).toBe('lodash');
    expect(result.url).toBe('https://github.com/lodash/lodash');
  });

  it('strips git+ prefix and .git suffix from repo URL', async () => {
    const fixture = {
      repository: { url: 'git+https://github.com/axios/axios.git' },
    };
    httpService.get.mockReturnValueOnce(of({ data: fixture } as any));

    const result = await resolver.resolve('axios');
    expect(result.owner).toBe('axios');
    expect(result.repo).toBe('axios');
  });

  it('throws RepoNotFoundError when package has no repository field', async () => {
    httpService.get.mockReturnValueOnce(of({ data: { name: 'no-repo' } } as any));

    await expect(resolver.resolve('no-repo')).rejects.toThrow(RepoNotFoundError);
  });

  it('throws RepoNotFoundError when HTTP request fails', async () => {
    httpService.get.mockImplementationOnce(() => {
      throw new Error('Network error');
    });

    await expect(resolver.resolve('bad-pkg')).rejects.toThrow(RepoNotFoundError);
  });
});
