import { MonitorSmartphone, RefreshCw, HardDriveDownload } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useAddonCheckout, useAddonsQuery, type AddonItem } from "@entities/addon/api";
import { usePaymentMethodsQuery } from "@entities/plan/api";
import { useDevicesQuery, useSubscriptionsQuery } from "@entities/subscription/api";
import { getErrorMessage } from "@shared/api/http";
import { Skeleton } from "@shared/ui/Skeleton";
import { PageHeader } from "@widgets/page-header/PageHeader";

const ADDON_ICON = {
  DEVICES: MonitorSmartphone,
  TRAFFIC: HardDriveDownload,
  TRAFFIC_RESET: RefreshCw,
} as const;

export function DevicesPage() {
  const { t } = useTranslation();
  const subs = useSubscriptionsQuery();
  const addons = useAddonsQuery();
  const methods = usePaymentMethodsQuery();
  const checkout = useAddonCheckout();

  const sub = subs.data?.items.find((s) => s.status === "ACTIVE") ?? subs.data?.items[0];
  const devices = useDevicesQuery(sub?.id ?? null);
  const gateway = methods.data?.items[0]?.gateway_type ?? "";

  const header = <PageHeader title={t("pages.devices")} backTo="/" navItem />;

  const buy = (addon: AddonItem) => {
    if (!sub || !gateway) return;
    checkout.mutate(
      { addon_id: addon.id, target_subscription_id: sub.id, gateway_type: gateway },
      { onSuccess: (r) => r.confirmation_url && (window.location.href = r.confirmation_url) },
    );
  };

  return (
    <>
      {header}
      {!subs.data ? (
        <Skeleton className="h-40 w-full" />
      ) : !sub ? (
        <p className="text-muted-foreground text-sm">{t("devices.noSub")}</p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="bg-surface rounded-2xl p-4">
            <div className="text-muted-foreground text-xs">{t("devices.current")}</div>
            <div className="font-medium">
              {sub.plan_name} · {t("devices.limit")}: {sub.effective_device_limit}
            </div>
            <div className="mt-2 flex flex-col gap-1">
              {devices.data?.items.map((d) => (
                <div key={d.hwid} className="text-muted-foreground text-sm">
                  {d.name || d.platform || d.hwid.slice(0, 8)}
                </div>
              ))}
              {devices.data?.items.length === 0 && (
                <p className="text-muted-foreground text-sm">{t("devices.empty")}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="font-medium">{t("devices.buy")}</h2>
            {addons.data?.items.map((a) => {
              const Icon = ADDON_ICON[a.type];
              return (
                <button
                  key={a.id}
                  type="button"
                  disabled={checkout.isPending || !gateway}
                  onClick={() => buy(a)}
                  className="bg-surface hover:bg-surface-hover flex items-center justify-between rounded-2xl px-4 py-3 text-left"
                >
                  <span className="flex items-center gap-2">
                    <Icon size={16} /> {a.name}
                  </span>
                  <span className="text-primary font-medium">{a.base_price} ₽</span>
                </button>
              );
            })}
            {checkout.isError && (
              <p className="text-error text-sm">{getErrorMessage(checkout.error, t("devices.buy"))}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}