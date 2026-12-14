import { Handshake, Link2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  useCreatePartnerLink,
  usePartnerLinksQuery,
  usePartnerOverview,
  useRequestPayout,
  useUpdatePayoutDetails,
} from "@entities/partner/api";
import { getErrorMessage } from "@shared/api/http";
import { Button } from "@shared/ui/Button";
import { CopyLinkField } from "@shared/ui/CopyLinkField";
import { ErrorCard } from "@shared/ui/ErrorCard";
import { FormError } from "@shared/ui/FormError";
import { Input } from "@shared/ui/Input";
import { Skeleton } from "@shared/ui/Skeleton";
import { PageHeader } from "@widgets/page-header/PageHeader";

export function PartnerPage() {
  const { t } = useTranslation();
  const overview = usePartnerOverview();
  const requestPayout = useRequestPayout();
  const updateDetails = useUpdatePayoutDetails();
  const [details, setDetails] = useState<string | null>(null);

  const header = <PageHeader title={t("pages.partner")} backTo="/" navItem />;

  if (overview.isError && !overview.data) {
    return (
      <>
        {header}
        <ErrorCard text={t("partner.notPartner")} onRetry={() => overview.refetch()} />
      </>
    );
  }
  if (!overview.data) {
    return (
      <>
        {header}
        <Skeleton className="h-40 w-full" />
      </>
    );
  }

  const { partner, balance, earnings, payouts } = overview.data;
  const detailsValue = details ?? partner.payout_details ?? "";
  const canRequest = Number(balance.available) >= Number(partner.min_payout);

  return (
    <>
      {header}
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile label={t("partner.pending")} value={balance.pending} />
          <Tile label={t("partner.available")} value={balance.available} accent />
          <Tile label={t("partner.paid")} value={balance.paid} />
          <Tile label={t("partner.total")} value={balance.total} />
        </div>
        <div className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <span>
            {t("partner.rate")}: <b>{partner.rate_pct}%</b>
          </span>
          <span>
            {t("partner.holdDays")}: <b>{partner.hold_days}</b>
          </span>
          <span>
            {t("partner.minPayout")}: <b>{partner.min_payout}</b>
          </span>
          <span>
            {t("partner.paymentsCount")}: <b>{balance.payments_count}</b>
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={!canRequest || requestPayout.isPending}
            onClick={() => requestPayout.mutate()}
            className="bg-primary text-primary-foreground hover:bg-primary-hover disabled:opacity-40 rounded-2xl px-4 py-3 font-medium"
          >
            {partner.payout_requested_at
              ? t("partner.payoutRequested")
              : t("partner.requestPayout")}
          </button>
          {!canRequest && (
            <p className="text-muted-foreground text-sm">{t("partner.belowMin")}</p>
          )}
          {requestPayout.isError && (
            <p className="text-error text-sm">{getErrorMessage(requestPayout.error, t("partner.requestPayout"))}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium" htmlFor="payout-details">
            {t("partner.payoutDetails")}
          </label>
          <textarea
            id="payout-details"
            value={detailsValue}
            onChange={(e) => setDetails(e.target.value)}
            rows={3}
            className="bg-input border-border rounded-2xl border px-3 py-2"
          />
          <button
            type="button"
            disabled={updateDetails.isPending}
            onClick={() => updateDetails.mutate(detailsValue)}
            className="border-border rounded-2xl border px-4 py-2"
          >
            {updateDetails.isSuccess ? t("partner.saved") : t("partner.save")}
          </button>
        </div>

        <Section title={t("partner.earnings")}>
          {earnings.length === 0 && <Empty />}
          {earnings.map((e) => (
            <Row
              key={e.id}
              left={`#${e.transaction_id} · ${e.status}`}
              right={`${e.amount} (${e.rate_pct}%)`}
            />
          ))}
        </Section>
        <Section title={t("partner.payouts")}>
          {payouts.length === 0 && <Empty />}
          {payouts.map((p) => (
            <Row
              key={p.id}
              left={new Date(p.created_at).toLocaleDateString()}
              right={`${p.amount}${p.confirmed_at ? " ✓" : ""}`}
            />
          ))}
        </Section>
        <LinksCard />
      </div>
    </>
  );
}

function LinksCard() {
  const { t } = useTranslation();
  const links = usePartnerLinksQuery(true);
  const create = useCreatePartnerLink();
  const [name, setName] = useState("");

  const submit = () => {
    const value = name.trim();
    if (!value || create.isPending) return;
    create.mutate(value, { onSuccess: () => setName("") });
  };

  return (
    <div className="flex flex-col gap-2">
      <h2 className="flex items-center gap-2 font-medium">
        <Link2 size={16} /> {t("partner.links")}
      </h2>
      {links.data?.length === 0 && <p className="text-muted-foreground text-sm">{t("partner.linksEmpty")}</p>}
      {links.data?.map((l) => (
        <div key={l.id} className="bg-surface flex flex-col gap-1 rounded-2xl p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold">{l.name}</span>
            <span className="text-muted-foreground shrink-0 text-xs">
              {t("partner.linkStats", { signups: l.signups, trials: l.trials, paid: l.paid })}
            </span>
          </div>
          <CopyLinkField url={`${window.location.origin}/?ad=${l.code}`} />
        </div>
      ))}
      <div className="flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder={t("partner.linkNamePlaceholder")}
          className="flex-1"
        />
        <Button variant="glassAccent" disabled={create.isPending || !name.trim()} onClick={submit}>
          {t("partner.linkCreate")}
        </Button>
      </div>
      {create.isError && <FormError>{getErrorMessage(create.error, t("partner.linkCreate"))}</FormError>}
    </div>
  );
}

function Tile({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="bg-surface rounded-2xl p-3">
      <div className="text-muted-foreground text-xs">{label}</div>
      <div className={`text-lg font-semibold ${accent ? "text-primary" : ""}`}>{value}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="flex items-center gap-2 font-medium">
        <Handshake size={16} /> {title}
      </h2>
      {children}
    </div>
  );
}

function Row({ left, right }: { left: string; right: string }) {
  return (
    <div className="border-border flex justify-between border-b py-1 text-sm last:border-0">
      <span className="text-muted-foreground">{left}</span>
      <span>{right}</span>
    </div>
  );
}

function Empty() {
  const { t } = useTranslation();
  return <p className="text-muted-foreground text-sm">{t("partner.empty")}</p>;
}
