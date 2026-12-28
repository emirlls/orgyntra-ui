import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCompanyKey } from '@/features/company/companyApi';
import { http } from '@/shared/api/http';
import type { Role } from '@/shared/domain/people';

export type UnitKind = 'departments' | 'teams';

export interface Unit {
  id: string;
  name: string;
  memberCount: number;
}

export interface Member {
  id: string;
  name: string | null;
  surname: string | null;
  email: string;
  role: Role;
  departmentId: string | null;
  teamIds: string[];
}

export interface MemberFilter {
  filter?: string;
  departmentId?: string;
  teamId?: string;
}

export interface PendingInvitation {
  id: string;
  email: string;
  role: Role;
  departmentId: string | null;
  teamId: string | null;
  expiresAt: string;
  isExpired: boolean;
}

export interface InvitationInput {
  email: string;
  role: Role;
  departmentId: string | null;
  teamId: string | null;
}

export interface InvitationLink {
  id: string;
  token: string;
  expiresAt: string;
}

const PageSize = 50;

const usePeopleKey = () => [...useCompanyKey(), 'people'] as const;

export const useUnits = (kind: UnitKind) =>
  useQuery({ queryKey: [...usePeopleKey(), kind], queryFn: async () => (await http.get<{ items: Unit[] }>(`/${kind}`)).data.items });

export const useMembers = (filter: MemberFilter) =>
  useInfiniteQuery({
    queryKey: [...usePeopleKey(), 'members', filter],
    queryFn: async ({ pageParam }) =>
      (await http.get<{ totalCount: number; items: Member[] }>('/members', { params: { ...filter, skipCount: pageParam, maxResultCount: PageSize } })).data,
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const shown = pages.reduce((sum, page) => sum + page.items.length, 0);
      return last.items.length > 0 && shown < last.totalCount ? shown : undefined;
    },
    placeholderData: keepPreviousData,
  });

export const useInvitations = (enabled: boolean) =>
  useQuery({ queryKey: [...usePeopleKey(), 'invitations'], queryFn: async () => (await http.get<{ items: PendingInvitation[] }>('/invitations')).data.items, enabled });

/** Members, teams, departments and invitations show each other's names and counts, so a change refreshes all of them. */
const usePeopleMutation = <TInput, TResult = unknown>(change: (input: TInput) => Promise<TResult>) => {
  const client = useQueryClient();
  const key = usePeopleKey();
  return useMutation({ mutationFn: change, onSettled: () => client.invalidateQueries({ queryKey: key }) });
};

export const useSaveUnit = (kind: UnitKind) =>
  usePeopleMutation(async ({ id, name }: { id?: string; name: string }) =>
    id ? (await http.put(`/${kind}/${id}`, { name }), id) : (await http.post<Unit>(`/${kind}`, { name })).data.id,
  );

export const useDeleteUnit = (kind: UnitKind) => usePeopleMutation((id: string) => http.delete(`/${kind}/${id}`));

export const useAddTeamMembers = (teamId: string) => usePeopleMutation((memberIds: string[]) => http.post(`/teams/${teamId}/members`, { memberIds }));

export const useRemoveTeamMember = (teamId: string) => usePeopleMutation((memberId: string) => http.delete(`/teams/${teamId}/members/${memberId}`));

export const useUpdateMember = () =>
  usePeopleMutation(({ id, ...input }: { id: string; role: Role; departmentId: string | null }) => http.put(`/members/${id}`, input));

export const useRemoveMember = () => usePeopleMutation((id: string) => http.delete(`/members/${id}`));

export const useInvite = () => usePeopleMutation(async (input: InvitationInput) => (await http.post<InvitationLink>('/invitations', input)).data);

export const useRenewInvitation = () => usePeopleMutation(async (id: string) => (await http.post<InvitationLink>(`/invitations/${id}/renew`)).data);

export const useCancelInvitation = () => usePeopleMutation((id: string) => http.delete(`/invitations/${id}`));

export const invitationUrl = (token: string) => `${window.location.origin}/invite#${token}`;
