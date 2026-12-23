import { Headphones, Paperclip, Send, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  useFileBlob,
  useMessagesQuery,
  useSendMessage,
  useTicketStatusQuery,
  useUploadFile,
  type ChatMessage,
} from "@entities/support/api";
import { getErrorMessage } from "@shared/api/http";
import { useMeQuery } from "@entities/session/api";
import { Avatar } from "@shared/ui/Avatar";
import { Button } from "@shared/ui/Button";
import { Card } from "@shared/ui/Card";
import { FormError } from "@shared/ui/FormError";
import { Skeleton } from "@shared/ui/Skeleton";
import { PageHeader } from "@widgets/page-header/PageHeader";

function Attachment({ fileUrl, name }: { fileUrl: string; name: string }) {
  const blob = useFileBlob(fileUrl);
  const url = useMemo(() => (blob.data ? URL.createObjectURL(blob.data) : null), [blob.data]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  if (!url) return <span className="text-xs opacity-70">{name}…</span>;
  const isImage = /\.(jpe?g|png|gif|webp)$/i.test(fileUrl);
  return isImage ? (
    <img src={url} alt={name} className="max-h-56 rounded-xl" />
  ) : (
    <a href={url} download={name} className="inline-flex items-center gap-1 underline underline-offset-2">
      <Paperclip className="size-3" /> {name}
    </a>
  );
}

function timeOf(ts: string): string {
  const d = new Date(ts);
  return isNaN(d.getTime()) ? "" : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** the support bot prefixes stored file text with "[TYPE]: "; show just the name */
function fileName(text: string | null): string {
  return (text ?? "file").replace(/^\[[A-Z]+\]:\s*/, "");
}

function Bubble({ m }: { m: ChatMessage }) {
  const me = useMeQuery();
  const mine = m.sender === "user";
  return (
    <div className={`flex w-full items-end gap-2 ${mine ? "justify-end" : "justify-start"}`}>
      {!mine && (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
          {m.sender === "engineer" ? <Headphones className="size-3.5" /> : <Sparkles className="size-3.5" />}
        </span>
      )}
      <div className={`flex max-w-[80%] flex-col gap-1 ${mine ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
            mine
              ? "bg-primary text-primary-foreground rounded-br-md"
              : "border-white/[0.08] bg-white/[0.06] text-foreground rounded-bl-md border"
          }`}
        >
          {m.file_url ? <Attachment fileUrl={m.file_url} name={fileName(m.text)} /> : m.text}
        </div>
        <span className="px-1 text-[11px] text-muted-foreground">{timeOf(m.timestamp)}</span>
      </div>
      {mine && <Avatar name={me.data?.name} className="size-7 shrink-0 text-[10px]" />}
    </div>
  );
}

export function SupportPage() {
  const { t } = useTranslation();
  const messages = useMessagesQuery();
  const ticket = useTicketStatusQuery();
  const send = useSendMessage();
  const upload = useUploadFile();
  const [text, setText] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.data?.length, ticket.data?.ai_typing]);

  const header = <PageHeader title={t("pages.support")} backTo="/" navItem />;

  const submit = () => {
    const value = text.trim();
    if (!value || send.isPending) return;
    send.mutate(value, { onSuccess: () => setText("") });
  };

  const onFile = (file: File | undefined) => {
    if (!file || upload.isPending) return;
    upload.mutate(file);
  };

  const status = ticket.data;
  const list = messages.data ?? [];

  return (
    <>
      {header}
      <Card round className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Headphones className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">{t("supportChat.title")}</div>
            <div className="truncate text-xs text-muted-foreground">
              {status?.exists
                ? `${t("supportChat.ticket")} ${status.code ?? ""}`
                : t("supportChat.newTicket")}
            </div>
          </div>
          {status?.exists && (
            <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-primary">
              {status.status ?? ""}
            </span>
          )}
        </div>

        <div className="border-white/[0.08] bg-black/20 flex h-[calc(100dvh-280px)] min-h-64 flex-col gap-3 overflow-y-auto rounded-2xl border p-3 lg:h-[calc(100dvh-210px)]">
          {!messages.data && !messages.isError && (
            <div className="flex flex-col gap-3">
              <Skeleton className="h-12 w-2/3" />
              <Skeleton className="h-12 w-1/2 self-end" />
            </div>
          )}
          {(messages.isError || list.length === 0) && (
            <div className="m-auto flex flex-col items-center gap-2 text-center text-muted-foreground">
              <Headphones className="size-8 opacity-40" />
              <p className="max-w-60 text-sm">{t("supportChat.empty")}</p>
            </div>
          )}
          {list.map((m) => (
            <Bubble key={m.id} m={m} />
          ))}
          {status?.ai_typing && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-primary">
                <Sparkles className="size-3.5" />
              </span>
              <span className="rounded-2xl rounded-bl-md bg-surface px-3 py-2">{t("supportChat.typing")}</span>
            </div>
          )}
          <div ref={bottom} />
        </div>

        <div className="flex items-end gap-2">
          <input
            ref={fileInput}
            type="file"
            className="hidden"
            onChange={(e) => {
              onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <Button
            variant="glass"
            className="shrink-0"
            disabled={upload.isPending}
            onClick={() => fileInput.current?.click()}
            aria-label={t("supportChat.attach")}
          >
            <Paperclip className="size-4" />
          </Button>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onPaste={(e) => {
              const file = e.clipboardData?.files?.[0];
              if (file) {
                e.preventDefault();
                onFile(file);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={1}
            placeholder={t("supportChat.placeholder")}
            className="bg-input border-border max-h-32 min-h-11 flex-1 resize-none rounded-2xl border px-3.5 py-2.5 text-sm outline-none focus:border-primary/50"
          />
          <Button
            variant="glassAccent"
            className="shrink-0"
            disabled={send.isPending || !text.trim()}
            onClick={submit}
            aria-label={t("supportChat.send")}
          >
            <Send className="size-4" />
          </Button>
        </div>
        {send.isError && <FormError>{getErrorMessage(send.error, t("supportChat.send"))}</FormError>}
        {upload.isError && <FormError>{getErrorMessage(upload.error, t("supportChat.attach"))}</FormError>}
      </Card>
    </>
  );
}