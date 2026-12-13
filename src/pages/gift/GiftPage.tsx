import { Check, Gift as GiftIcon, Loader2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useCreateGift, useGiftCodeQuery, useGiftQuery } from "@entities/gift/api";
import { useCatalogQuery, usePaymentMethodsQuery } from "@entities/plan/api";
import { getErrorMessage } from "@shared/api/http";
import { Button } from "@shared/ui/Button";
import { Card } from "@shared/ui/Card";
import { CopyLinkField } from "@shared/ui/CopyLinkField";
import { FormError } from "@shared/ui/FormError";
import { Skeleton } from "@shared/ui/Skeleton";
import { PageHeader } from "@widgets/page-header/PageHeader";

export function GiftPage() {
  const { t } = useTranslation();
  const catalog = useCatalogQuery();
  const methods = usePaymentMethodsQuery();
  const create = useCreateGift();
  const [planId, setPlanId] = useState<number | null>(null);
  const [days, setDays] = useState<number | null>(null);
  const [gateway, setGateway] = useState<string>("");
  const [message, setMessage] = useState("");
  const [created, setCreated] = useState<{ token: string; payment_url: string | null } | null>(null);

  const gift = useGiftQuery(created?.token);
  const code = useGiftCodeQuery(created?.token, !!gift.data?.paid);

  const plans = catalog.data?.items ?? [];
  const plan = plans.find((p) => p.id === planId) ?? plans[0];
  const durations = plan?.durations ?? [];
  const duration = days ?? durations[0]?.days ?? 30;
  const gatewayType = gateway || methods.data?.items[0]?.gateway_type || "";

  const header = <PageHeader title={t("pages.gift")} backTo="/" navItem />;

  if (created) {
    return (
      <>
        {header}
        <Card round className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-primary/15 text-primary">
              <GiftIcon className="size-5" />
            </span>
            <div>
              <div className="text-sm font-semibold">{t("gift.createdTitle")}</div>
              <div className="text-xs text-muted-foreground">
                {plan?.name} · {duration} {t("gift.days")}
              </div>
            </div>
          </div>
          {created.payment_url && !gift.data?.paid && (
            <Button variant="glassAccent" size="lg" className="w-full" onClick={() => (window.location.href = created.payment_url!)}>
              {t("gift.pay")}
            </Button>
          )}
          {!gift.data?.paid && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> {t("gift.waitPaid")}
            </p>
          )}
          {gift.data?.paid && code.data?.code && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">{t("gift.code")}</p>
              <CopyLinkField url={code.data.code} />
              <p className="text-sm text-muted-foreground">{t("gift.shareHint")}</p>
            </div>
          )}
        </Card>
      </>
    );
  }

  return (
    <>
      {header}
      {!catalog.data || !methods.data ? (
        <Skeleton round className="h-64" />
      ) : (
        <div className="flex flex-col gap-4">
          <Card round title={t("gift.plan")}>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {plans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => { setPlanId(p.id); setDays(null); }}
                  className={`relative rounded-2xl border px-4 py-3 text-left transition-colors ${
                    plan?.id === p.id
                      ? "border-primary/60 bg-primary/10"
                      : "border-border bg-surface hover:bg-surface-hover"
                  }`}
                >
                  <span className="block text-sm font-semibold">{p.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {p.device_limit} {t("gift.devicesShort")} · {p.traffic_limit === 0 ? t("gift.unlimited") : `${p.traffic_limit} GB`}
                  </span>
                  {plan?.id === p.id && <Check className="absolute top-3 right-3 size-4 text-primary" />}
                </button>
              ))}
            </div>
          </Card>

          <Card round title={t("gift.duration")}>
            <div className="flex flex-wrap gap-2">
              {durations.map((d) => (
                <button
                  key={d.days}
                  type="button"
                  onClick={() => setDays(d.days)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    duration === d.days ? "bg-primary text-primary-foreground" : "bg-surface text-muted-foreground hover:bg-surface-hover"
                  }`}
                >
                  {d.days} {t("gift.days")}
                </button>
              ))}
            </div>
          </Card>

          <Card round title={t("gift.gateway")}>
            <div className="flex flex-wrap gap-2">
              {methods.data.items.map((m) => (
                <button
                  key={m.gateway_type}
                  type="button"
                  onClick={() => setGateway(m.gateway_type)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    gatewayType === m.gateway_type ? "bg-primary text-primary-foreground" : "bg-surface text-muted-foreground hover:bg-surface-hover"
                  }`}
                >
                  {m.name ?? m.gateway_type}
                </button>
              ))}
            </div>
          </Card>

          <Card round title={t("gift.message")}>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder={t("gift.messagePlaceholder")}
              className="bg-input border-border w-full resize-none rounded-2xl border px-3.5 py-2.5 text-sm outline-none focus:border-primary/50"
            />
          </Card>

          <Button
            variant="glassAccent"
            size="lg"
            className="w-full"
            disabled={!plan || !gatewayType || create.isPending}
            onClick={() =>
              create.mutate(
                { plan_id: plan!.id, duration_days: duration, gateway_type: gatewayType, message: message || undefined },
                { onSuccess: (r) => setCreated(r) },
              )
            }
          >
            <GiftIcon className="size-4" /> {t("gift.create")}
          </Button>
          {create.isError && <FormError>{getErrorMessage(create.error, t("gift.create"))}</FormError>}
        </div>
      )}
    </>
  );
}