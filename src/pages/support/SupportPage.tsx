import { Headphones, Paperclip, Send } from "lucide-react";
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
import { Skeleton } from "@shared/ui/Skeleton";
import { PageHeader } from "@widgets/page-header/PageHeader";

function Attachment({ fileUrl, name }: { fileUrl: string; name: string }) {
  const blob = useFileBlob(fileUrl);
  const url = useMemo(() => (blob.data ? URL.createObjectURL(blob.data) : null), [blob.data]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  if (!url) return <span className="text-xs opacity-70">{name}…</span>;
  const isImage = /\.(jpe?g|png|gif|webp)$/i.test(fileUrl);
  return isImage ? (
    <img src={url} alt={name} className="max-h-48 rounded-xl" />
  ) : (
    <a href={url} download={name} className="underline underline-offset-2">
      {name}
    </a>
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
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.data?.length]);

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

  const renderBody = (m: ChatMessage) =>
    m.file_url ? <Attachment fileUrl={m.file_url} name={m.text ?? "file"} /> : m.text;

  return (
    <>
      {header}
      <div className="flex flex-col gap-3">
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <Headphones size={16} />
          {ticket.data?.exists
            ? `${t("supportChat.ticket")} ${ticket.data.code ?? ""} · ${ticket.data.status ?? ""}`
            : t("supportChat.newTicket")}
          {ticket.data?.ai_typing && <span className="text-primary">{t("supportChat.typing")}</span>}
        </div>
        <div className="bg-surface flex max-h-[50vh] flex-col gap-2 overflow-y-auto rounded-2xl p-3">
          {!messages.data && !messages.isError && <Skeleton className="h-24 w-full" />}
          {messages.isError && (
            <p className="text-muted-foreground text-sm">{t("supportChat.empty")}</p>
          )}
          {messages.data?.length === 0 && (
            <p className="text-muted-foreground text-sm">{t("supportChat.empty")}</p>
          )}
          {messages.data?.map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                m.sender === "user"
                  ? "bg-primary text-primary-foreground self-end"
                  : "bg-input self-start"
              }`}
            >
              {renderBody(m)}
            </div>
          ))}
          <div ref={bottom} />
        </div>
        <div className="flex gap-2">
          <input
            ref={fileInput}
            type="file"
            className="hidden"
            onChange={(e) => {
              onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={upload.isPending}
            className="bg-input border-border disabled:opacity-40 rounded-2xl border px-3"
            aria-label={t("supportChat.attach")}
          >
            <Paperclip size={16} />
          </button>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder={t("supportChat.placeholder")}
            className="bg-input border-border flex-1 rounded-2xl border px-3 py-2"
          />
          <button
            type="button"
            onClick={submit}
            disabled={send.isPending || !text.trim()}
            className="bg-primary text-primary-foreground hover:bg-primary-hover disabled:opacity-40 rounded-2xl px-4"
          >
            <Send size={16} />
          </button>
        </div>
        {send.isError && (
          <p className="text-error text-sm">{getErrorMessage(send.error, t("supportChat.send"))}</p>
        )}
        {upload.isError && (
          <p className="text-error text-sm">{getErrorMessage(upload.error, t("supportChat.attach"))}</p>
        )}
      </div>
    </>
  );
}