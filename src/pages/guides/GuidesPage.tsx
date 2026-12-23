import { BookOpen } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useGuidesQuery } from "@entities/guides/api";
import { Card } from "@shared/ui/Card";
import { Skeleton } from "@shared/ui/Skeleton";
import { PageHeader } from "@widgets/page-header/PageHeader";

export function GuidesPage() {
  const { t, i18n } = useTranslation();
  const guides = useGuidesQuery(i18n.language);

  return (
    <>
      <PageHeader title={t("guides.title")} backTo="/" />
      <div className="flex flex-col gap-4">
        {!guides.data && (
          <>
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </>
        )}
        {guides.data?.length === 0 && (
          <Card round className="text-muted-foreground p-6 text-center text-sm">
            {t("guides.empty")}
          </Card>
        )}
        {guides.data?.map((g) => (
          <Link key={g.slug} to={`/guides/${g.slug}`} className="block">
            <Card round className="hover:bg-white/[0.09] flex items-start gap-3 p-4 transition-colors">
              <span className="bg-primary/15 text-primary flex size-9 shrink-0 items-center justify-center rounded-full">
                <BookOpen className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{g.title}</span>
                {g.summary && (
                  <span className="text-muted-foreground mt-0.5 block text-xs">{g.summary}</span>
                )}
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}