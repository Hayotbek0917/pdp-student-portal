import { useState, useEffect, useRef, useMemo, type FormEvent } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  MotionConfig,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import {
  Search,
  Send,
  CheckCheck,
  MessageSquare,
  ArrowLeft,
  MoreVertical,
  X,
  Paperclip,
  FileText,
  Download,
  Pencil,
  Pin,
  PinOff,
  Check,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import choco from "../../../shared/assets/images/asd123.jpg";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { useQueryClient } from "@tanstack/react-query";
import { chatApi, type ChatMessageItem } from "../../../shared/api/chat.api";
import {
  useChatRoomsQuery,
  useEditChatMessageMutation,
  useSendChatMessageMutation,
  useTogglePinChatMessageMutation,
} from "../../../shared/api/queries/chat.queries";
import { queryKeys } from "../../../shared/api/queryKeys";
import { safeUrl } from "../../../shared/utils/safeUrl";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { openAuthenticatedWs } from "../../../shared/api/ws";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

interface Message {
  id: number;
  sender: "me" | "them";
  text: string;
  time: string;
  edited?: boolean;
  attachment?: {
    name: string;
    size: number;
    type: string;
    url: string;
  };
}

interface Chat {
  id: number;
  name: string;
  subtitle: string;
  time: string;
  date: string;
  avatar: string;
  unread: number;
  isRead: boolean;
  pinnedMessageId?: number | null;
  messages: Message[];
}

const CHATS: Chat[] = [];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPT_FILES =
  ".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.txt,.zip,image/jpeg,image/png,image/webp,image/gif,application/pdf";
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isImageAttachment(a?: Message["attachment"]) {
  return !!a && (a.type.startsWith("image/") || IMAGE_TYPES.includes(a.type));
}

function Shine() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/2 -translate-x-full -skew-x-12
                 bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                 transition-transform duration-[900ms] ease-out
                 motion-reduce:hidden group-hover:translate-x-[340%]"
    />
  );
}

