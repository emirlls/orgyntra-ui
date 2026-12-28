import { useQuery } from '@tanstack/react-query';
import { http } from '@/shared/api/http';
import { useSession } from '@/shared/auth/session';
import type { Role } from '@/shared/domain/people';

export interface Me {
  id: string;
  email: string;
  name: string | null;
  surname: string | null;
  isPlatformAdmin: boolean;
  companies: { id: string; name: string; role: Role; isSuspended: boolean }[];
}

export const meKey = ['me'] as const;

export const useMe = () => {
  const signedIn = useSession((s) => s.tokens !== null);
  return useQuery({ queryKey: meKey, queryFn: async () => (await http.get<Me>('/me')).data, enabled: signedIn });
};
