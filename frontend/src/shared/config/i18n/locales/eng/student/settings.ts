// locales/en/student/settings.ts
export const settings = {
  page: {
    title: "Settings",
  },
  tabs: {
    profile: "Personal information",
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
    saved: "Saved",
    subtitle: "Personal account information",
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
      currentRequired: "Please enter your current password.",
      minLength: "The new password must be at least 8 characters long.",
      mismatch: "New password and confirmation password do not match.",
      failed: "An error occurred while updating the password.",
    },
    success: "Password updated successfully.",
  },
} as const;
