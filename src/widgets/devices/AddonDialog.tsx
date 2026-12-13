import { HardDriveDownload, MonitorSmartphone, RefreshCw, ShoppingCart } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useAddonCheckout, useAddonsQuery, type AddonItem } from "@entities/addon/api";
import { usePaymentMethodsQuery } from "@entities/plan/api";
import type { OwnSubscription } from "@entities/subscription/api";
import { getErrorMessage } from "@shared/api/http";
import { Button } from "@shared/ui/Button";
import { FormError } from "@shared/ui/FormError";
import { Modal } from "@shared/ui/Modal";
import { Skeleton } from "@shared/ui/Skeleton";

const ADDON_ICON = {
  DEVICES: MonitorSmartphone,
  TRAFFIC: HardDriveDownload,
  TRAFFIC_RESET: RefreshCw,
} as const;

/** Buy extra devices / traffic / a traffic reset for this subscription, straight from the devices card. */
export function AddonDialog({
  open,
  onClose,
  subscription,
}: {
  open: boolean;
  onClose: () => void;
  subscription: OwnSubscription;
}) {
  const { t } = useTranslation();
  const addons = useAddonsQuery();
  const methods = usePaymentMethodsQuery();
  const checkout = useAddonCheckout();
  const gateway = methods.data?.items[0]?.gateway_type ?? "";

  const buy = (addon: AddonItem) => {
    if (!gateway || checkout.isPending) return;
    checkout.mutate(
      { addon_id: addon.id, target_subscription_id: subscription.id, gateway_type: gateway },
      { onSuccess: (r) => r.confirmation_url && (window.location.href = r.confirmation_url) },
    );
  };

  return (
    <Modal narrow cards icon={ShoppingCart} open={open} onClose={onClose} title={t("devices.buy")}>
      {!addons.data ? (
        <Skeleton className="h-24 w-full" />
      ) : addons.data.items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("devices.none")}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {addons.data.items.map((a) => {
            const Icon = ADDON_ICON[a.type];
            return (
              <button
                key={a.id}
                type="button"
                disabled={checkout.isPending || !gateway}
                onClick={() => buy(a)}
                className="bg-surface hover:bg-surface-hover flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-colors disabled:opacity-50"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{a.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {a.type === "DEVICES"
                        ? t("devices.addDevices", { count: a.amount })
                        : a.type === "TRAFFIC"
                          ? t("devices.addTraffic", { count: a.amount })
                          : t("devices.resetTraffic")}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-primary">{a.base_price} ₽</span>
              </button>
            );
          })}
          {checkout.isError && <FormError>{getErrorMessage(checkout.error, t("devices.buy"))}</FormError>}
          <Button variant="glass" className="mt-1 w-full" onClick={onClose}>
            {t("common.close")}
          </Button>
        </div>
      )}
    </Modal>
  );
}