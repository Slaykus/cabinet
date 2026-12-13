import { Gift as GiftIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";

import { useClaimGift, useGiftQuery } from "@entities/gift/api";
import { getErrorMessage } from "@shared/api/http";
import { ErrorCard } from "@shared/ui/ErrorCard";
import { Skeleton } from "@shared/ui/Skeleton";
import { PageHeader } from "@widgets/page-header/PageHeader";

export function GiftClaimPage() {
  const { t } = useTranslation();
  const { token } = useParams<{ token: string }>();
  const gift = useGiftQuery(token);
  const claim = useClaimGift();

  const header = <PageHeader title={t("pages.giftClaim")} backTo="/" navItem />;

  if (gift.isError && !gift.data) {
    return (
      <>
        {header}
        <ErrorCard text={t("gift.notFound")} onRetry={() => gift.refetch()} />
      </>
    );
  }
  if (!gift.data) {
    return (
      <>
        {header}
        <Skeleton className="h-40 w-full" />
      </>
    );
  }

  const g = gift.data;
  return (
    <>
      {header}
      <div className="flex flex-col gap-4">
        <div className="bg-surface rounded-2xl p-4">
          <div className="flex items-center gap-2 font-medium">
            <GiftIcon size={18} /> {g.plan_label}
          </div>
          {g.message && <p className="text-muted-foreground mt-2 text-sm">{g.message}</p>}
        </div>
        {g.claimed ? (
          <p className="text-success text-sm">{t("gift.alreadyClaimed")}</p>
        ) : !g.paid ? (
          <p className="text-muted-foreground text-sm">{t("gift.waitPaid")}</p>
        ) : (
          <button
            type="button"
            disabled={claim.isPending}
            onClick={() => token && claim.mutate(token)}
            className="bg-primary text-primary-foreground hover:bg-primary-hover disabled:opacity-40 rounded-2xl px-4 py-3 font-medium"
          >
            {claim.isSuccess ? t("gift.claimed") : t("gift.claim")}
          </button>
        )}
        {claim.isError && (
          <p className="text-error text-sm">{getErrorMessage(claim.error, t("gift.claim"))}</p>
        )}
      </div>
    </>
  );
}
