import '@testing-library/jest-dom/vitest';
import '@/shared/i18n';
import { cleanup } from '@testing-library/react';
import { queryClient } from '@/app/queryClient';
import { useSession } from '@/shared/auth/session';

afterEach(() => {
  cleanup();
  queryClient.clear();
  useSession.getState().clear();
  vi.restoreAllMocks();
});
