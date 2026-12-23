import { useTranslation } from "react-i18next";
import { useParams } from "react-router";

import { useGuideQuery } from "@entities/guides/api";
import { Card } from "@shared/ui/Card";
import { LegalMarkdown } from "@shared/ui/LegalDocumentDialog";
import { Skeleton } from "@shared/ui/Skeleton";
import { PageHeader } from "@widgets/page-header/PageHeader";

export function GuidePage() {
  const { t, i18n } = useTranslation();
  const { slug } = useParams();
  const guide = useGuideQuery(slug, i18n.language);

  return (
    <>
      <PageHeader title={guide.data?.title ?? t("guides.title")} backTo="/guides" />
      {!guide.data && <Skeleton className="h-64 w-full" />}
      {guide.isError && (
        <Card round className="text-muted-foreground p-6 text-center text-sm">
          {t("guides.notFound")}
        </Card>
      )}
      {guide.data && (
        <Card round className="p-5">
          <LegalMarkdown>{guide.data.body}</LegalMarkdown>
        </Card>
      )}
    </>
  );
}