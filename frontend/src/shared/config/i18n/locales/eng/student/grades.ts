export const grades = {
  page: {
    title: "Attendance",
  },
  group: {
    name: "Frontend N32",
  },
  stats: {
    averageGrade: "Average attendance",
    highestResult: "Highest result",
    lowestResult: "Lowest result",
  },
  students: {
    title: "Students",
  },
  attendance: {
    title: "Today's attendance",
    statuses: {
      present: "Present",
      excused: "Excused",
      absent: "Absent",
    },
  },
  calendar: {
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
    weekdays: {
      mon: "Mo",
      tue: "Tu",
      wed: "We",
      thu: "Th",
      fri: "Fr",
      sat: "Sa",
      sun: "Su",
    },
    prevYear: "Previous year",
    nextYear: "Next year",
  },
} as const;
