import { ZodSchema } from 'zod';

export interface AgentTool<I, O> {
  readonly name: string;
  readonly description: string;
  readonly inputSchema: ZodSchema<I>;
  execute(input: I): Promise<O>;
}

export const AGENT_TOOL = Symbol('AGENT_TOOL');
