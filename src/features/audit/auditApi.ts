import { useInfiniteQuery } from '@tanstack/react-query';
import { useCompanyKey } from '@/features/company/companyApi';
import { http } from '@/shared/api/http';
import type { Role } from '@/shared/domain/people';

export type AuditAction =
  | 'CompanyOpened' | 'CompanyRenamed' | 'CompanySuspended' | 'CompanyReopened'
  | 'MemberInvited' | 'InvitationResent' | 'InvitationCancelled' | 'MemberJoined' | 'MemberRoleChanged' | 'MemberMoved' | 'MemberRemoved'
  | 'DepartmentCreated' | 'DepartmentRenamed' | 'DepartmentDeleted'
  | 'TeamCreated' | 'TeamRenamed' | 'TeamDeleted' | 'TeamMembersAdded' | 'TeamMemberRemoved'
  | 'SurveyCreated' | 'SurveyDeleted' | 'SurveyInviteesAdded' | 'SurveyInviteeRemoved' | 'SurveyLinkRenewed' | 'SurveyLinkRemoved'
  | 'SurveyPublished' | 'SurveyEndMoved' | 'SurveyClosed'
  | 'ThemePublished' | 'ThemeRejected' | 'AnalysisRestarted';

export interface AuditEntry {
  id: string;
  occurredAt: string;
  action: AuditAction;
  actor: 'Person' | 'Platform' | 'Automatic';
  actorName: string | null;
  subject: string | null;
  person: string | null;
  role: Role | null;
}

const PageSize = 50;

/** Read anew at every visit: whoever opens the log wants to see what has just happened. */
const useLog = (key: readonly unknown[], path: string) =>
  useInfiniteQuery({
    queryKey: [...key, 'audit-log'],
    queryFn: async ({ pageParam }) =>
      (await http.get<{ totalCount: number; items: AuditEntry[] }>(path, { params: { skipCount: pageParam, maxResultCount: PageSize } })).data,
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.items.length, 0);
      return last.items.length > 0 && loaded < last.totalCount ? loaded : undefined;
    },
    staleTime: 0,
  });

export const useAuditLog = () => useLog(useCompanyKey(), '/audit-log');
export const usePlatformAuditLog = () => useLog(['platform'], '/platform/audit-log');
