// locales/en/student/profile.ts
export const profile = {
  page: {
    title: "Profile",
  },
  hero: {
    changeAvatarAria: "Change photo",
    edit: "Edit",
    bio: "Bio",
  },
  billing: {
    title: "Balance",
  },
  certificates: {
    title: "Certificates",
    lockedHint: "Unlocks after completing the course",
    view: "View",
    openAria: "{{title}}: view",
    lockedAria: "{{title}}: locked",
    close: "Close",
    certificateAlt: "Certificate",
  },
  skills: {
    title: "Skills",
    empty: "No skills yet",
    placeholder: "Add a new skill...",
    inputAria: "New skill",
    addAria: "Add",
    removeAria: "Remove {{skill}}",
    editOpen: "Edit skills",
    editClose: "Close editing",
  },
  contacts: {
    title: "Contact information",
    labels: {
      email: "Email",
      phone: "Phone",
      location: "Location",
      joined: "Joined date",
    },
  },
  logout: {
    button: "Log out",
    loading: "Logging out...",
  },
} as const;
