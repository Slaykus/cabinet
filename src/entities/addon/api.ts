import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiGet, apiPost } from "@shared/api/http";

export interface DeviceAddonOffer {
  state: string;
  current_limit: number;
  new_total: number;
  days_left: number;
  max_devices: number;
  amount_rub: string;
  methods: { gateway_type: string; gateway_title: string; amount: string; currency: string }[];
}

/** The +1 device offer with its dynamic, prorated price (fork mechanic). */
export function useDeviceAddonOfferQuery(subscriptionId: number | null) {
  return useQuery({
    queryKey: ["device-addon-offer", subscriptionId],
    queryFn: ({ signal }) =>
      apiGet<DeviceAddonOffer>(
        `/checkout/device-addon-offer${subscriptionId ? `?target_subscription_id=${subscriptionId}` : ""}`,
        signal
      ),
    enabled: subscriptionId !== null,
    retry: false,
  });
}

export function useAddonCheckout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { addon_id: number; target_subscription_id: number; gateway_type: string }) =>
      apiPost<{ order_id: number; confirmation_url: string | null }, typeof body>("/checkout/addon", body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["device-addon-offer"] }),
  });
}