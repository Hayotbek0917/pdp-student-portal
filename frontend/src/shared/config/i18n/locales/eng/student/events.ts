export const events = {
  page: {
    title: "Events",
    subtitle: "Choose an event you like and register.",
  },
  ticket: {
    speaker: "Speaker: {{name}}",
    attendees: "{{count}} people",
    register: "Register",
    confirmed: "Confirmed",
    free: "FREE",
    typeBadge: "{{type}}",
    attendeesSuffix: "people",
  },
  months: {
    oct: "Oct",
    nov: "Nov",
    dec: "Dec",
  },

  items: {
    e1: {
      title: "New Trends in Frontend Development",
      type: "Masterclass",
      date: "October 28, 2026",
      time: "15:00 - 17:00",
      location: "PDP Academy, Chilonzor branch",
      speaker: "Sardor Mirzayev",
    },
    e2: {
      title: "AI and Machine Learning Basics",
      type: "Conference",
      date: "November 05, 2026",
      time: "10:00 - 13:00",
      location: "Online (Zoom)",
      speaker: "Madina Tursunova",
    },
    e3: {
      title: "Career and Growth in IT",
      type: "Networking",
      date: "November 12, 2026",
      time: "18:00 - 20:00",
      location: "PDP Academy, Yunusobod branch",
      speaker: "Javohir Aliyev",
    },
  },
} as const;
