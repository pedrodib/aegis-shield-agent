import { AuditService } from '../../../audit/audit.service';
import { AegisStateType } from '../state';

export function createAuditNode(auditService: AuditService) {
  return async (state: AegisStateType): Promise<Partial<AegisStateType>> => {
    const result = await auditService.run(state.projectPath, state.severityFloor);
    return { vulnerabilities: result.vulnerabilities };
  };
}
