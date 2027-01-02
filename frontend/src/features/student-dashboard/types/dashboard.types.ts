export interface StudentProfile {
  id: string;
  name: string;
  role: string;
  avatarUrl?: string | null;
}
export interface StatsData {
  coins: number;
  points: number;
  ratingPlace: number;
  ratingDelta: number;
}
export interface ActiveHomework {
  id: string;
  subject: string;
  title: string;
  progress: number;
  deadlineText: string;
}
export interface UpcomingLesson {
  id: string;
  title: string;
  teacherName: string;
  teacherAvatarUrl?: string | null;
  dateText: string;
}
export interface GroupLeader {
  id: string;
  name: string;
  points: number;
  avatarUrl?: string | null;
}
export interface CoinProgress {
  weeklyEarned: number;
  level: string;
  description: string;
}
export interface MiniGame {
  id: string;
  title: string;
  imageUrl?: string;
}
export interface WeeklyActivity {
  day: string;
  date?: string;
  hours: number;
  minutes?: number;
  isToday?: boolean;
}
export interface LibraryItem {
  id: string;
  title: string;
  type: "podcast" | "video" | "book";
  meta: string;
  imageUrl?: string;
}
export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  link?: string;
}

export interface DashboardData {
  student: StudentProfile;
  stats: StatsData;
  level?: number;
  streak?: number;
  coins?: number;
  rank?: string;
  name: string;
  role: string;
  homework: ActiveHomework;
  upcomingLesson: UpcomingLesson;
  groupLeaders: GroupLeader[];
  coinProgress: CoinProgress;
  miniGames: MiniGame[];
  weeklyActivity: WeeklyActivity[];
  library: LibraryItem[];
  services: ServiceItem[];
}
