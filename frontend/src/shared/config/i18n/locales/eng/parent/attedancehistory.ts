// config/i18n/locales/eng/parent/attedancehistory.ts
export const parentAttendanceHistoryEn = {
  page: {
    title: "Attendance history",
    subtitle: "Your child's class attendance",
    back: "Back",
  },
  month: {
    label: "Month",
    selectAria: "Select month",
    year: "{{month}}, {{year}}",
  },
  stats: {
    monthlyRate: "Monthly rate",
    present: "Present",
    excused: "Excused",
    absent: "Absent",
    countSuffix: "",
    percentSuffix: "%",
  },
  table: {
    date: "Date",
    topic: "Lesson topic",
    arrivedAt: "Arrived at",
    status: "Status",
  },
  status: {
    present: "Present",
    excused: "Excused",
    absent: "Absent",
  },
  empty: {
    title: "No records for this month",
    hint: "Try selecting another month.",
  },
  actions: {
    retry: "Retry",
  }, // parentAttendanceHistoryEn
  months: {
    january: "January",
    february: "February",
    march: "March",
    april: "April",
    may: "May",
    june: "June",
    july: "July",
    august: "August",
    september: "September",
    october: "October",
    november: "November",
    december: "December",
  },
} as const;
