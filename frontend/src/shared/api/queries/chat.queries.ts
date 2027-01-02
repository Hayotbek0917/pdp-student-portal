import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chatApi, type ChatMessageItem, type ChatRoomItem } from "../chat.api";
import { queryKeys } from "../queryKeys";
import { useAuthStore } from "../../store/auth/useAuthStore";

export const useChatRoomsQuery = (search = "") => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.chat.rooms(search, userKey),
    queryFn: () => chatApi.getRooms(search || undefined),
  });
};

export const useChatMessagesQuery = (roomId: string | null, limit = 200) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.chat.messages(roomId, limit, userKey),
    queryFn: () => chatApi.getMessages(roomId!, limit),
    enabled: Boolean(roomId),
  });
};

export const useSendChatMessageMutation = () => {
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useMutation({
    mutationFn: ({
      roomId,
      payload,
    }: {
      roomId: string;
      payload: { text?: string; attachment?: File | null };
    }) => chatApi.sendMessage(roomId, payload),
    onSuccess: (sent, { roomId }) => {
      qc.setQueryData<ChatMessageItem[]>(
        queryKeys.chat.messages(roomId, 200, userKey),
        (prev) => {
          if (!prev) return [sent];
          if (prev.some((m) => m.id === sent.id)) return prev;
          return [...prev, sent];
        },
      );
      qc.setQueryData<ChatRoomItem[]>(
        queryKeys.chat.rooms("", userKey),
        (prev) =>
          prev
            ? prev.map((r) =>
                r.id === roomId
                  ? {
                      ...r,
                      subtitle: sent.text || r.subtitle,
                      time: sent.time,
                      unread: 0,
                      isRead: true,
                    }
                  : r,
              )
            : prev,
      );
    },
  });
};

export const useEditChatMessageMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ messageId, text }: { messageId: string; text: string }) =>
      chatApi.editMessage(messageId, text),
    onSuccess: (updated) => {
      qc.setQueriesData<ChatMessageItem[]>(
        { queryKey: ["chat", "messages"] },
        (prev) =>
          prev
            ? prev.map((m) =>
                m.id === updated.id
                  ? { ...m, text: updated.text, edited_at: updated.edited_at }
                  : m,
              )
            : prev,
      );
    },
  });
};

export const useTogglePinChatMessageMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (messageId: string) => chatApi.togglePinMessage(messageId),
    onSuccess: (res) => {
      qc.setQueriesData<ChatMessageItem[]>(
        { queryKey: ["chat", "messages"] },
        (prev) =>
          prev
            ? prev.map((m) =>
                m.id === res.message_id
                  ? { ...m, is_pinned: res.is_pinned }
                  : m,
              )
            : prev,
      );
    },
  });
};

export const useCreateDirectRoomMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => chatApi.createDirectRoom(userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chat", "rooms"] });
    },
  });
};
