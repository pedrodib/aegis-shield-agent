import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { GithubMcpError } from '../common/errors/domain.errors';
import { LoggerService } from '../common/logger/logger.service';

@Injectable()
export class GithubMcpClient implements OnModuleInit, OnModuleDestroy {
  private client: Client;
  private connected = false;

  constructor(
    private readonly config: ConfigService,
    private readonly logger: LoggerService,
  ) {}

  async onModuleInit(): Promise<void> {
    const url = this.config.get<string>('githubMcpUrl')!;
    const token = this.config.get<string>('githubToken')!;

    this.client = new Client({ name: 'aegis-shield', version: '0.1.0' });

    const transport = new StreamableHTTPClientTransport(new URL(url), {
      requestInit: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    try {
      await this.client.connect(transport);
      this.connected = true;
      this.logger.log('Connected to GitHub MCP server', GithubMcpClient.name);
    } catch (err) {
      this.logger.warn(`GitHub MCP connection failed: ${(err as Error).message}`, GithubMcpClient.name);
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.connected) {
      await this.client.close();
    }
  }

  async getFileContents(owner: string, repo: string, path: string, ref?: string): Promise<string> {
    this.ensureConnected();

    const args: Record<string, string> = { owner, repo, path };
    if (ref) args.ref = ref;

    try {
      const result = await this.client.callTool({ name: 'get_file_contents', arguments: args });

      const content = (result.content as any[]).find((c) => c.type === 'text')?.text;
      if (!content) throw new GithubMcpError(`Empty content returned for ${owner}/${repo}/${path}`);

      return content as string;
    } catch (err) {
      if (err instanceof GithubMcpError) throw err;
      throw new GithubMcpError(`Failed to get file ${path} from ${owner}/${repo}`, err);
    }
  }

  async listReleases(owner: string, repo: string): Promise<any[]> {
    this.ensureConnected();

    try {
      const result = await this.client.callTool({ name: 'list_releases', arguments: { owner, repo } });
      const text = (result.content as any[]).find((c) => c.type === 'text')?.text ?? '[]';
      return JSON.parse(text);
    } catch (err) {
      throw new GithubMcpError(`Failed to list releases for ${owner}/${repo}`, err);
    }
  }

  async getReleaseByTag(owner: string, repo: string, tag: string): Promise<any> {
    this.ensureConnected();

    try {
      const result = await this.client.callTool({
        name: 'get_release_by_tag',
        arguments: { owner, repo, tag },
      });
      const text = (result.content as any[]).find((c) => c.type === 'text')?.text ?? 'null';
      return JSON.parse(text);
    } catch (err) {
      throw new GithubMcpError(`Failed to get release ${tag} for ${owner}/${repo}`, err);
    }
  }

  private ensureConnected(): void {
    if (!this.connected) {
      throw new GithubMcpError('GitHub MCP client is not connected. Check GITHUB_TOKEN and network access.');
    }
  }
}
