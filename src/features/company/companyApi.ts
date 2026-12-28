import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { meKey } from '@/features/auth/meApi';
import { http } from '@/shared/api/http';
import { useSession } from '@/shared/auth/session';
import type { Role } from '@/shared/domain/people';
import type { Permission } from '@/shared/domain/permissions';

export interface Company {
  id: string;
  name: string;
  role: Role;
  permissions: string[];
}

/** Keys of everything inside a company start with it, so switching never shows the other one's data. */
export const useCompanyKey = () => ['company', useSession((s) => s.companyId)] as const;

export const useCompany = (enabled = true) =>
  useQuery({ queryKey: [...useCompanyKey(), 'details'], queryFn: async () => (await http.get<Company>('/company')).data, enabled });

export const useCan = (permission: Permission) => useCompany().data?.permissions.includes(permission) ?? false;

export const useRenameCompany = () => {
  const client = useQueryClient();
  const key = useCompanyKey();
  return useMutation({
    mutationFn: async (name: string) => (await http.put<Company>('/company', { name })).data,
    onSuccess: (company) => {
      client.setQueryData([...key, 'details'], company);
      return client.invalidateQueries({ queryKey: meKey });
    },
  });
};
