import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiGet, apiPost } from "@shared/api/http";

export interface ChatMessage {
  id: number;
  sender: "user" | "bot" | "engineer";
  text: string | null;
  timestamp: string;
  file_url?: string | null;
  media_type?: string | null;
}

export interface TicketStatus {
  exists: boolean;
  code: string | null;
  status: string | null;
  has_engineer_thread: boolean;
  ai_typing?: boolean;
}

export function useTicketStatusQuery() {
  return useQuery({
    queryKey: ["support", "ticket"],
    queryFn: ({ signal }) => apiGet<TicketStatus>("/support/ticket-status", signal),
    retry: false,
    refetchInterval: 8000,
  });
}

export function useMessagesQuery() {
  return useQuery({
    queryKey: ["support", "messages"],
    queryFn: ({ signal }) => apiGet<ChatMessage[]>("/support/messages?since_id=0", signal),
    retry: false,
    refetchInterval: 4000,
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => apiPost<ChatMessage, { text: string }>("/support/message", { text }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["support", "messages"] });
      qc.invalidateQueries({ queryKey: ["support", "ticket"] });
    },
  });
}
