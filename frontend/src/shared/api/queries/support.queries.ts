import { useMutation } from "@tanstack/react-query";
import { api } from "../axiosInstance";

export const useSubmitSupportTicketMutation = () =>
  useMutation({
    mutationFn: async (payload: { topic: string; message: string }) => {
      const { data } = await api.post("/support/tickets/", payload);
      return data;
    },
  });
