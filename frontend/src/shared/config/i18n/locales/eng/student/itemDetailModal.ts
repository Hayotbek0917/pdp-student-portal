// locales/en/student/itemDetailModal.ts
export const itemDetailModal = {
  title: "Checkout",
  subtitle: "Confirm the details to receive the gift",
  close: "Close",
  product: {
    chooseSize: "Choose a size",
  },
  studentInfo: {
    label: "Student information",
  },
  branch: {
    label: "Branch",
    options: {
      sergeli: "PDP Academy — Sergeli branch",
      chilonzor: "PDP Academy — Chilonzor branch",
      yunusobod: "PDP Academy — Yunusobod branch",
    },
  },
  phone: {
    label: "Phone number",
  },
  comment: {
    label: "Comment (optional)",
    placeholder: "Write an additional comment...",
  },
  balance: {
    your: "Your balance:",
    deducted: "Coins to be deducted:",
    remaining: "Remaining balance:",
  },
  actions: {
    cancel: "Cancel",
    confirm: "Confirm order",
  },
  successAlert: "Order successfully placed!",
} as const;
