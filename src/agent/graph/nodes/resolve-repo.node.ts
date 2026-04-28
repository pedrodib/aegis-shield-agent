import { RepoResolver } from '../../../github/repo.resolver';
import { AegisStateType } from '../state';

export function createResolveRepoNode(resolver: RepoResolver) {
  return async (state: AegisStateType): Promise<Partial<AegisStateType>> => {
    const vuln = state.vulnerabilities[state.currentVulnIndex];
    if (!vuln) return {};

    try {
      const repo = await resolver.resolve(vuln.packageName);
      return {
        perVuln: {
          [vuln.packageName]: { ...state.perVuln[vuln.packageName], repo },
        },
      };
    } catch (err) {
      return {
        perVuln: {
          [vuln.packageName]: {
            ...state.perVuln[vuln.packageName],
            error: (err as Error).message,
          },
        },
        errors: [`${vuln.packageName}: ${(err as Error).message}`],
      };
    }
  };
}
