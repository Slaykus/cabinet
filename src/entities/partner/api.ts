import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiGet, apiPatch, apiPost } from "@shared/api/http";

export interface PartnerTerms {
  id: number;
  user_id: number;
  rate_pct: string;
  hold_days: number;
  min_payout: string;
  max_bonus_days: number;
  is_active: boolean;
  payout_details: string | null;
  note: string | null;
  payout_requested_at: string | null;
}

export interface PartnerBalance {
  pending: string;
  available: string;
  paid: string;
  total: string;
  payments_count: number;
}

export interface PartnerEarning {
  id: number;
  transaction_id: number;
  referred_user_id: number | null;
  amount: string;
  rate_pct: string;
  payment_amount: string;
  status: string;
  available_at: string;
  created_at: string;
}

export interface PartnerPayout {
  id: number;
  amount: string;
  note: string | null;
  created_at: string;
  confirmed_at: string | null;
}

export interface PartnerOverview {
  partner: PartnerTerms;
  balance: PartnerBalance;
  earnings: PartnerEarning[];
  payouts: PartnerPayout[];
}

export function usePartnerOverview() {
  return useQuery({
    queryKey: ["partner", "me"],
    queryFn: ({ signal }) => apiGet<PartnerOverview>("/partners/me", signal),
    retry: false,
  });
}

export function useRequestPayout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiPost<PartnerTerms, Record<string, never>>("/partners/me/payout-request", {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partner", "me"] }),
  });
}

export function useUpdatePayoutDetails() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payout_details: string) =>
      apiPatch<PartnerTerms, { payout_details: string }>("/partners/me/payout-details", {
        payout_details,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["partner", "me"] }),
  });
}
