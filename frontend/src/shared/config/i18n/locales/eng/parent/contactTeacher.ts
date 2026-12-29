// config/i18n/locales/eng/parent/contactTeacher.ts
export const parentContactTeacherEn = {
  page: {
    title: "Contact teacher",
    subtitle: "Direct chat with your group mentor",
    back: "Back",
  },
  teacher: {
    role: "Group mentor",
    online: "Online",
    offline: "Offline",
    phoneLabel: "Phone",
  },
  message: {
    delivered: "Delivered",
    you: "You",
  },
  empty: {
    title: "No messages yet",
    hint: "Be the first to write — the teacher will reply.",
  },
  composer: {
    placeholder: "Write a message to the teacher...",
    ariaLabel: "Message text",
    send: "Send",
    enterHint: "Enter — send · Shift+Enter — new line",
    charCounter: "{{count}}/{{max}}",
    maxLength: 1000,
  },
  actions: {
    scrollToBottom: "Scroll to bottom",
    attach: "Attach file",
    emoji: "Emoji",
  },
  errors: {
    sendFailed: "Failed to send message",
    tryAgain: "Please try again",
  },
} as const;
