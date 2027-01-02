// src/pages/teacher/TeacherNotification.tsx
import {
  memo,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  Search,
  Send,
  Paperclip,
  Pencil,
  Pin,
  Check,
  X,
  FileText,
  Image as ImageIcon,
  ChevronDown,
  MessageSquarePlus,
  Loader2,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  chatApi,
  type ChatMessageItem,
  type ChatRoomItem,
} from "../../../shared/api/chat.api";
import {
  useChatRoomsQuery,
  useCreateDirectRoomMutation,
  useEditChatMessageMutation,
  useSendChatMessageMutation,
  useTogglePinChatMessageMutation,
} from "../../../shared/api/queries/chat.queries";
import {
  useTeacherGroupDetailQuery,
  useTeacherGroups,
} from "../../../features/teacher-dashboard/models/teacherDashboard.queries";
import { queryKeys } from "../../../shared/api/queryKeys";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { safeUrl } from "../../../shared/utils/safeUrl";
import { openAuthenticatedWs } from "../../../shared/api/ws";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

type Attachment = {
  name: string;
  size: number;
  type: string;
  url: string;
  isImage: boolean;
};

type Message = {
  id: string;
  sender: "me" | "them";
  author: string;
  time: string;
  text: string;
  attachment?: Attachment;
  pinned?: boolean;
};

type Chat = {
  id: string;
  name: string;
  avatar: string;
  initial: string;
  online?: boolean;
  unread?: number;
  time: string;
  preview: string;
  messages: Message[];
};

const initialChats: Chat[] = [];

const ChatListItem = memo(function ChatListItem({
  chat,
  active,
  onSelect,
  reduce,
}: {
  chat: Chat;
  active: boolean;
  onSelect: () => void;
  reduce: boolean;
}) {
  return (
    <motion.button
      type="button"
      variants={itemVariants}
      onClick={onSelect}
      className={`pdp-focus group relative flex w-full items-center gap-3 rounded-xl border
                  px-4 py-3 text-left transition-colors duration-200
                  ${
                    reduce
                      ? ""
                      : active
                        ? ""
                        : "hover:border-[var(--pdp-card-hover-br)]"
                  }`}
      style={
        active
          ? {
              backgroundColor: "rgba(34,197,94,0.08)",
              borderColor: "#22c55e",
            }
          : {
              backgroundColor: "transparent",
              borderColor: "transparent",
            }
      }
    >
      <span
        className="relative grid size-12 shrink-0 place-items-center rounded-full border text-sm font-bold"
        style={{
          backgroundColor: "rgba(34,197,94,0.12)",
          borderColor: "rgba(34,197,94,0.3)",
          color: "#4ade80",
        }}
      >
        {chat.initial}
        {chat.unread ? (
          <span
            className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full
                       bg-[#22c55e] text-[11px] font-bold text-[#06210f]"
          >
            {chat.unread}
          </span>
        ) : null}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p
            className="truncate text-sm font-semibold"
            style={{ color: "var(--foreground)" }}
          >
            {chat.name}
          </p>
          <span
            className="shrink-0 text-xs"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            {chat.time}
          </span>
        </div>
        <p
          className="mt-1 truncate text-sm"
          style={{ color: "var(--pdp-stat-fg-muted)" }}
        >
          {chat.preview}
        </p>
      </div>
    </motion.button>
  );
});

const AttachmentPreview = ({ att }: { att: Attachment }) => {
  const href = safeUrl(att.url);
  if (!href) return null;
  if (att.isImage) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 block overflow-hidden rounded-xl border"
        style={{ borderColor: "var(--pdp-card-border)" }}
      >
        <img
          src={href}
          alt={att.name}
          className="max-h-64 w-full object-cover"
        />
        <span
          className="flex items-center gap-2 px-3 py-2 text-xs"
          style={{ color: "var(--pdp-stat-fg-muted)" }}
        >
          <ImageIcon className="size-4" />
          {att.name} • {(att.size / 1024).toFixed(2)} KB
        </span>
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      download={att.name}
      className="mt-2 flex items-center gap-2.5 rounded-xl border px-3 py-2.5
                 text-sm transition-colors hover:bg-[var(--pdp-nav-hover-bg)]"
      style={{
        backgroundColor: "var(--pdp-card-bg)",
        borderColor: "var(--pdp-card-border)",
        color: "var(--foreground)",
      }}
    >
      <FileText className="size-5 shrink-0 text-[#4ade80]" />
      <span className="truncate">{att.name}</span>
      <span
        className="ml-auto shrink-0 text-xs"
        style={{ color: "var(--pdp-stat-fg-muted)" }}
      >
        {(att.size / 1024).toFixed(2)} KB
      </span>
    </a>
  );
};