function Avatar({
  src,
  name,
  className,
}: {
  src: string;
  name: string;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <span
      className={`flex items-center justify-center bg-gray-200 font-bold text-gray-500 dark:bg-gray-700 ${className}`}
    >
      {name.charAt(0)}
    </span>
  ) : (
    <img
      src={src || choco}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ring-1 ring-white/20 dark:ring-white/10
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_8px_rgba(0,0,0,0.18)]
                  ${className}`}
    />
  );
}

const ChatListSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="space-y-1 p-2">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-[16px] p-3">
          <Skeleton circle height={48} width={48} />
          <div className="flex-1">
            <Skeleton height={16} width="45%" className="mb-2" />
            <Skeleton height={12} width="70%" />
          </div>
        </div>
      ))}
    </div>
  </SkeletonTheme>
);

function ChatRow({
  chat,
  active,
  onClick,
}: {
  chat: Chat;
  active: boolean;
  onClick: () => void;
}) {
  const lastFromMe = chat.messages[chat.messages.length - 1]?.sender === "me";
  const hasUnread = chat.unread > 0;

  return (
    <motion.li layout>
      <motion.button
        type="button"
        onClick={onClick}
        whileTap={{ scale: 0.98 }}
        transition={SPRING}
        aria-current={active ? "true" : undefined}
        className="group relative flex w-full items-center gap-3 overflow-hidden rounded-[16px]
                   p-3 text-left transition-colors hover:bg-[var(--settings-bg)]
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
        >
          <Shine />
          <span className="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)] opacity-70" />
        </span>

        {active && (
          <motion.span
            layoutId="chat-active-bg"
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            className="absolute inset-0 rounded-[16px] border border-[#00b533]/20 bg-[#00b533]/10
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
          />
        )}

        <div className="relative z-20 shrink-0">
          <Avatar
            src={chat.avatar}
            name={chat.name}
            className="size-12 rounded-full"
          />
          <AnimatePresence>
            {hasUnread && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 25 }}
                className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full
                           border-2 border-[var(--settings-card)] bg-[#00b533]
                           text-[10px] font-bold tabular-nums text-white
                           shadow-[0_2px_8px_rgba(0,181,51,0.3)]"
              >
                {chat.unread}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="relative z-20 min-w-0 flex-1">
          <div className="mb-0.5 flex items-baseline justify-between gap-2">
            <h3
              className={`truncate text-sm ${hasUnread ? "font-bold" : "font-semibold"}`}
            >
              {chat.name}
            </h3>
            <span className="shrink-0 text-[11px] tabular-nums text-[var(--settings-text-muted)]">
              {chat.time}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <p
              className={`truncate text-xs ${hasUnread ? "font-medium" : "text-[var(--settings-text-muted)]"}`}
            >
              {chat.subtitle}
            </p>
            {lastFromMe && (
              <CheckCheck className="size-3.5 shrink-0 text-[#00b533]" />
            )}
          </div>
        </div>
      </motion.button>
    </motion.li>
  );
}

function MessageBubble({
  msg,
  grouped,
  isPinned,
  onPin,
  onEdit,
}: {
  msg: Message;
  grouped: boolean;
  isPinned: boolean;
  onPin: () => void;
  onEdit: (newText: string) => void;
}) {
  const { t } = useLazyTranslation("studentChat");
  const isMe = msg.sender === "me";
  const att = msg.attachment;
  const isImg = isImageAttachment(att);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(msg.text);

  const saveEdit = () => {
    const d = draft.trim();
    if (!d) return;
    onEdit(d);
    setEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 26 }}
      style={{ transformOrigin: isMe ? "bottom right" : "bottom left" }}
      className={`group/msg flex ${isMe ? "justify-end" : "justify-start"} ${grouped ? "-mt-1.5" : ""}`}
    >
      <div className="relative max-w-[85%] sm:max-w-[70%]">
        <div
          className={`absolute -top-3 z-30 flex items-center gap-1 rounded-full border border-[var(--settings-border)]
                      bg-[var(--settings-card)] px-1 py-0.5 shadow-sm opacity-0
                      transition-opacity group-hover/msg:opacity-100
                      ${isMe ? "-left-2" : "-right-2"}`}
        >
          <button
            type="button"
            onClick={onPin}
            aria-label={isPinned ? t("actions.unpin") : t("actions.pin")}
            className="rounded-full p-1 text-[var(--settings-text-muted)] hover:text-[#00b533]"
          >
            {isPinned ? (
              <PinOff className="size-3.5" />
            ) : (
              <Pin className="size-3.5" />
            )}
          </button>
          {isMe && !att && !editing && (
            <button
              type="button"
              onClick={() => {
                setDraft(msg.text);
                setEditing(true);
              }}
              aria-label={t("actions.edit")}
              className="rounded-full p-1 text-[var(--settings-text-muted)] hover:text-[#00b533]"
            >
              <Pencil className="size-3.5" />
            </button>
          )}
        </div>

        <div
          className={`rounded-[20px] px-4 py-2.5
                      ${
                        isMe
                          ? "rounded-br-[6px] bg-[#00b533] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.25)]"
                          : "rounded-bl-[6px] border border-[var(--settings-border)] bg-[var(--settings-bg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]"
                      } ${isPinned ? "ring-2 ring-[#00b533]/40" : ""}`}
        >
          {att && safeUrl(att.url) && (
            <div className={`${msg.text ? "mb-2" : "mb-0"}`}>
              {isImg ? (
                <a
                  href={safeUrl(att.url) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block overflow-hidden rounded-[12px] ring-1 ring-inset ring-white/20 dark:ring-white/10"
                >
                  <img
                    src={safeUrl(att.url) ?? undefined}
                    alt={att.name}
                    className="max-h-64 w-full object-cover"
                    loading="lazy"
                  />
                </a>
              ) : (
                <a
                  href={safeUrl(att.url) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={att.name}
                  className={`flex items-center gap-2.5 rounded-[12px] px-3 py-2 ring-1 ring-inset transition-colors
                              ${
                                isMe
                                  ? "bg-white/15 ring-white/20 hover:bg-white/20"
                                  : "bg-[var(--settings-card)] ring-[var(--settings-border)] hover:bg-[var(--settings-bg)]"
                              }`}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-[10px]
                                    ${isMe ? "bg-white/20 text-white" : "bg-[#00b533]/10 text-[#00b533]"}`}
                  >
                    <FileText className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold">
                      {att.name}
                    </span>
                    <span
                      className={`block text-[10px] tabular-nums ${isMe ? "text-white/75" : "text-[var(--settings-text-muted)]"}`}
                    >
                      {formatSize(att.size)}
                    </span>
                  </span>
                  <Download className="size-4 shrink-0 opacity-70" />
                </a>
              )}
            </div>
          )}

          {editing ? (
            <div className="flex items-end gap-2">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={1}
                autoFocus
                className="min-w-[160px] resize-none rounded-[10px] bg-black/10 px-2 py-1
                           text-sm text-white outline-none placeholder:text-white/60"
              />
              <button
                type="button"
                onClick={saveEdit}
                aria-label={t("save")}
                className="rounded-full bg-white/20 p-1.5 text-white hover:bg-white/30"
              >
                <Check className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label={t("cancel")}
                className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ) : (
            msg.text && (
              <p className="break-words text-sm leading-relaxed [overflow-wrap:anywhere]">
                {msg.text}
                {msg.edited && (
                  <span
                    className={`ml-1 text-[10px] ${isMe ? "text-white/70" : "text-[var(--settings-text-muted)]"}`}
                  >
                    {t("edited")}
                  </span>
                )}
              </p>
            )
          )}

          <div
            className={`mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums
                          ${isMe ? "text-white/75" : "text-[var(--settings-text-muted)]"}`}
          >
            {msg.time}
            {isMe && <CheckCheck className="size-3" />}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function ChatPage() {
  const { t, ready } = useLazyTranslation("studentChat");
  const reduce = useReducedMotion() ?? false;
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  const { data: apiRooms, isLoading } = useChatRoomsQuery();
  const sendMsgMutation = useSendChatMessageMutation();
  const editMsgMutation = useEditChatMessageMutation();
  const pinMsgMutation = useTogglePinChatMessageMutation();
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [chats, setChats] = useState<Chat[]>(CHATS);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [attachedPreviewUrl, setAttachedPreviewUrl] = useState<string | null>(
    null,
  );
  const [fileError, setFileError] = useState<string | null>(null);
  const createdObjectUrlsRef = useRef<string[]>([]);
  const previewUrlRef = useRef<string | null>(null);
  const roomIdMapRef = useRef<Record<number, string>>({});
  const msgIdMapRef = useRef<Record<number, string>>({});
  const wsRef = useRef<WebSocket | null>(null);

  const hashId = (uuid: string): number => {
    let h = 0;
    for (let i = 0; i < uuid.length; i++) {
      h = (h * 31 + uuid.charCodeAt(i)) | 0;
    }
    return Math.abs(h) || 1;
  };

  useEffect(() => {
    const urls = createdObjectUrlsRef.current;
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!apiRooms) return;
    const mapped: Chat[] = apiRooms.map((r) => {
      const nid = hashId(r.id);
      roomIdMapRef.current[nid] = r.id;
      return {
        id: nid,
        name: r.name,
        subtitle: r.subtitle,
        time: r.time,
        date: r.date,
        avatar: r.avatar || choco,
        unread: r.unread,
        isRead: r.isRead,
        pinnedMessageId: null,
        messages: [],
      };
    });
    setChats((prev) =>
      mapped.map((m) => {
        const existing = prev.find((c) => c.id === m.id);
        return existing ? { ...m, messages: existing.messages, pinnedMessageId: existing.pinnedMessageId } : m;
      }),
    );
  }, [apiRooms]);

  useEffect(() => {
    if (!activeChatId) return;
    const realRoomId = roomIdMapRef.current[activeChatId];
    if (!realRoomId) return;

    let cancelled = false;
    qc.fetchQuery({
      queryKey: queryKeys.chat.messages(realRoomId, 200, userKey),
      queryFn: () => chatApi.getMessages(realRoomId),
    })
      .then((msgs) => {
        if (cancelled) return;
        let pinnedNumId: number | null = null;
        const mapped: Message[] = msgs.map((m) => {
          const mid = hashId(m.id);
          msgIdMapRef.current[mid] = m.id;
          if (m.is_pinned) pinnedNumId = mid;
          return {
            id: mid,
            sender: m.sender,
            text: m.text,
            time: m.time,
            edited: Boolean(m.edited_at),
            attachment: m.attachment
              ? {
                  name: m.attachment.name,
                  size: m.attachment.size,
                  type: m.attachment.type,
                  url: m.attachment.url,
                }
              : undefined,
          };
        });
        setChats((prev) =>
          prev.map((c) =>
            c.id === activeChatId
              ? { ...c, messages: mapped, pinnedMessageId: pinnedNumId }
              : c,
          ),
        );
      })
      .catch(() => {});

    const ws = openAuthenticatedWs(`/ws/chat/${realRoomId}/`);
    wsRef.current = ws;
    if (ws) {
      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data);
          if (data.type === "message.new" && data.message) {
            const m = data.message;
            const mid = hashId(m.id);
            msgIdMapRef.current[mid] = m.id;
            const incoming: Message = {
              id: mid,
              sender: m.sender,
              text: m.text,
              time: m.time,
              edited: Boolean(m.edited_at),
              attachment: m.attachment
                ? {
                    name: m.attachment.name,
                    size: m.attachment.size,
                    type: m.attachment.type,
                    url: m.attachment.url,
                  }
                : undefined,
            };
            qc.setQueryData<ChatMessageItem[]>(
              queryKeys.chat.messages(realRoomId, 200, userKey),
              (prev) =>
                prev && !prev.some((x) => x.id === m.id) ? [...prev, m] : prev,
            );
            setChats((prev) =>
              prev.map((c) =>
                c.id === activeChatId && !c.messages.some((x) => x.id === mid)
                  ? {
                      ...c,
                      messages: [...c.messages, incoming],
                      subtitle: incoming.text || c.subtitle,
                      time: incoming.time,
                    }
                  : c,
              ),
            );
          } else if (data.type === "message.edit" && data.message) {
            const mid = hashId(data.message.id);
            setChats((prev) =>
              prev.map((c) =>
                c.id === activeChatId
                  ? {
                      ...c,
                      messages: c.messages.map((x) =>
                        x.id === mid
                          ? { ...x, text: data.message.text, edited: true }
                          : x,
                      ),
                    }
                  : c,
              ),
            );
          } else if (data.type === "message.pin") {
            const mid = hashId(data.message_id);
            setChats((prev) =>
              prev.map((c) =>
                c.id === activeChatId
                  ? {
                      ...c,
                      pinnedMessageId: data.is_pinned ? mid : null,
                    }
                  : c,
              ),
            );
          }
        } catch {
          // Ignore malformed frame.
        }
      };
    }

    return () => {
      cancelled = true;
      ws?.close();
      wsRef.current = null;
    };
  }, [activeChatId, qc, userKey]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "end",
    });
  }, [activeChatId, chats, reduce]);

  const filteredChats = useMemo(
    () =>
      chats.filter((c) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [chats, searchQuery],
  );

  const activeChat = chats.find((c) => c.id === activeChatId);
  const totalUnread = chats.reduce((n, c) => n + c.unread, 0);
  const canSend = newMessage.trim().length > 0 || attachedFile !== null;

  const openChat = (id: number) => {
    setActiveChatId(id);
    setChats((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unread: 0, isRead: true } : c)),
    );
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setFileError(null);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setAttachedPreviewUrl(null);
    if (!file) {
      setAttachedFile(null);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setFileError(t("fileTooLarge"));
      setAttachedFile(null);
      e.target.value = "";
      return;
    }
    const okType =
      (IMAGE_TYPES.includes(file.type) ||
        ["application/pdf", "text/plain", "application/zip"].includes(
          file.type,
        ) ||
        /\.(jpe?g|png|webp|gif|pdf|docx?|txt|zip)$/i.test(file.name)) &&
      file.type !== "image/svg+xml" &&
      !/\.svg$/i.test(file.name);
    if (!okType) {
      setFileError(t("fileTypeUnsupported"));
      setAttachedFile(null);
      e.target.value = "";
      return;
    }
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      previewUrlRef.current = url;
      setAttachedPreviewUrl(url);
    }
    setAttachedFile(file);
  };

  const clearAttachment = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setAttachedPreviewUrl(null);
    setAttachedFile(null);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSend || !activeChat) return;

    const realRoomId = activeChatId ? roomIdMapRef.current[activeChatId] : undefined;
    const textToSend = newMessage;
    const fileToSend = attachedFile;

    if (realRoomId) {
      setNewMessage("");
      clearAttachment();
      try {
        const sent = await sendMsgMutation.mutateAsync({
          roomId: realRoomId,
          payload: {
            text: textToSend,
            attachment: fileToSend,
          },
        });
        const mid = hashId(sent.id);
        msgIdMapRef.current[mid] = sent.id;
        setChats((prev) =>
          prev.map((c) =>
            c.id === activeChatId && !c.messages.some((x) => x.id === mid)
              ? {
                  ...c,
                  messages: [
                    ...c.messages,
                    {
                      id: mid,
                      sender: "me",
                      text: sent.text,
                      time: sent.time,
                      attachment: sent.attachment
                        ? {
                            name: sent.attachment.name,
                            size: sent.attachment.size,
                            type: sent.attachment.type,
                            url: sent.attachment.url,
                          }
                        : undefined,
                    },
                  ],
                  subtitle: sent.attachment
                    ? `📎 ${sent.attachment.name}`
                    : sent.text || c.subtitle,
                  time: sent.time,
                }
              : c,
          ),
        );
      } catch {
        // Keep UI responsive.
      }
      return;
    }

    const attachmentUrl = attachedFile
      ? URL.createObjectURL(attachedFile)
      : undefined;
    if (attachmentUrl) {
      createdObjectUrlsRef.current.push(attachmentUrl);
    }

    const newMsg: Message = {
      id: Date.now(),
      sender: "me",
      text: newMessage,
      attachment:
        attachedFile && attachmentUrl
          ? {
              name: attachedFile.name,
              size: attachedFile.size,
              type: attachedFile.type,
              url: attachmentUrl,
            }
          : undefined,
      time: new Date().toLocaleTimeString("uz-UZ", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChatId
          ? {
              ...c,
              messages: [...c.messages, newMsg],
              subtitle: attachedFile
                ? `📎 ${attachedFile.name}`
                : newMessage.trim() || c.subtitle,
              time: t("justNow"),
            }
          : c,
      ),
    );
    setNewMessage("");
    clearAttachment();
  };

  const togglePin = async (chatId: number, msgId: number) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              pinnedMessageId: c.pinnedMessageId === msgId ? null : msgId,
            }
          : c,
      ),
    );
    const realMsgId = msgIdMapRef.current[msgId];
    if (realMsgId) {
      try {
        await pinMsgMutation.mutateAsync(realMsgId);
      } catch {
        // Ignore transient failure.
      }
    }
  };

  const editMessage = async (chatId: number, msgId: number, newText: string) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === msgId ? { ...m, text: newText, edited: true } : m,
              ),
              subtitle:
                c.messages[c.messages.length - 1]?.id === msgId
                  ? newText
                  : c.subtitle,
            }
          : c,
      ),
    );
    const realMsgId = msgIdMapRef.current[msgId];
    if (realMsgId) {
      try {
        await editMsgMutation.mutateAsync({ messageId: realMsgId, text: newText });
      } catch {
        // Ignore transient failure.
      }
    }
  };

  const pinnedMsg = activeChat?.messages.find(
    (m) => m.id === activeChat.pinnedMessageId,
  );

  if (!ready) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-[var(--settings-bg)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[#00b533]" />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-[calc(100vh-4rem)] w-full bg-[var(--settings-bg)] p-2 text-[var(--settings-text)] transition-colors duration-300 supports-[height:100dvh]:h-[calc(100dvh-4rem)] sm:p-4 md:p-6">
        <div className="mx-auto flex w-full max-w-[1900px] overflow-hidden rounded-[28px] border border-[var(--settings-border)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] bg-[var(--settings-card)] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_40px_-12px_rgba(0,0,0,0.28)] relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px z-30 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />

          <aside
            className={`min-w-0 flex-col md:w-80 md:shrink-0 md:border-r md:border-[var(--settings-border)] lg:w-96 w-full ${activeChatId ? "hidden md:flex" : "flex"}`}
          >
            <div className="px-3 pb-3 pt-4 sm:px-4 sm:pt-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                  {t("title")}
                </h1>
                {totalUnread > 0 && (
                  <span className="rounded-full bg-[#00b533]/10 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#00b533] ring-1 ring-inset ring-[#00b533]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
                    <NumberFlow value={totalUnread} /> {t("newBadge")}
                  </span>
                )}
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[var(--settings-text-muted)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  aria-label={t("searchAria")}
                  className="w-full rounded-[14px] border border-[var(--settings-border)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)] bg-[var(--settings-bg)] py-3 pl-10 pr-10 text-base outline-none transition-all focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/15 sm:text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label={t("clearSearch")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-[10px] p-1.5 text-[var(--settings-text-muted)] hover:bg-[var(--settings-bg)]"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
              {isLoading ? (
                <ChatListSkeleton />
              ) : filteredChats.length === 0 ? (
                <div className="px-4 py-12 text-center text-sm text-[var(--settings-text-muted)]">
                  {t("emptySearch")}
                </div>
              ) : (
                <ul className="space-y-1">
                  {filteredChats.map((chat) => (
                    <ChatRow
                      key={chat.id}
                      chat={chat}
                      active={activeChatId === chat.id}
                      onClick={() => openChat(chat.id)}
                    />
                  ))}
                </ul>
              )}
            </div>
          </aside>

          <section
            className={`relative min-w-0 flex-1 flex-col overflow-hidden bg-[var(--settings-bg)]/40 ${!activeChatId ? "hidden md:flex" : "flex"}`}
          >
            <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-[#00b533]/10 blur-[64px]" />

            {!activeChat ? (
              <div className="relative flex flex-1 flex-col items-center justify-center p-8 text-center text-[var(--settings-text-muted)]">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 22 }}
                  className="mb-4"
                >
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="flex size-20 items-center justify-center rounded-full border border-[#00b533]/30 bg-[var(--settings-bg)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_14px_rgba(0,0,0,0.18)]"
                  >
                    <MessageSquare className="size-9 text-[#00b533]" />
                  </motion.div>
                </motion.div>
                <h2 className="mb-1 text-lg font-bold tracking-[-0.01em] text-[var(--settings-text)]">
                  {t("emptyStateTitle")}
                </h2>
                <p className="max-w-sm text-sm">{t("emptyStateDesc")}</p>
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeChat.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="relative flex min-h-0 flex-1 flex-col"
                >
                  <header className="flex items-center justify-between gap-3 border-b border-[var(--settings-border)] px-3 py-3 sm:px-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        transition={SPRING}
                        onClick={() => setActiveChatId(null)}
                        aria-label={t("backToList")}
                        className="rounded-[12px] p-2 hover:bg-[var(--settings-bg)] md:hidden"
                      >
                        <ArrowLeft className="size-5" />
                      </motion.button>
                      <Avatar
                        src={activeChat.avatar}
                        name={activeChat.name}
                        className="size-11 shrink-0 rounded-full"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold tracking-[-0.01em] sm:text-base">
                          {activeChat.name}
                        </h3>
                        <p className="flex items-center gap-1.5 text-xs text-[#00b533]">
                          <span className="size-1.5 animate-pulse rounded-full bg-[#00b533] shadow-[0_0_6px_#00b533] motion-reduce:animate-none" />
                          {t("online")}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={t("more")}
                      className="rounded-[12px] p-2 text-[var(--settings-text-muted)] hover:bg-[var(--settings-bg)]"
                    >
                      <MoreVertical className="size-5" />
                    </button>
                  </header>

                  <AnimatePresence>
                    {pinnedMsg && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-b border-[var(--settings-border)]"
                      >
                        <div className="flex items-center gap-2 px-4 py-2 sm:px-5">
                          <Pin className="size-4 shrink-0 text-[#00b533]" />
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#00b533]">
                              {t("pin")}
                            </p>
                            <p className="truncate text-xs text-[var(--settings-text-muted)]">
                              {pinnedMsg.text ||
                                pinnedMsg.attachment?.name ||
                                t("attachment")}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              activeChat &&
                              togglePin(activeChat.id, pinnedMsg.id)
                            }
                            aria-label={t("unpin")}
                            className="rounded-[8px] p-1 text-[var(--settings-text-muted)] hover:text-[#00b533]"
                          >
                            <PinOff className="size-4" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
                    {activeChat.messages.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-center text-sm text-[var(--settings-text-muted)]">
                        {t("noMessages")}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <AnimatePresence initial={false}>
                          {activeChat.messages.map((msg, i) => (
                            <MessageBubble
                              key={msg.id}
                              msg={msg}
                              grouped={
                                activeChat.messages[i - 1]?.sender ===
                                msg.sender
                              }
                              isPinned={activeChat.pinnedMessageId === msg.id}
                              onPin={() => togglePin(activeChat.id, msg.id)}
                              onEdit={(text) =>
                                editMessage(activeChat.id, msg.id, text)
                              }
                            />
                          ))}
                        </AnimatePresence>
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </div>

                  <div className="border-t border-[var(--settings-border)] px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
                    {attachedFile && (
                      <div className="mb-2 flex items-center gap-2 rounded-[12px] border border-[var(--settings-border)] bg-[var(--settings-bg)] px-3 py-2 text-xs">
                        {attachedFile.type.startsWith("image/") &&
                        attachedPreviewUrl ? (
                          <img
                            src={attachedPreviewUrl}
                            alt=""
                            className="size-10 shrink-0 rounded-[8px] object-cover ring-1 ring-white/10"
                          />
                        ) : (
                          <Paperclip className="size-3.5 shrink-0 text-[#00b533]" />
                        )}
                        <span className="min-w-0 flex-1 truncate font-medium">
                          {attachedFile.name}
                        </span>
                        <span className="shrink-0 tabular-nums text-[var(--settings-text-muted)]">
                          {formatSize(attachedFile.size)}
                        </span>
                        <button
                          type="button"
                          onClick={clearAttachment}
                          aria-label={t("removeFile")}
                          className="rounded-[8px] p-1 text-[var(--settings-text-muted)] hover:bg-[var(--settings-card)] hover:text-red-500"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    )}

                    {fileError && (
                      <p className="mb-2 text-xs font-medium text-red-500">
                        {fileError}
                      </p>
                    )}

                    <form
                      onSubmit={handleSendMessage}
                      className="group relative flex items-center gap-2 overflow-hidden rounded-[18px] border border-[var(--settings-border)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)] bg-[var(--settings-bg)] p-1.5 transition-all focus-within:border-[#00b533] focus-within:ring-2 focus-within:ring-[#00b533]/20"
                    >
                      <Shine />
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={ACCEPT_FILES}
                        onChange={handleFileChange}
                        className="sr-only"
                        aria-label={t("attachFile")}
                      />

                      <input
                        ref={inputRef}
                        type="text"
                        autoComplete="off"
                        placeholder={t("messagePlaceholder")}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        aria-label={t("messageAria")}
                        className="relative z-20 min-w-0 flex-1 bg-transparent px-3 py-2 text-base outline-none placeholder:text-[var(--settings-text-muted)] sm:text-sm"
                      />

                      <motion.button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        whileTap={{ scale: 0.88 }}
                        transition={SPRING}
                        aria-label={t("attachFile")}
                        className="relative z-20 inline-flex size-10 shrink-0 items-center justify-center rounded-[12px] text-[var(--settings-text-muted)] transition-colors hover:bg-[var(--settings-bg)] hover:text-[#00b533] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40"
                      >
                        <Paperclip className="size-4" />
                      </motion.button>

                      <motion.button
                        type="submit"
                        disabled={!canSend}
                        animate={{ scale: canSend ? 1 : 0.9 }}
                        whileTap={canSend ? { scale: 0.88 } : undefined}
                        transition={SPRING}
                        aria-label={t("send")}
                        className="relative z-20 inline-flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#00b533] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.28)] transition-colors hover:bg-[#00992b] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Send className="size-4" />
                      </motion.button>
                    </form>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </section>
        </div>
      </div>
    </MotionConfig>
  );
}
