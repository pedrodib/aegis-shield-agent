import * as childProcess from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { FakeListChatModel } from '@langchain/core/utils/testing';
import { AuditService } from '../../src/audit/audit.service';
import { AuditParser } from '../../src/audit/audit.parser';
import { LoggerService } from '../../src/common/logger/logger.service';
import { RepoResolver } from '../../src/github/repo.resolver';
import { AnalyzeChangelogTool } from '../../src/github/tools/analyze-changelog.tool';
import { GithubMcpClient } from '../../src/github/github-mcp.client';
import { ChangelogParser } from '../../src/github/changelog.parser';
import { buildAegisGraph } from '../../src/agent/graph/aegis.graph';

jest.mock('node:child_process');

const fixturesDir = path.join(__dirname, '../fixtures');

describe('AegisGraph (integration with mocks)', () => {
  let graph: ReturnType<typeof buildAegisGraph>;

  beforeEach(() => {
    jest.clearAllMocks();

    const mockExecFile = childProcess.execFile as jest.MockedFunction<typeof childProcess.execFile>;
    const stdout = fs.readFileSync(path.join(fixturesDir, 'npm-audit-vulnerable.json'), 'utf8');
    mockExecFile.mockImplementation((_cmd, _args, _opts, callback: any) => {
      const error = Object.assign(new Error('exit 1'), { code: 1, stdout });
      callback(error, stdout, '');
      return {} as any;
    });

    const logger = new LoggerService();
    const auditService = new AuditService(new AuditParser(), logger);

    const httpService = { get: jest.fn().mockReturnValue({ toPromise: () => Promise.resolve() }) } as any;
    const repoResolver = new RepoResolver(httpService, logger);
    jest.spyOn(repoResolver, 'resolve').mockResolvedValue({
      owner: 'lodash',
      repo: 'lodash',
      defaultBranch: 'main',
      url: 'https://github.com/lodash/lodash',
    });

    const changelogFixture = fs.readFileSync(
      path.join(fixturesDir, 'github-mcp-changelog-response.json'),
      'utf8',
    );
    const changelogContent = JSON.parse(changelogFixture).content[0].text;

    const mcpClient = { getFileContents: jest.fn().mockResolvedValue(changelogContent) } as any as GithubMcpClient;
    const changelogParser = new ChangelogParser();
    const analyzeChangelog = new AnalyzeChangelogTool(mcpClient, changelogParser, logger);

    const reasoningResponse = JSON.stringify({
      breakingChanges: [
        {
          description: 'Removed deprecated _.defaults API',
          affectedApi: '_.defaults',
          migration: 'Use Object.assign or spread instead',
        },
      ],
      riskLevel: 'medium',
      affectedSymbols: ['_.defaults'],
    });

    const planResponse = JSON.stringify({
      steps: [
        { order: 1, description: 'Run npm install lodash@4.17.21', codeExample: 'npm install lodash@4.17.21' },
        { order: 2, description: 'Search for _.defaults usage', file: 'src/**/*.ts' },
        { order: 3, description: 'Run test suite', codeExample: 'npm test' },
      ],
      filesAffected: ['src/utils/helpers.ts'],
      estimatedRisk: 4,
      rollbackHint: 'git checkout package.json package-lock.json && npm install',
    });

    const llm = new FakeListChatModel({
      responses: [reasoningResponse, planResponse, reasoningResponse, planResponse],
    });

    graph = buildAegisGraph({ auditService, repoResolver, analyzeChangelog, llm, lang: 'en' });
  });

  it('runs full graph and produces plans for each vulnerability', async () => {
    const finalState = await graph.invoke({
      projectPath: '/fake/project',
      severityFloor: 'high',
      vulnerabilities: [],
      currentVulnIndex: 0,
      perVuln: {},
      errors: [],
    });

    expect(finalState.vulnerabilities.length).toBeGreaterThan(0);
    expect(Object.keys(finalState.perVuln).length).toBeGreaterThan(0);

    const lodashData = finalState.perVuln['lodash'];
    expect(lodashData?.plan).toBeDefined();
    expect(lodashData?.plan?.steps.length).toBeGreaterThan(0);
  });
});
