import { Check, Gift as GiftIcon, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";

import { useClaimGift, useGiftQuery } from "@entities/gift/api";
import { getErrorMessage } from "@shared/api/http";
import { Button } from "@shared/ui/Button";
import { Card } from "@shared/ui/Card";
import { ErrorCard } from "@shared/ui/ErrorCard";
import { FormError } from "@shared/ui/FormError";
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
        <ErrorCard round block text={t("gift.notFound")} onRetry={() => gift.refetch()} />
      </>
    );
  }
  if (!gift.data) {
    return (
      <>
        {header}
        <Skeleton round className="h-48" />
      </>
    );
  }

  const g = gift.data;
  return (
    <>
      {header}
      <Card round className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-primary/15 text-primary">
            <GiftIcon className="size-7" />
          </span>
          <div>
            <div className="text-lg font-semibold">{g.plan_label}</div>
            <div className="text-xs text-muted-foreground">
              {t("gift.from")}: {g.created_by_username}
            </div>
          </div>
          {g.message && (
            <p className="bg-surface max-w-sm rounded-2xl px-4 py-3 text-sm text-foreground italic">
              “{g.message}”
            </p>
          )}
        </div>

        {g.claimed ? (
          <p className="flex items-center justify-center gap-2 text-sm text-success">
            <Check className="size-4" /> {t("gift.alreadyClaimed")}
          </p>
        ) : !g.paid ? (
          <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> {t("gift.waitPaid")}
          </p>
        ) : (
          <Button
            variant="glassAccent"
            size="lg"
            className="w-full"
            disabled={claim.isPending}
            onClick={() => token && claim.mutate(token)}
          >
            {claim.isSuccess ? t("gift.claimed") : t("gift.claim")}
          </Button>
        )}
        {claim.isError && <FormError>{getErrorMessage(claim.error, t("gift.claim"))}</FormError>}
      </Card>
    </>
  );
}