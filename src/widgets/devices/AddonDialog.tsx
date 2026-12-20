import { MonitorSmartphone, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useAddonCheckout, useDeviceAddonOfferQuery } from "@entities/addon/api";
import type { OwnSubscription } from "@entities/subscription/api";
import { getErrorMessage } from "@shared/api/http";
import { Button } from "@shared/ui/Button";
import { FormError } from "@shared/ui/FormError";
import { Modal } from "@shared/ui/Modal";
import { Skeleton } from "@shared/ui/Skeleton";

/** Buy ONE more device at the dynamic prorated price (fork mechanic), not a fixed pack. */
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
  const offer = useDeviceAddonOfferQuery(open ? subscription.id : null);
  const checkout = useAddonCheckout();
  const [gateway, setGateway] = useState<string>("");

  const o = offer.data;
  const gatewayType = gateway || o?.methods[0]?.gateway_type || "";
  const canBuy = o?.state === "OK" && !!gatewayType;

  const buy = () => {
    if (!canBuy || checkout.isPending) return;
    checkout.mutate(
      { addon_id: 1, target_subscription_id: subscription.id, gateway_type: gatewayType },
      { onSuccess: (r) => r.confirmation_url && (window.location.href = r.confirmation_url) },
    );
  };

  return (
    <Modal narrow cards icon={ShoppingCart} open={open} onClose={onClose} title={t("devices.buy")}>
      {!o ? (
        <Skeleton className="h-24 w-full" />
      ) : o.state !== "OK" ? (
        <p className="text-sm text-muted-foreground">
          {t(
            (
              {
                NO_SUB: "devices.offer_NO_SUB",
                UNLIMITED: "devices.offer_UNLIMITED",
                CEILING: "devices.offer_CEILING",
                NOTHING_TO_PAY: "devices.offer_NOTHING_TO_PAY",
                NO_METHODS: "devices.offer_NO_METHODS",
              } as const
            )[o.state] ?? "devices.offer_NO_SUB"
          )}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="bg-surface flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
            <span className="flex items-center gap-3">
              <span className="bg-primary/12 text-primary flex size-9 shrink-0 items-center justify-center rounded-full">
                <MonitorSmartphone className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{t("devices.oneMore")}</span>
                <span className="text-muted-foreground block text-xs">
                  {o.current_limit} → {o.new_total} · {t("devices.forDays", { days: o.days_left })}
                </span>
              </span>
            </span>
            <span className="text-primary shrink-0 text-sm font-semibold">{o.amount_rub} ₽</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {o.methods.map((m) => (
              <button
                key={m.gateway_type}
                type="button"
                onClick={() => setGateway(m.gateway_type)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  gatewayType === m.gateway_type
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface text-muted-foreground hover:bg-surface-hover"
                }`}
              >
                {m.gateway_title}
              </button>
            ))}
          </div>
          <Button variant="glassAccent" className="w-full" disabled={!canBuy || checkout.isPending} onClick={buy}>
            {t("devices.payForDevice", { price: o.amount_rub })}
          </Button>
          {checkout.isError && <FormError>{getErrorMessage(checkout.error, t("devices.buy"))}</FormError>}
        </div>
      )}
    </Modal>
  );
}