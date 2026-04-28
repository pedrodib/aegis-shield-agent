export class AuditFailedError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'AuditFailedError';
  }
}

export class AuditParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuditParseError';
  }
}

export class RepoNotFoundError extends Error {
  constructor(packageName: string) {
    super(`Could not resolve GitHub repository for package "${packageName}"`);
    this.name = 'RepoNotFoundError';
  }
}

export class ChangelogNotFoundError extends Error {
  constructor(owner: string, repo: string) {
    super(`No CHANGELOG found for ${owner}/${repo}`);
    this.name = 'ChangelogNotFoundError';
  }
}

export class GithubMcpError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'GithubMcpError';
  }
}
