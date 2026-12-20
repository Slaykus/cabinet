import { useTranslation } from "react-i18next";

import { useWLQuotaQuery } from "@entities/node-quota/api";
import { formatGb } from "@shared/lib/format";

const TEXT_TONE = { ok: "text-primary", warning: "text-warning", error: "text-error" };
const BAR_TONE = { ok: "bg-primary", warning: "bg-warning", error: "bg-error" };

/** The whitelist-bypass allowance, drawn in the card's own type scale (no inset box) so it reads
 *  as part of the card, separate from the unlimited main traffic below it. */
export function WLQuota() {
  const { t, i18n } = useTranslation();
  const quota = useWLQuotaQuery();
  const q = quota.data;
  if (!q || !q.enabled) return null;

  const ratio = q.limit_gb > 0 ? Math.min(q.used_gb / q.limit_gb, 1) : 0;
  const tone = q.is_restricted ? "error" : ratio >= 0.8 ? "warning" : "ok";

  return (
    <div className="flex flex-col gap-[clamp(6px,1.7cqw,9px)] lg:gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[length:clamp(12px,3.35cqw,16px)] font-semibold uppercase tracking-wide text-muted-foreground lg:text-xs">
          {t("wl.title")}
        </span>
        <span className={`shrink-0 text-[length:clamp(15px,4.2cqw,22px)] font-bold tracking-tight lg:text-sm ${TEXT_TONE[tone]}`}>
          {q.is_restricted
            ? t("wl.exhausted")
            : t("wl.leftOf", {
                left: formatGb(q.remaining_gb, i18n.language),
                limit: formatGb(q.limit_gb, i18n.language),
              })}
        </span>
      </div>
      <div className="h-[clamp(8px,2.2cqw,11px)] overflow-hidden rounded-full bg-black/[0.28] lg:h-2">
        <div className={`h-full rounded-full ${BAR_TONE[tone]}`} style={{ width: `${(1 - ratio) * 100}%` }} />
      </div>
      <div className="text-[length:clamp(11px,3cqw,14px)] leading-snug text-muted-foreground lg:text-xs">
        {t("wl.hint")}
      </div>
    </div>
  );
}