const MessageBubble = memo(function MessageBubble({
  msg,
  onEdit,
  onPin,
}: {
  msg: Message;
  onEdit: (id: string, text: string) => void;
  onPin: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(msg.text);

  const isMe = msg.sender === "me";

  const saveEdit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== msg.text) onEdit(msg.id, trimmed);
    setEditing(false);
  };

  return (
    <div className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
      <div className="mb-1.5 flex items-center gap-2 text-xs">
        <span style={{ color: "var(--pdp-stat-fg-muted)" }}>
          {msg.author} • {msg.time}
        </span>
        {msg.pinned && (
          <span className="inline-flex items-center gap-1 text-[#4ade80]">
            <Pin className="size-3.5" /> Pin
          </span>
        )}
      </div>

      <div
        className={`group relative max-w-[85%] rounded-2xl border px-4 py-3
                    text-sm leading-relaxed`}
        style={
          isMe
            ? {
                backgroundColor: "rgba(34,197,94,0.12)",
                borderColor: "rgba(34,197,94,0.35)",
                color: "var(--foreground)",
              }
            : {
                backgroundColor: "var(--pdp-stat-bg)",
                borderColor: "var(--pdp-card-border)",
                color: "var(--foreground)",
              }
        }
      >
        {editing ? (
          <div className="flex flex-col gap-2.5">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-lg border bg-transparent px-3 py-2
                         text-sm outline-none"
              style={{ borderColor: "var(--pdp-card-border)" }}
            />
            <div className="flex items-center gap-2 self-end">
              <button
                type="button"
                onClick={saveEdit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#22c55e] px-3 py-1.5
                           text-xs font-semibold text-[#06210f]"
              >
                <Check className="size-4" /> Saqlash
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(msg.text);
                  setEditing(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5
                           text-xs font-semibold"
                style={{
                  borderColor: "var(--pdp-card-border)",
                  color: "var(--pdp-stat-fg-muted)",
                }}
              >
                <X className="size-4" /> Bekor
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="whitespace-pre-wrap break-words">{msg.text}</p>
            {msg.attachment && <AttachmentPreview att={msg.attachment} />}

            {/* Action buttons on hover */}
            <div
              className="absolute -top-3 right-2 hidden items-center gap-1 rounded-full border
                         px-2 py-1 shadow-sm group-hover:flex"
              style={{
                backgroundColor: "var(--pdp-card-bg)",
                borderColor: "var(--pdp-card-border)",
              }}
            >
              {msg.sender === "me" && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  title="Tahrirlash"
                  className="grid size-7 place-items-center rounded-full hover:bg-[var(--pdp-nav-hover-bg)]"
                  style={{ color: "var(--pdp-stat-fg-muted)" }}
                >
                  <Pencil className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onPin(msg.id)}
                title="Pin qilish"
                className="grid size-7 place-items-center rounded-full hover:bg-[var(--pdp-nav-hover-bg)]"
                style={{
                  color: msg.pinned ? "#4ade80" : "var(--pdp-stat-fg-muted)",
                }}
              >
                <Pin className="size-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
});

const TeacherNotification = () => {
  const reduce = useReducedMotion() ?? false;
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  const { data: apiRooms } = useChatRoomsQuery();
  const { data: teacherGroups = [], isLoading: groupsLoading } =
    useTeacherGroups();
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const effectiveGroupId =
    selectedGroupId !== null &&
    teacherGroups.some((g) => g.id === selectedGroupId)
      ? selectedGroupId
      : (teacherGroups[0]?.id ?? null);
  const { data: groupDetail, isLoading: studentsLoading } =
    useTeacherGroupDetailQuery(effectiveGroupId);
  const groupStudents = groupDetail?.students ?? [];
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const effectiveStudentId =
    selectedStudentId && groupStudents.some((s) => s.id === selectedStudentId)
      ? selectedStudentId
      : (groupStudents[0]?.id ?? "");
  const [directChatError, setDirectChatError] = useState<string | null>(null);
  const createDirectRoomMutation = useCreateDirectRoomMutation();
  const sendMsgMutation = useSendChatMessageMutation();
  const editMsgMutation = useEditChatMessageMutation();
  const pinMsgMutation = useTogglePinChatMessageMutation();
  const [chats, setChats] = useState<Chat[]>(initialChats);
  const [activeId, setActiveId] = useState<string>("");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [pendingFile, setPendingFile] = useState<Attachment | null>(null);
  const [pendingRawFile, setPendingRawFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);
  const createdUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const [syncedRooms, setSyncedRooms] = useState(apiRooms);
  if (apiRooms && apiRooms !== syncedRooms) {
    setSyncedRooms(apiRooms);
    const mapped: Chat[] = apiRooms.map((r) => ({
      id: r.id,
      name: r.name,
      avatar: r.name.slice(0, 2).toUpperCase(),
      initial: r.name.slice(0, 2).toUpperCase(),
      online: r.is_online,
      unread: r.unread,
      time: r.time,
      preview: r.subtitle,
      messages: [],
    }));
    setChats((prev) =>
      mapped.map((m) => {
        const existing = prev.find((c) => c.id === m.id);
        return existing ? { ...m, messages: existing.messages } : m;
      }),
    );
    setActiveId((prev) =>
      prev && mapped.some((c) => c.id === prev) ? prev : (mapped[0]?.id ?? ""),
    );
  }

  const isUuid = /^[0-9a-f-]{36}$/i.test(activeId);

  useEffect(() => {
    if (!isUuid) return;
    let cancelled = false;
    qc.fetchQuery({
      queryKey: queryKeys.chat.messages(activeId, 200, userKey),
      queryFn: () => chatApi.getMessages(activeId),
    })
      .then((msgs) => {
        if (cancelled) return;
        const mapped: Message[] = msgs.map((m) => ({
          id: m.id,
          sender: m.sender,
          author: m.sender_name,
          time: m.time,
          text: m.text,
          pinned: m.is_pinned,
          attachment: m.attachment
            ? {
                name: m.attachment.name,
                size: m.attachment.size,
                type: m.attachment.type,
                url: m.attachment.url,
                isImage: m.attachment.is_image,
              }
            : undefined,
        }));
        setChats((prev) =>
          prev.map((c) =>
            c.id === activeId ? { ...c, unread: 0, messages: mapped } : c,
          ),
        );
      })
      .catch(() => {});

    const ws = openAuthenticatedWs(`/ws/chat/${activeId}/`);
    if (ws) {
      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data);
          if (data.type === "message.new" && data.message) {
            const m = data.message;
            const incoming: Message = {
              id: m.id,
              sender: m.sender,
              author: m.sender_name,
              time: m.time,
              text: m.text,
              pinned: m.is_pinned,
              attachment: m.attachment
                ? {
                    name: m.attachment.name,
                    size: m.attachment.size,
                    type: m.attachment.type,
                    url: m.attachment.url,
                    isImage: m.attachment.is_image,
                  }
                : undefined,
            };
            qc.setQueryData<ChatMessageItem[]>(
              queryKeys.chat.messages(activeId, 200, userKey),
              (prev) =>
                prev && !prev.some((x) => x.id === m.id) ? [...prev, m] : prev,
            );
            setChats((prev) =>
              prev.map((c) =>
                c.id === activeId && !c.messages.some((x) => x.id === m.id)
                  ? {
                      ...c,
                      messages: [...c.messages, incoming],
                      preview: incoming.text,
                      time: incoming.time,
                    }
                  : c,
              ),
            );
          } else if (data.type === "message.edit" && data.message) {
            setChats((prev) =>
              prev.map((c) =>
                c.id === activeId
                  ? {
                      ...c,
                      messages: c.messages.map((x) =>
                        x.id === data.message.id
                          ? { ...x, text: data.message.text }
                          : x,
                      ),
                    }
                  : c,
              ),
            );
          } else if (data.type === "message.pin") {
            setChats((prev) =>
              prev.map((c) =>
                c.id === activeId
                  ? {
                      ...c,
                      messages: c.messages.map((x) =>
                        x.id === data.message_id
                          ? { ...x, pinned: Boolean(data.is_pinned) }
                          : x,
                      ),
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
    };
  }, [activeId, isUuid, qc, userKey]);

  const activeChat = chats.find((c) => c.id === activeId) ?? chats[0] ?? null;
  const totalUnread = chats.reduce((n, c) => n + (c.unread ?? 0), 0);

  const filteredChats = chats.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()),
  );

  const updateChat = (id: string, updater: (c: Chat) => Chat) => {
    setChats((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
  };

  const handleStartDirectChat = async () => {
    const student = groupStudents.find((s) => s.id === effectiveStudentId);
    if (!student) return;
    setDirectChatError(null);
    try {
      const room = await createDirectRoomMutation.mutateAsync(student.id);
      const initial =
        student.initials?.slice(0, 2).toUpperCase() ||
        student.full_name.slice(0, 2).toUpperCase();
      const newChatItem: Chat = {
        id: room.id,
        name: student.full_name,
        avatar: initial,
        initial,
        online: false,
        unread: 0,
        time: "",
        preview: "Suhbatni boshlang",
        messages: [],
      };
      setChats((prev) =>
        prev.some((c) => c.id === room.id) ? prev : [newChatItem, ...prev],
      );
      qc.setQueryData<ChatRoomItem[]>(
        queryKeys.chat.rooms("", userKey),
        (prev) => {
          if (!prev) return prev;
          if (prev.some((r) => r.id === room.id)) return prev;
          return [
            {
              id: room.id,
              name: student.full_name,
              room_type: room.room_type || "direct",
              subtitle: "Suhbatni boshlang",
              time: "",
              date: "",
              avatar: "",
              unread: 0,
              isRead: true,
              is_online: false,
            },
            ...prev,
          ];
        },
      );
      setActiveId(room.id);
      setSearch("");
      setTimeout(() => messageInputRef.current?.focus(), 0);
    } catch (err) {
      const data = (
        err as {
          response?: {
            data?: { error?: { message?: string }; detail?: string };
          };
        }
      )?.response?.data;
      const msg =
        data?.error?.message ??
        data?.detail ??
        "O'quvchi bilan suhbatni ochib bo'lmadi.";
      setDirectChatError(msg);
    }
  };

  const clearAttachment = () => {
    setPendingFile(null);
    setPendingRawFile(null);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setFileError("Fayl hajmi 5 MB dan oshmasligi kerak!");
      e.target.value = "";
      return;
    }

    const allowedImageTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    const allowedExt = /\.(jpe?g|png|webp|gif|pdf|txt|doc|docx|zip)$/i;
    const isSafeType =
      file.type !== "image/svg+xml" &&
      !/\.svg$/i.test(file.name) &&
      (allowedImageTypes.includes(file.type) ||
        ["application/pdf", "text/plain", "application/zip"].includes(
          file.type,
        ) ||
        allowedExt.test(file.name));
    if (!isSafeType) {
      setFileError(
        "Qo'llab-quvvatlanmaydigan fayl turi! (JPG, PNG, WEBP, GIF, PDF, TXT, DOC, DOCX, ZIP)",
      );
      e.target.value = "";
      return;
    }

    setFileError(null);
    const url = URL.createObjectURL(file);
    createdUrlsRef.current.push(url);
    setPendingRawFile(file);
    setPendingFile({
      name: file.name,
      size: file.size,
      type: file.type,
      url,
      isImage: allowedImageTypes.includes(file.type),
    });
    e.target.value = "";
  };

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text && !pendingFile) return;

    if (isUuid) {
      const fileToSend = pendingRawFile;
      setDraft("");
      setPendingFile(null);
      setPendingRawFile(null);
      setFileError(null);
      try {
        const sent = await sendMsgMutation.mutateAsync({
          roomId: activeId,
          payload: {
            text,
            attachment: fileToSend,
          },
        });
        updateChat(activeId, (c) =>
          c.messages.some((x) => x.id === sent.id)
            ? c
            : {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: sent.id,
                    sender: "me",
                    author: sent.sender_name,
                    time: sent.time,
                    text: sent.text,
                    attachment: sent.attachment
                      ? {
                          name: sent.attachment.name,
                          size: sent.attachment.size,
                          type: sent.attachment.type,
                          url: sent.attachment.url,
                          isImage: sent.attachment.is_image,
                        }
                      : undefined,
                  },
                ],
                preview: sent.text || "Fayl yuborildi",
                time: sent.time,
              },
        );
      } catch {
        // Ignore transient failure.
      }
      return;
    }

    const newMsg: Message = {
      id: `m-${Date.now()}`,
      sender: "me",
      author: "",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      text: text || (pendingFile ? "Fayl yuborildi" : ""),
      attachment: pendingFile ?? undefined,
    };

    updateChat(activeId, (c) => ({
      ...c,
      messages: [...c.messages, newMsg],
      preview: newMsg.text,
      time: newMsg.time,
    }));

    setDraft("");
    setPendingFile(null);
    setPendingRawFile(null);
    setFileError(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const editMessage = async (msgId: string, text: string) => {
    updateChat(activeId, (c) => ({
      ...c,
      messages: c.messages.map((m) => (m.id === msgId ? { ...m, text } : m)),
    }));
    if (/^[0-9a-f-]{36}$/i.test(msgId)) {
      try {
        await editMsgMutation.mutateAsync({ messageId: msgId, text });
      } catch {
        // Ignore.
      }
    }
  };

  const togglePin = async (msgId: string) => {
    updateChat(activeId, (c) => ({
      ...c,
      messages: c.messages.map((m) =>
        m.id === msgId ? { ...m, pinned: !m.pinned } : m,
      ),
    }));
    if (/^[0-9a-f-]{36}$/i.test(msgId)) {
      try {
        await pinMsgMutation.mutateAsync(msgId);
      } catch {
        // Ignore.
      }
    }
  };

  const pinnedMessage = activeChat?.messages.find((m) => m.pinned);

  return (
    <main className="pdp-app-bg min-h-screen w-full px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col">
        <section
          className="grid min-h-[720px] grid-cols-1 overflow-hidden rounded-[32px] border
                     md:grid-cols-[360px_minmax(0,1fr)]"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            borderColor: "var(--pdp-card-border)",
          }}
        >
          {/* LEFT: chat list */}
          <aside
            className="flex flex-col border-b md:border-b-0 md:border-r"
            style={{ borderColor: "var(--pdp-card-border)" }}
          >
            <div className="flex items-center justify-between px-5 pb-4 pt-5">
              <h2
                className="font-heading text-xl font-bold tracking-[-0.02em]"
                style={{ color: "var(--foreground)" }}
              >
                Xabarlar
              </h2>
              <span
                className="rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: "rgba(34,197,94,0.14)",
                  color: "#4ade80",
                }}
              >
                {totalUnread} yangi
              </span>
            </div>

            <div className="px-4 pb-3">
              <div
                className="flex flex-col gap-2.5 rounded-2xl border p-3"
                style={{
                  backgroundColor: "var(--pdp-stat-bg)",
                  borderColor: "var(--pdp-card-border)",
                }}
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#4ade80]">
                  <MessageSquarePlus className="size-3.5" />
                  <span>O&apos;quvchiga yozish</span>
                </div>

                {/* Guruh tanlash */}
                <div className="relative">
                  <select
                    aria-label="Guruh tanlash"
                    value={effectiveGroupId ?? ""}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setSelectedGroupId(Number.isFinite(val) ? val : null);
                      setSelectedStudentId("");
                      setDirectChatError(null);
                    }}
                    disabled={groupsLoading || teacherGroups.length === 0}
                    className="pdp-focus w-full appearance-none rounded-xl border px-3 py-2 pr-8 text-xs font-medium outline-none disabled:opacity-60"
                    style={{
                      backgroundColor: "var(--pdp-card-bg)",
                      borderColor: "var(--pdp-card-border)",
                      color: "var(--foreground)",
                    }}
                  >
                    {groupsLoading ? (
                      <option value="">Guruhlar yuklanmoqda...</option>
                    ) : teacherGroups.length === 0 ? (
                      <option value="">Guruh topilmadi</option>
                    ) : (
                      teacherGroups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))
                    )}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2"
                    style={{ color: "var(--pdp-stat-fg-muted)" }}
                  />
                </div>

                {/* O'quvchi tanlash */}
                <div className="relative">
                  <select
                    aria-label="O'quvchi tanlash"
                    value={effectiveStudentId}
                    onChange={(e) => {
                      setSelectedStudentId(e.target.value);
                      setDirectChatError(null);
                    }}
                    disabled={
                      !effectiveGroupId ||
                      studentsLoading ||
                      groupStudents.length === 0
                    }
                    className="pdp-focus w-full appearance-none rounded-xl border px-3 py-2 pr-8 text-xs font-medium outline-none disabled:opacity-60"
                    style={{
                      backgroundColor: "var(--pdp-card-bg)",
                      borderColor: "var(--pdp-card-border)",
                      color: "var(--foreground)",
                    }}
                  >
                    {studentsLoading ? (
                      <option value="">O&apos;quvchilar yuklanmoqda...</option>
                    ) : groupStudents.length === 0 ? (
                      <option value="">O&apos;quvchi topilmadi</option>
                    ) : (
                      groupStudents.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.full_name}
                        </option>
                      ))
                    )}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2"
                    style={{ color: "var(--pdp-stat-fg-muted)" }}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleStartDirectChat}
                  disabled={
                    !effectiveStudentId || createDirectRoomMutation.isPending
                  }
                  className="pdp-focus inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#22c55e] px-3 py-2 text-xs font-semibold text-[#06210f] transition-colors hover:bg-[#16a34a] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {createDirectRoomMutation.isPending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Send className="size-3.5" />
                  )}
                  Yozish
                </button>

                {directChatError && (
                  <p className="text-[11px] font-medium text-[#ef4444]">
                    {directChatError}
                  </p>
                )}
              </div>
            </div>

            <div className="px-4 pb-3">
              <div
                className="flex items-center gap-2.5 rounded-xl border px-4 py-3"
                style={{
                  backgroundColor: "var(--pdp-stat-bg)",
                  borderColor: "var(--pdp-card-border)",
                }}
              >
                <Search
                  className="size-5"
                  style={{ color: "var(--pdp-stat-fg-muted)" }}
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Qidirish..."
                  className="w-full bg-transparent text-sm outline-none"
                  style={{ color: "var(--foreground)" }}
                />
              </div>
            </div>

            <motion.div
              variants={listVariants}
              initial={reduce ? false : "hidden"}
              animate="show"
              className="flex-1 space-y-1.5 overflow-y-auto px-3 pb-4"
            >
              {filteredChats.map((chat) => (
                <ChatListItem
                  key={chat.id}
                  chat={chat}
                  active={chat.id === activeId}
                  onSelect={() => setActiveId(chat.id)}
                  reduce={reduce}
                />
              ))}
            </motion.div>
          </aside>

          {/* RIGHT: conversation */}
          <div className="flex min-h-[600px] flex-col">
            {/* Chat header */}
            <div
              className="flex items-center gap-4 border-b px-5 py-4"
              style={{ borderColor: "var(--pdp-card-border)" }}
            >
              <span
                className="grid size-12 place-items-center rounded-full border text-sm font-bold"
                style={{
                  backgroundColor: "rgba(34,197,94,0.12)",
                  borderColor: "rgba(34,197,94,0.3)",
                  color: "#4ade80",
                }}
              >
                {activeChat?.initial ?? ""}
              </span>
              <div>
                <p
                  className="text-base font-semibold"
                  style={{ color: "var(--foreground)" }}
                >
                  {activeChat?.name ?? ""}
                </p>
                <p className="flex items-center gap-1.5 text-sm text-[#4ade80]">
                  <span className="size-2 rounded-full bg-[#22c55e]" />
                  {activeChat?.online ? "Onlayn" : "Oflayn"}
                </p>
              </div>
            </div>

            {/* Pinned banner */}
            {pinnedMessage && (
              <div
                className="flex items-center gap-2.5 border-b px-5 py-3 text-sm"
                style={{
                  borderColor: "var(--pdp-card-border)",
                  backgroundColor: "rgba(34,197,94,0.06)",
                  color: "var(--pdp-stat-fg-muted)",
                }}
              >
                <Pin className="size-4 text-[#4ade80]" />
                <span className="truncate">
                  <span className="font-semibold text-[#4ade80]">
                    {pinnedMessage.author}:
                  </span>{" "}
                  {pinnedMessage.text}
                </span>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              {activeChat && activeChat.messages.length === 0 ? (
                <div
                  className="flex h-full items-center justify-center text-sm"
                  style={{ color: "var(--pdp-stat-fg-muted)" }}
                >
                  Suhbatni boshlash uchun xabar yozing...
                </div>
              ) : (
                (activeChat?.messages ?? []).map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    msg={msg}
                    onEdit={editMessage}
                    onPin={togglePin}
                  />
                ))
              )}
            </div>

            {/* Input area */}
            <div
              className="border-t px-4 py-4 sm:px-5"
              style={{ borderColor: "var(--pdp-card-border)" }}
            >
              {fileError && (
                <p className="mb-2 text-sm font-semibold text-[#ef4444]">
                  {fileError}
                </p>
              )}

              {pendingFile && (
                <div
                  className="mb-3 flex items-center justify-between gap-3 rounded-xl border px-4 py-3"
                  style={{
                    backgroundColor: "var(--pdp-stat-bg)",
                    borderColor: "var(--pdp-card-border)",
                  }}
                >
                  <span className="flex min-w-0 items-center gap-2.5 text-sm">
                    {pendingFile.isImage ? (
                      <ImageIcon className="size-5 shrink-0 text-[#4ade80]" />
                    ) : (
                      <FileText className="size-5 shrink-0 text-[#4ade80]" />
                    )}
                    <span
                      className="truncate"
                      style={{ color: "var(--foreground)" }}
                    >
                      {pendingFile.name}
                    </span>
                    <span style={{ color: "var(--pdp-stat-fg-muted)" }}>
                      ({(pendingFile.size / 1024).toFixed(2)} KB)
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label="Faylni olib tashlash"
                    onClick={clearAttachment}
                    className="grid size-8 place-items-center rounded-full hover:bg-[var(--pdp-nav-hover-bg)]"
                    style={{ color: "var(--pdp-stat-fg-muted)" }}
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-3">
                <input
                  ref={messageInputRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Xabar yozing..."
                  className="flex-1 rounded-xl border px-4 py-3 text-sm outline-none"
                  style={{
                    backgroundColor: "var(--pdp-stat-bg)",
                    borderColor: "var(--pdp-card-border)",
                    color: "var(--foreground)",
                  }}
                />

                {/* Attach button */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.txt,.doc,.docx,.zip"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Fayl yoki rasm yuklash (maks 5 MB)"
                  className="pdp-focus grid size-12 shrink-0 place-items-center rounded-xl border
                             transition-colors hover:bg-[var(--pdp-nav-hover-bg)]"
                  style={{
                    backgroundColor: "var(--pdp-stat-bg)",
                    borderColor: "var(--pdp-card-border)",
                    color: "var(--pdp-stat-fg-muted)",
                  }}
                >
                  <Paperclip className="size-5" />
                </button>

                {/* Send button */}
                <button
                  type="button"
                  onClick={sendMessage}
                  className="pdp-focus inline-flex h-12 shrink-0 items-center gap-2 rounded-xl
                             bg-[#22c55e] px-5 text-sm font-semibold text-[#06210f]
                             transition-colors hover:bg-[#16a34a] active:scale-[0.98]"
                >
                  Yuborish
                  <Send className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default TeacherNotification;
