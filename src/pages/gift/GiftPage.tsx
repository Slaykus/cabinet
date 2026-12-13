import { Gift as GiftIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useCreateGift, useGiftCodeQuery, useGiftQuery } from "@entities/gift/api";
import { useCatalogQuery, usePaymentMethodsQuery } from "@entities/plan/api";
import { getErrorMessage } from "@shared/api/http";
import { CopyLinkField } from "@shared/ui/CopyLinkField";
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
        <div className="flex flex-col gap-4">
          {created.payment_url && (
            <a
              href={created.payment_url}
              className="bg-primary text-primary-foreground hover:bg-primary-hover rounded-2xl px-4 py-3 text-center font-medium"
            >
              {t("gift.pay")}
            </a>
          )}
          {!gift.data?.paid && <p className="text-muted-foreground text-sm">{t("gift.waitPaid")}</p>}
          {gift.data?.paid && code.data?.code && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">{t("gift.code")}</p>
              <CopyLinkField value={code.data.code} />
              <p className="text-muted-foreground text-sm">{t("gift.shareHint")}</p>
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      {header}
      {!catalog.data || !methods.data ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium">{t("gift.plan")}</label>
          <select
            value={plan?.id ?? ""}
            onChange={(e) => setPlanId(Number(e.target.value))}
            className="bg-input border-border rounded-2xl border px-3 py-2"
          >
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <label className="text-sm font-medium">{t("gift.duration")}</label>
          <select
            value={duration}
            onChange={(e) => setDays(Number(e.target.value))}
            className="bg-input border-border rounded-2xl border px-3 py-2"
          >
            {durations.map((d) => (
              <option key={d.days} value={d.days}>
                {d.days} {t("gift.days")}
              </option>
            ))}
          </select>
          <label className="text-sm font-medium">{t("gift.gateway")}</label>
          <select
            value={gatewayType}
            onChange={(e) => setGateway(e.target.value)}
            className="bg-input border-border rounded-2xl border px-3 py-2"
          >
            {methods.data.items.map((m) => (
              <option key={m.gateway_type} value={m.gateway_type}>
                {m.name ?? m.gateway_type}
              </option>
            ))}
          </select>
          <label className="text-sm font-medium">{t("gift.message")}</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="bg-input border-border rounded-2xl border px-3 py-2"
          />
          <button
            type="button"
            disabled={!plan || !gatewayType || create.isPending}
            onClick={() =>
              create.mutate(
                {
                  plan_id: plan.id,
                  duration_days: duration,
                  gateway_type: gatewayType,
                  message: message || undefined,
                },
                { onSuccess: (r) => setCreated(r) },
              )
            }
            className="bg-primary text-primary-foreground hover:bg-primary-hover disabled:opacity-40 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-medium"
          >
            <GiftIcon size={16} /> {t("gift.create")}
          </button>
          {create.isError && (
            <p className="text-error text-sm">{getErrorMessage(create.error, t("gift.create"))}</p>
          )}
        </div>
      )}
    </>
  );
}
