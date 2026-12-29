// config/i18n/locales/en/support/settings.ts
export const settings = {
  eyebrow: "Account settings",
  title: "Settings",
  tabs: {
    profile: "Personal data",
    security: "Security",
    label: "Select section",
    navLabel: "Settings sections",
  },
  profile: {
    subtitle: "Personal account data",
    fullName: "Full name",
    role: "Position",
    city: "City",
  },
  contact: {
    title: "Contact information",
    phone: "Phone",
    email: "Email",
  },
  security: {
    title: "Change password",
    currentPassword: "Current password",
    newPassword: "New password (min 8 characters)",
    confirmPassword: "Confirm new password",
    update: "Update password",
  },
  save: "Save",
  saved: "Saved",
  logout: "Log out",
  loggingOut: "Logging out...",
  errors: {
    fullName: "Full name is invalid",
    phone: "Phone number is invalid",
    email: "Email is invalid",
    save: "Failed to save data.",
    currentPassword: "Enter your current password.",
    newPasswordShort: "New password must be at least 8 characters.",
    passwordMismatch: "New passwords do not match.",
    passwordUpdate: "Failed to change password.",
  },
  success: {
    passwordUpdated: "Password updated successfully.",
  },
} as const;
