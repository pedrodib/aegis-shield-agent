export default () => ({
  geminiApiKey: process.env.GEMINI_API_KEY ?? '',
  githubToken: process.env.GITHUB_TOKEN ?? '',
  logLevel: process.env.LOG_LEVEL ?? 'info',
  geminiModel: process.env.GEMINI_MODEL ?? 'gemini-1.5-pro',
  githubMcpUrl: process.env.GITHUB_MCP_URL ?? 'https://api.githubcopilot.com/mcp',
  aegisLang: process.env.AEGIS_LANG ?? 'en',
});
