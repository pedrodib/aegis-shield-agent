import { AuditReport } from '../../common/interfaces/plan.interface';

export class JsonRenderer {
  render(report: AuditReport): string {
    return JSON.stringify(report, null, 2);
  }
}
