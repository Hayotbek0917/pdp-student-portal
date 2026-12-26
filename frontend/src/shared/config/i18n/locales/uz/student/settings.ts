// locales/en/student/settings.ts
export const settings = {
  page: {
    title: "Settings",
  },
  tabs: {
    profile: "Personal data",
    security: "Security",
  },
  profile: {
    fullName: "Full name",
    birthDate: "Date of birth",
    city: "City",
    contactTitle: "Contact information",
    phone: "Phone number",
    backupEmail: "Backup Email",
    telegram: "Telegram",
    save: "Save",
    saved: "Saqlandi",
    subtitle: "Personal account details",
  },
  security: {
    changePassword: "Change password",
    currentPassword: "Current password",
    newPassword: "New password",
    newPasswordPlaceholder: "At least 8 characters",
    confirmPassword: "Confirm new password",
    submit: "Update password",
    submitting: "Updating...",
    activeSessions: "Active sessions",
    current: "Current",
    now: "Now",
    logout: "Log out",
    errors: {
      currentRequired: "Enter your current password.",
      minLength: "New password must be at least 8 characters.",
      mismatch: "Passwords do not match.",
      failed: "Failed to update password.",
    },
    success: "Password updated successfully.",
  },
} as const;
