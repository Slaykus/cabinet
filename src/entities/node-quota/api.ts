import { useQuery } from "@tanstack/react-query";

import { apiGet } from "@shared/api/http";

export interface WLQuota {
  enabled: boolean;
  limit_gb: number;
  used_gb: number;
  remaining_gb: number;
  is_restricted: boolean;
  period_start: string | null;
}

/** The whitelist-bypass node quota: the only metered traffic; other nodes are unlimited. */
export function useWLQuotaQuery() {
  return useQuery({
    queryKey: ["wl-quota"],
    queryFn: ({ signal }) => apiGet<WLQuota>("/shop/wl-quota", signal),
    retry: false,
    staleTime: 60_000,
  });
}