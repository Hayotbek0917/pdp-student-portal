// src/pages/parent/notification.data.ts
import {
  CalendarDays,
  ClipboardCheck,
  Info,
  MessageSquare,
} from "lucide-react";

export type NotificationTone = "blue" | "amber" | "green" | "sky" | "accent";

export interface NotificationDetail {
  id: string;
  title: string;
  shortBody: string;
  fullBody: string[];
  time: string;
  dateTime: string;
  unread: boolean;
  tone: NotificationTone;
  Icon: typeof MessageSquare;
  author?: { name: string; role: string; initials: string };
  replyTo?: string;
}

export const INITIAL_NOTIFICATIONS: NotificationDetail[] = [
  {
    id: "n1",
    title: "Ustozdan yangi xabar",
    shortBody:
      "Madina bugungi amaliy mashg'ulotda Next.js Routing mavzusini...",
    fullBody: [
      "Assalomu alaykum, Dilshod aka! Madina bugungi amaliy mashg'ulotda Next.js Routing mavzusini juda yaxshi o'zlashtirdi. Ayniqsa App Router tuzilishi va dinamik marshrutlar bilan ishlashda mustaqil yechimlar taklif qila oldi.",
      "Dars davomida berilgan barcha amaliy topshiriqlarni o'z vaqtida va xatosiz bajardi. Ichki layoutlar va navigatsiya komponentlarini to'g'ri ajrata olgani guruhdagi boshqa o'quvchilar uchun ham yaxshi namuna bo'ldi.",
      "Kelgusi darsda Next.js Server Components va ma'lumotlar yuklash mavzulariga o'tamiz. Shu sur'atda davom etsa, modul yakuniy loyihasini a'lo darajada topshiradi.",
    ],
    time: "10 daqiqa oldin",
    dateTime: "28-Dekabr, 2026 • 10:15",
    unread: true,
    tone: "accent",
    Icon: MessageSquare,
    author: { name: "Sardorbek Alimov", role: "Guruh mentori", initials: "SA" },
    replyTo: "/parent/contact-teacher",
  },
  {
    id: "n2",
    title: "Dars jadvali yangilandi",
    shortBody: "Seshanba kungi 10.2 Next.js Routing darsi o'z vaqtida...",
    fullBody: [
      "Seshanba kungi 10.2 Next.js Routing darsi o'z vaqtida, 16:30 da 201-xonada bo'lib o'tadi.",
      "Dars davomida amaliy loyiha topshirig'i beriladi va guruh bo'lib muhokama qilinadi.",
    ],
    time: "2 soat oldin",
    dateTime: "28-Dekabr, 2026 • 08:30",
    unread: true,
    tone: "amber",
    Icon: CalendarDays,
  },
  {
    id: "n3",
    title: "Davomat qayd etildi: Kelgan",
    shortBody: "Madina Karimova 26-Dekabr kuni 10.1 Next.js Kirish darsiga...",
    fullBody: [
      "Madina Karimova 26-Dekabr kuni 10.1 Next.js Kirish darsiga 16:20 da keldi.",
      "Davomat tizimida o'z vaqtida qayd etildi.",
    ],
    time: "Kecha, 16:25",
    dateTime: "26-Dekabr, 2026 • 16:25",
    unread: true,
    tone: "green",
    Icon: ClipboardCheck,
  },
  {
    id: "n4",
    title: "Dars qoldirildi: Sababli",
    shortBody: "17-Dekabr kuni 9.3 Custom Hooks darsida qatnashilmadi...",
    fullBody: [
      "17-Dekabr kuni 9.3 Custom Hooks darsida qatnashilmadi. Sababi ustoz bilan kelishilgan.",
      "Qoldirilgan mavzu bo'yicha materiallar guruh chatida joylashtirildi.",
    ],
    time: "17-Dekabr, 17:00",
    dateTime: "17-Dekabr, 2026 • 17:00",
    unread: false,
    tone: "sky",
    Icon: Info,
  },
  {
    id: "n5",
    title: "Sardorbek Alimov izoh qoldirdi",
    shortBody: "Yangi modul loyihasi uchun jamoaviy topshiriqlar taqsimlandi.",
    fullBody: [
      "Yangi modul loyihasi uchun jamoaviy topshiriqlar taqsimlandi.",
      "Har bir o'quvchi o'z vazifasini guruh chatida ko'rishi mumkin.",
    ],
    time: "15-Dekabr, 19:10",
    dateTime: "15-Dekabr, 2026 • 19:10",
    unread: false,
    tone: "accent",
    Icon: MessageSquare,
  },
];
