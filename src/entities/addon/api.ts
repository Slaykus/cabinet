import { useMutation, useQuery } from "@tanstack/react-query";

import { apiGet, apiPost } from "@shared/api/http";

export interface AddonItem {
  id: number;
  name: string;
  type: "DEVICES" | "TRAFFIC" | "TRAFFIC_RESET";
  amount: number;
  base_price: string;
  overrides: { currency: string; price: string }[];
}

export function useAddonsQuery() {
  return useQuery({
    queryKey: ["addons", "catalog"],
    queryFn: ({ signal }) => apiGet<{ items: AddonItem[] }>("/addons/catalog", signal),
    retry: false,
  });
}

export function useAddonCheckout() {
  return useMutation({
    mutationFn: (body: {
      addon_id: number;
      target_subscription_id: number;
      gateway_type: string;
    }) => apiPost<{ confirmation_url: string | null }, typeof body>("/checkout/addon", body),
  });
}