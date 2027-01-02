import { api } from "./axiosInstance";

export interface ChatRoomItem {
  id: string;
  name: string;
  room_type: string;
  subtitle: string;
  time: string;
  date: string;
  avatar: string;
  unread: number;
  isRead: boolean;
  is_online: boolean;
}

export interface ChatAttachmentItem {
  name: string;
  size: number;
  type: string;
  url: string;
  is_image: boolean;
}

export interface ChatMessageItem {
  id: string;
  room_id?: string;
  sender: "me" | "them";
  sender_id: string;
  sender_name: string;
  text: string;
  attachment?: ChatAttachmentItem | null;
  is_pinned: boolean;
  edited_at?: string | null;
  time: string;
  created_at: string;
}

export const chatApi = {
  getRooms: async (search?: string) => {
    const { data } = await api.get<ChatRoomItem[]>("/chat/rooms/", {
      params: search ? { search } : undefined,
    });
    return data;
  },

  getMessages: async (roomId: string, limit = 200) => {
    const { data } = await api.get<ChatMessageItem[]>(
      `/chat/rooms/${roomId}/messages/`,
      { params: { limit } },
    );
    return data;
  },

  sendMessage: async (
    roomId: string,
    payload: { text?: string; attachment?: File | null },
  ) => {
    if (payload.attachment) {
      const form = new FormData();
      if (payload.text) form.append("text", payload.text);
      form.append("attachment", payload.attachment);
      const { data } = await api.post<ChatMessageItem>(
        `/chat/rooms/${roomId}/messages/`,
        form,
      );
      return data;
    }
    const { data } = await api.post<ChatMessageItem>(
      `/chat/rooms/${roomId}/messages/`,
      { text: payload.text || "" },
    );
    return data;
  },

  editMessage: async (messageId: string, text: string) => {
    const { data } = await api.patch<ChatMessageItem>(
      `/chat/messages/${messageId}/`,
      { text },
    );
    return data;
  },

  togglePinMessage: async (messageId: string) => {
    const { data } = await api.post<{
      room_id: string;
      message_id: string;
      is_pinned: boolean;
    }>(`/chat/messages/${messageId}/pin/`);
    return data;
  },

  createDirectRoom: async (userId: string) => {
    const { data } = await api.post<{
      id: string;
      title: string;
      room_type: string;
    }>("/chat/rooms/direct/", { user_id: userId });
    return data;
  },
};
