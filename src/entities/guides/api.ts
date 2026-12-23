import { useQuery } from "@tanstack/react-query";

import { apiGet } from "@shared/api/http";

export interface GuideListItem {
  slug: string;
  category: string;
  title: string;
  summary: string;
}

export interface GuideDetail extends GuideListItem {
  body: string;
}

export function useGuidesQuery(lang: string) {
  return useQuery({
    queryKey: ["guides", lang],
    queryFn: ({ signal }) => apiGet<GuideListItem[]>(`/guides?lang=${lang}`, signal),
  });
}

export function useGuideQuery(slug: string | undefined, lang: string) {
  return useQuery({
    queryKey: ["guide", slug, lang],
    queryFn: ({ signal }) => apiGet<GuideDetail>(`/guides/${slug}?lang=${lang}`, signal),
    enabled: !!slug,
    retry: false,
  });
}