export interface TeacherDashboardData {
  teacher: {
    id: string;
    name: string;
    role: string;
  };
  stats: {
    groups_count: number;
    students_count: number;
    today_lessons_count: number;
    avg_attendance_percent: number;
    pending_homeworks_count: number;
    pending_bookings_count: number;
  };
  today_schedule: Array<{
    id: string;
    group_id: number;
    time: string;
    title: string;
    room: string;
    students_count: number;
    topic: string;
    is_today: boolean;
  }>;
  recent_submissions: Array<{
    id: number;
    homework_id: number;
    homework_title: string;
    group_name: string;
    student_id: string;
    student_name: string;
    status: string;
    submitted_at: string | null;
  }>;
}

export interface TeacherGroupItem {
  id: number;
  name: string;
  category: string;
  course_id: number;
  branch_name: string;
  room: string;
  days: string;
  weekdays: number[];
  time: string;
  has_today: boolean;
  students_count: number;
  progress: number;
  next_lesson_title: string;
  main_teacher_name: string;
  support_teacher_name: string;
}

export interface TeacherLessonMaterial {
  id: number;
  title: string;
  material_type: string;
  file_url: string | null;
  url: string;
  file_size: number;
}

export interface TeacherLessonItem {
  id: number;
  module_id: number;
  module_order: number;
  module_title: string;
  order: number;
  lesson_number: string;
  title: string;
  subtitle: string;
  duration_minutes: number;
  video_url: string;
  video_file_url: string | null;
  youtube_id: string | null;
  material_url: string;
  status: "done" | "current" | "upcoming";
  is_published: boolean;
  published_at: string | null;
  materials: TeacherLessonMaterial[];
}

export interface TeacherGroupLessonsPayload {
  group_id: number;
  group_name: string;
  course_id: number;
  course_title: string;
  mentor_name: string;
  modules_count: number;
  total_lessons: number;
  done_lessons: number;
  progress_percent: number;
  next_lesson_title: string;
  lessons: TeacherLessonItem[];
}

export interface TeacherSchedulePayload {
  summary: {
    weekly_lessons_count: number;
    groups_count: number;
    students_count: number;
  };
  days: Array<{
    weekday: number;
    day: string;
    short: string;
    is_today: boolean;
    items: Array<{
      id: number;
      group_id: number;
      group_name: string;
      course_title: string;
      weekday: number;
      weekday_name: string;
      start_time: string;
      end_time: string;
      time_range: string;
      room: string;
      students_count: number;
    }>;
  }>;
}

export interface TeacherHomeworkItem {
  id: number;
  group_id: number;
  group_name: string;
  lesson_id: number | null;
  subject: string;
  title: string;
  description: string;
  deadline: string;
  max_score: number;
  status: "open" | "active" | "upcoming" | "closed";
  completed_count: number;
  checked_count: number;
  total_students: number;
}

export interface TeacherProblemItem {
  id: number;
  course_id: number;
  course_title: string;
  title: string;
  platform: "leetcode" | "kep" | "custom";
  difficulty: string;
  difficulty_label: string;
  coin_reward: number;
  link: string;
  solved_count: number;
  total_students: number;
}

export interface TeacherProblemCompletionStudent {
  student_id: string;
  student_name: string;
  student_initials: string;
  group_name: string;
  is_solved: boolean;
  solved_at: string | null;
  solution_url: string;
}

export interface TeacherProblemCompletionsPayload {
  problem: {
    id: number;
    title: string;
    course_title: string;
    difficulty: string;
    link: string;
  };
  solved_count: number;
  unsolved_count: number;
  total_students: number;
  students: TeacherProblemCompletionStudent[];
}

export interface ParentContactItem {
  id: number;
  relation: "father" | "mother" | "guardian";
  relation_label: string;
  full_name: string;
  phone: string;
}

export interface TeacherAttendancePayload {
  group_id: number;
  group_name: string;
  date: string;
  summary: {
    present: number;
    excused: number;
    absent: number;
    unmarked: number;
    present_percent: number;
    avg_attendance?: number;
    avg_grade: number;
    highest_student: string | null;
    highest_attendance: number;
    lowest_student: string | null;
    lowest_attendance: number;
  };
  students: Array<{
    student_id: string;
    name: string;
    initial: string;
    attendance_percent: number;
    grade: number;
    status: "Kelgan" | "Sababli" | "Sababsiz" | null;
    note: string;
    parent_contacts: ParentContactItem[];
  }>;
}

export interface TeacherMockQuestion {
  id: number;
  order: number;
  heading: string;
  subtitle: string;
  body: string;
  code_snippet: string;
}

export interface TeacherMockModule {
  id: number;
  key: string;
  order: number;
  title: string;
  subtitle: string;
  duration_minutes: number;
  is_unlocked: boolean;
  course_id: number;
  group_id: number | null;
  questions_count: number;
  questions: TeacherMockQuestion[];
}

export interface TeacherProfileData {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  role: string;
  avatar_url: string | null;
  initials: string;
  branch_name: string | null;
  role_title: string;
  specialization: string;
  city: string;
  bio: string;
  telegram: string;
  is_available_for_booking: boolean;
}

export interface TeacherGroupDetailStudent {
  id: string;
  full_name: string;
  phone: string;
  initials: string;
  coins: number;
  points: number;
  attendance_percent: number;
  avg_grade: number;
  latest_status: string | null;
}

export interface TeacherGroupDetailPayload {
  id: number;
  name: string;
  course_id: number;
  course_title: string;
  branch_name: string;
  room: string;
  schedule_text: string;
  next_lesson_title: string;
  progress: number;
  students_count: number;
  students: TeacherGroupDetailStudent[];
}

export interface TeacherCoinGiftItem {
  id: string;
  student_id: string;
  student_name: string;
  student_initials: string;
  group_name: string;
  amount: number;
  balance_after: number;
  reason: string;
  created_at: string;
}

export interface TeacherGiftCoinsResponse {
  id: string;
  student_id: string;
  student_name: string;
  group_id: number;
  group_name: string;
  coins_awarded: number;
  points_awarded: number;
  new_coins: number;
  new_points: number;
  reason: string;
  created_at: string;
}

export interface TeacherHomeworkSubmissionItem {
  submission_id: number | null;
  student_id: string;
  student_name: string;
  student_initials: string;
  status: "not_submitted" | "pending" | "checked" | "needs_revision";
  progress: number;
  file_url: string | null;
  submission_url: string;
  comment: string;
  teacher_comment: string;
  score: number | null;
  coins_awarded: number;
  submitted_at: string | null;
  graded_at: string | null;
  graded_by_name: string | null;
}

export interface TeacherHomeworkSubmissionsPayload {
  homework: {
    id: number;
    title: string;
    group_id: number;
    group_name: string;
    max_score: number;
    deadline: string;
  };
  submissions: TeacherHomeworkSubmissionItem[];
}

export interface TeacherBookingItem {
  id: string;
  student_id: string;
  student_name: string;
  student_phone: string;
  topic: string;
  date: string;
  date_formatted: string;
  time_slot: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  notes: string;
}
