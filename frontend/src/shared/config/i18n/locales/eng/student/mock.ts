// locales/en/student/mock.ts
export const mock = {
  page: {
    title: "Mock exam",
    subtitle: "Trial exams and question list prepared by the teacher.",
    footer: "Trial exams and question list prepared by the teacher.",
  },
  exam: {
    start: "Start",
  },
  questions: {
    heading: "Questions",
    question: "Question",
  },
  locked: {
    title: "Questions are locked",
  },
  finish: {
    modalTitle: "Finish the exam?",
    modalDescription:
      "All your answers will be deleted and the result will not be saved. Continue?",
    cancel: "Cancel",
    confirm: "Yes, finish",
    close: "Close",
  },
  finished: {
    title: "Exam completed",
    description:
      "You have reviewed all questions. Click the button below to start over.",
    restart: "Restart",
  },
  nav: {
    prev: "Back",
    next: "Next question",
    finish: "Finish",
  },
} as const;
