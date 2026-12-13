import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiGet, apiPost } from "@shared/api/http";

export interface GiftInfo {
  token: string;
  plan_label: string;
  plan_days: number;
  message: string | null;
  created_by_username: string;
  expires_at: string;
  paid: boolean;
  claimed: boolean;
}

export interface GiftCreated {
  token: string;
  payment_url: string | null;
}

export interface GiftClaimed {
  plan_label: string;
  message: string | null;
}

export function useGiftQuery(token: string | undefined) {
  return useQuery({
    queryKey: ["gift", token],
    queryFn: ({ signal }) => apiGet<GiftInfo>(`/gifts/${token}`, signal),
    enabled: !!token,
    retry: false,
    refetchInterval: (q) => (q.state.data && !q.state.data.paid ? 4000 : false),
  });
}

export function useGiftCodeQuery(token: string | undefined, paid: boolean) {
  return useQuery({
    queryKey: ["gift", token, "code"],
    queryFn: ({ signal }) => apiGet<{ code: string }>(`/gifts/${token}/code`, signal),
    enabled: !!token && paid,
    retry: false,
  });
}

export function useCreateGift() {
  return useMutation({
    mutationFn: (body: {
      plan_id: number;
      duration_days: number;
      gateway_type: string;
      message?: string;
    }) => apiPost<GiftCreated, typeof body>("/gifts", body),
  });
}

export function useClaimGift() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => apiPost<GiftClaimed, Record<string, never>>(`/gifts/${token}/claim`, {}),
    onSuccess: (_d, token) => qc.invalidateQueries({ queryKey: ["gift", token] }),
  });
}
