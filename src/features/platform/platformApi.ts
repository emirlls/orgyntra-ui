import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http';

export interface PlatformUsage {
  companyCount: number;
  suspendedCompanyCount: number;
  memberCount: number;
  surveyCount: number;
  responseCount: number;
}

export interface PlatformCompany {
  id: string;
  name: string;
  creationTime: string;
  suspendedAt: string | null;
  memberCount: number;
  surveyCount: number;
  responseCount: number;
}

const PageSize = 50;
const key = ['platform'] as const;
const path = '/platform/companies';

export const useUsage = () => useQuery({ queryKey: [...key, 'usage'], queryFn: async () => (await http.get<PlatformUsage>(`${path}/usage`)).data });

export const useCompanies = (filter: string) =>
  useInfiniteQuery({
    queryKey: [...key, 'companies', filter],
    queryFn: async ({ pageParam }) =>
      (await http.get<{ totalCount: number; items: PlatformCompany[] }>(path, { params: { filter: filter || undefined, skipCount: pageParam, maxResultCount: PageSize } })).data,
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.items.length, 0);
      return last.items.length > 0 && loaded < last.totalCount ? loaded : undefined;
    },
    placeholderData: keepPreviousData,
  });

const useChange = <TInput>(change: (input: TInput) => Promise<unknown>) => {
  const client = useQueryClient();
  return useMutation({ mutationFn: change, onSettled: () => client.invalidateQueries({ queryKey: key }) });
};

export const useOpenCompany = () => useChange((input: { name: string; email: string }) => http.post(path, input));
export const useInviteAdmin = (id: string) => useChange((email: string) => http.post(`${path}/${id}/admin-invitation`, { email }));
export const useSuspend = (id: string) => useChange(() => http.post(`${path}/${id}/suspend`));
export const useReopen = (id: string) => useChange(() => http.post(`${path}/${id}/reopen`));
