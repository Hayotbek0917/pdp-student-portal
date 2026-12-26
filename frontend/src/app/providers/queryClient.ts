import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

const NO_RETRY_STATUSES = new Set([401, 403, 404]);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      gcTime: Infinity,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
      retry: (failureCount, error) => {
        if (isAxiosError(error)) {
          const status = error.response?.status;
          if (status !== undefined && NO_RETRY_STATUSES.has(status)) {
            return false;
          }
        }
        return failureCount < 1;
      },
    },
    mutations: {
      retry: false,
    },
  },
});

export function invalidateAllQueries() {
  return queryClient.invalidateQueries();
}

export function clearAllQueries() {
  queryClient.clear();
}
