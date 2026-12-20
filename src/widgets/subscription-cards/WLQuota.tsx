import { useTranslation } from "react-i18next";

import { useWLQuotaQuery } from "@entities/node-quota/api";
import { formatGb } from "@shared/lib/format";

/** The whitelist-bypass quota, shown separately from the unlimited main traffic so the
 *  reader never mistakes the bypass allowance for their total traffic. */
export function WLQuota() {
  const { t, i18n } = useTranslation();
  const quota = useWLQuotaQuery();
  const q = quota.data;
  if (!q || !q.enabled) return null;

  const ratio = q.limit_gb > 0 ? Math.min(q.used_gb / q.limit_gb, 1) : 0;
  const tone = q.is_restricted ? "error" : ratio >= 0.8 ? "warning" : "primary";
  const text = { error: "text-error", warning: "text-warning", primary: "text-primary" }[tone];
  const bar = { error: "bg-error", warning: "bg-warning", primary: "bg-primary" }[tone];

  return (
    <div className="flex flex-col gap-1.5 rounded-2xl bg-black/[0.22] px-3 py-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("wl.title")}
        </span>
        <span className={`text-sm font-bold ${text}`}>
          {q.is_restricted
            ? t("wl.exhausted")
            : t("wl.leftOf", {
                left: formatGb(q.remaining_gb, i18n.language),
                limit: formatGb(q.limit_gb, i18n.language),
              })}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-black/[0.28]">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${(1 - ratio) * 100}%` }} />
      </div>
      <p className="text-[11px] leading-snug text-muted-foreground">{t("wl.hint")}</p>
    </div>
  );
}