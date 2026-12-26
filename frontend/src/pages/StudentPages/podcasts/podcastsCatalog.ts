export type PodcastLang = "uz" | "en";

export interface PodcastVideo {
  id: number;
  youtubeId: string;
  title: string;
  author: string;
  views: string;
  date: string;
  duration: string;
  lang: PodcastLang;
}

export const PODCAST_VIDEOS: PodcastVideo[] = [
  {
    "id": 1,
    "youtubeId": "8yYlecVw9oo",
    "title": "Dangasalikni yengish usullari | Umidjon Ishmuhamedov",
    "author": "PDP Academy",
    "views": "3M",
    "date": "5y ago",
    "duration": "6:31",
    "lang": "uz"
  },
  {
    "id": 2,
    "youtubeId": "zEdQAxq5AbA",
    "title": "IT hayotimni o‘zgartirib yuborgan | @pdpuz",
    "author": "PDP Academy",
    "views": "103K",
    "date": "4y ago",
    "duration": "13:25",
    "lang": "uz"
  },
  {
    "id": 3,
    "youtubeId": "7FcBJMtUiH4",
    "title": "Dasturlashni o'rganish uchun universitetdan voz kechganman | PDP Alumni",
    "author": "PDP Academy",
    "views": "4.2K",
    "date": "3y ago",
    "duration": "16:07",
    "lang": "uz"
  },
  {
    "id": 4,
    "youtubeId": "7HWApf0SEMs",
    "title": "O‘z ishimni tashlab dasturlashni o‘rgandim! | PDP Alumni",
    "author": "PDP Academy",
    "views": "2.8K",
    "date": "3y ago",
    "duration": "10:34",
    "lang": "uz"
  },
  {
    "id": 5,
    "youtubeId": "g_jHEHXGzwA",
    "title": "What is personal development? | PDP ACADEMY",
    "author": "PDP Academy",
    "views": "2.8K",
    "date": "5y ago",
    "duration": "1:39:07",
    "lang": "uz"
  },
  {
    "id": 6,
    "youtubeId": "hhHslQIWTaU",
    "title": "Koreada IT mutaxassis bo'lib ishlash | PDP Academy",
    "author": "PDP Academy",
    "views": "4K",
    "date": "5y ago",
    "duration": "1:01:30",
    "lang": "uz"
  },
  {
    "id": 7,
    "youtubeId": "_kmnbBKYUdQ",
    "title": "IT sohasiga kirib nimalarga erishish mumkin? | Boburbek Xusanboyev #alumni",
    "author": "PDP Academy",
    "views": "934",
    "date": "4mo ago",
    "duration": "6:33",
    "lang": "uz"
  },
  {
    "id": 8,
    "youtubeId": "-UginuASMWI",
    "title": "Maqsadga eng yaxshi erishtiradigani bu qo’rquv! | PDP Academy #alumni",
    "author": "PDP Academy",
    "views": "2.7K",
    "date": "1y ago",
    "duration": "24:16",
    "lang": "uz"
  },
  {
    "id": 9,
    "youtubeId": "DP7X4GV3iI4",
    "title": "PDP Academy asoschisi - Odilbek Mirzayev bilan ochiq suhbat!",
    "author": "Ibrohim Xurramov",
    "views": "879",
    "date": "5y ago",
    "duration": "1:47:27",
    "lang": "uz"
  },
  {
    "id": 10,
    "youtubeId": "J7GhiHE6RPw",
    "title": "Qoraqalpog'istonlik yosh dasturchilar: Frontend & Backend | PDP Alumni",
    "author": "PDP Academy",
    "views": "2.5K",
    "date": "3y ago",
    "duration": "21:11",
    "lang": "uz"
  },
  {
    "id": 11,
    "youtubeId": "xTt369tULiU",
    "title": "Yaxshi dasturchi bo'lish o'z qo'lingizda | PODKAST",
    "author": "Mohirdev",
    "views": "33K",
    "date": "3y ago",
    "duration": "1:11:49",
    "lang": "uz"
  },
  {
    "id": 12,
    "youtubeId": "oSZpgNdnJdI",
    "title": "Vibe Coding nima? Endi dasturchilar kerak emasmi?",
    "author": "Haad TC",
    "views": "15K",
    "date": "1y ago",
    "duration": "1:43:17",
    "lang": "uz"
  },
  {
    "id": 13,
    "youtubeId": "0NdDKClb1eQ",
    "title": "Dasturlash tili | Dasturlash nima? [Texnoplov]",
    "author": "Texnoplov",
    "views": "281K",
    "date": "4y ago",
    "duration": "10:04",
    "lang": "uz"
  },
  {
    "id": 14,
    "youtubeId": "XUnEvzI8VQY",
    "title": "Sun’iy intellektga qarashingizni o‘zgartiradigan suhbat",
    "author": "Asoschilar Podcast and Yusufboy Kodirov - AI Strateg",
    "views": "83K",
    "date": "2mo ago",
    "duration": "2:35:31",
    "lang": "uz"
  },
  {
    "id": 15,
    "youtubeId": "R5CYJ8zpdTY",
    "title": "Dasturlash haqida noldan boshlab gaplashamiz",
    "author": "Najot Ta'lim",
    "views": "103K",
    "date": "4y ago",
    "duration": "49:44",
    "lang": "uz"
  },
  {
    "id": 16,
    "youtubeId": "9oNnxGhVzpg",
    "title": "🎙 PODCAST - O'zbek dasturchilari yo'l qo'yadigan xatolar",
    "author": "MOBILERS",
    "views": "800",
    "date": "Streamed 3y ago",
    "duration": "1:29:13",
    "lang": "uz"
  },
  {
    "id": 17,
    "youtubeId": "shgaqbMTPCI",
    "title": "Qanday qilib yaxshi dasturchi bo'lish mumkin? | Humoyun Inoyatov | PODKAST",
    "author": "Mohirdev",
    "views": "9.4K",
    "date": "3y ago",
    "duration": "1:14:54",
    "lang": "uz"
  },
  {
    "id": 18,
    "youtubeId": "FqpAFd3SNZw",
    "title": "O'ZBEKISTONDA BIZ BILMAYDIGAN IT START-UPLAR KO'P",
    "author": "Asoschilar Podcast",
    "views": "45K",
    "date": "2y ago",
    "duration": "2:05:58",
    "lang": "uz"
  },
  {
    "id": 19,
    "youtubeId": "dPI7EwZCdEE",
    "title": "AI Driven Development — Dasturchilar Uchun Yangi Reallik | Suhrob Abdullayev bilan Podcast",
    "author": "Abduvoitov Asadbek and Suhrob Abdullayev",
    "views": "507",
    "date": "9mo ago",
    "duration": "1:29:45",
    "lang": "uz"
  },
  {
    "id": 20,
    "youtubeId": "FzbWpOFB5Bw",
    "title": "Why Central Asian Startups Should Explore China | ICT Week Uzbekistan Podcast",
    "author": "IT Park",
    "views": "3.1K",
    "date": "2mo ago",
    "duration": "26:58",
    "lang": "uz"
  },
  {
    "id": 21,
    "youtubeId": "juV2R0z-IBA",
    "title": "HAKERLIK YANGI KASBMI YOKI FIRIBGARLIKNING BIR TURIMI? - SAUD ABDULWAHED | BU PODCAST",
    "author": "Bu Podcast",
    "views": "64K",
    "date": "2y ago",
    "duration": "1:35:19",
    "lang": "uz"
  },
  {
    "id": 22,
    "youtubeId": "TNqr0rID4S0",
    "title": "O'zbek hakeri \"взлом\" qilishning barcha sirlarini ochdi | Saud Abdulwahed @SaudAbdulwahed | RSE06",
    "author": "RealSoft",
    "views": "285K",
    "date": "3y ago",
    "duration": "1:37:59",
    "lang": "uz"
  },
  {
    "id": 23,
    "youtubeId": "JF6jWkL4UFA",
    "title": "#161 14 yoshda qamalgan haker Saud Abdulwahed | NmaGap",
    "author": "NmaGap",
    "views": "938K",
    "date": "8mo ago",
    "duration": "3:03:57",
    "lang": "uz"
  },
  {
    "id": 24,
    "youtubeId": "djFnSI__gRs",
    "title": "Ekran ortidagi ong | Saud Abdulwahed",
    "author": "IDU",
    "views": "4.8K",
    "date": "11mo ago",
    "duration": "52:28",
    "lang": "uz"
  },
  {
    "id": 25,
    "youtubeId": "BeqA4-Jjk50",
    "title": "Matrix nima? Matrix falsafasi. #2-REZONANS",
    "author": "Saud Abdulwahed",
    "views": "29K",
    "date": "2y ago",
    "duration": "26:22",
    "lang": "uz"
  },
  {
    "id": 26,
    "youtubeId": "Ghu6Od2nCuA",
    "title": "Anthropic, Claude, Claude Code, AI Agents & the Future of Programming | Lex Fridman Podcast #507",
    "author": "Lex Fridman",
    "views": "1.3M",
    "date": "5d ago",
    "duration": "2:33:49",
    "lang": "en"
  },
  {
    "id": 27,
    "youtubeId": "NYFGCESmikA",
    "title": "DHH: Future of Programming, AI, Agentic Engineering, Vibe Coding & Linux | Lex Fridman Podcast #501",
    "author": "Lex Fridman",
    "views": "2.4M",
    "date": "3mo ago",
    "duration": "5:15:51",
    "lang": "en"
  },
  {
    "id": 28,
    "youtubeId": "tNZnLkRBYA8",
    "title": "ThePrimeagen: Programming, AI, ADHD, Productivity, Addiction, and God | Lex Fridman Podcast #461",
    "author": "Lex Fridman",
    "views": "1.9M",
    "date": "1y ago",
    "duration": "5:20:08",
    "lang": "en"
  },
  {
    "id": 29,
    "youtubeId": "EV7WhVT270Q",
    "title": "State of AI in 2026: LLMs, Coding, Scaling Laws, China, Agents, GPUs, AGI | Lex Fridman Podcast #490",
    "author": "Lex Fridman",
    "views": "959K",
    "date": "10mo ago",
    "duration": "4:25:13",
    "lang": "en"
  },
  {
    "id": 30,
    "youtubeId": "pdJQ8iVTwj8",
    "title": "Chris Lattner: Future of Programming and AI | Lex Fridman Podcast #381",
    "author": "Lex Fridman",
    "views": "2M",
    "date": "3y ago",
    "duration": "3:34:04",
    "lang": "en"
  },
  {
    "id": 31,
    "youtubeId": "oFfVt3S51T4",
    "title": "Cursor Team: Future of Programming with AI | Lex Fridman Podcast #447",
    "author": "Lex Fridman",
    "views": "1M",
    "date": "2y ago",
    "duration": "2:29:05",
    "lang": "en"
  },
  {
    "id": 32,
    "youtubeId": "69lmLakvDdE",
    "title": "Threat of Superintelligent AI and the Future of Human Civilization | Lex Fridman Podcast #506",
    "author": "Lex Fridman",
    "views": "1.4M",
    "date": "3w ago",
    "duration": "3:40:02",
    "lang": "en"
  },
  {
    "id": 33,
    "youtubeId": "cdiD-9MMpb0",
    "title": "Andrej Karpathy: Tesla AI, Self-Driving, Optimus, Aliens, and AGI | Lex Fridman Podcast #333",
    "author": "Lex Fridman",
    "views": "3.9M",
    "date": "4y ago",
    "duration": "3:28:48",
    "lang": "en"
  },
  {
    "id": 34,
    "youtubeId": "vNAoyxIgBmg",
    "title": "How to program with Claude Code | Anthropic Engineering Team and Lex Fridman",
    "author": "Lex Clips",
    "views": "135K",
    "date": "4d ago",
    "duration": "6:41",
    "lang": "en"
  },
  {
    "id": 35,
    "youtubeId": "H6uAAx27AgE",
    "title": "How to get hired at Anthropic in the age of AI | Lex Fridman",
    "author": "Lex Clips",
    "views": "26K",
    "date": "13h ago",
    "duration": "6:21",
    "lang": "en"
  },
  {
    "id": 36,
    "youtubeId": "r4QuwMhPzg4",
    "title": "How Claude Code works | Anthropic Engineering Team and Lex Fridman",
    "author": "Lex Clips",
    "views": "126K",
    "date": "3d ago",
    "duration": "20:23",
    "lang": "en"
  },
  {
    "id": 37,
    "youtubeId": "YFjfBk8HI5o",
    "title": "OpenClaw: The Viral AI Agent that Broke the Internet - Peter Steinberger | Lex Fridman Podcast #491",
    "author": "Lex Fridman",
    "views": "1.3M",
    "date": "10mo ago",
    "duration": "3:15:52",
    "lang": "en"
  },
  {
    "id": 38,
    "youtubeId": "Tb6oaEkxtp8",
    "title": "How to learn programming and CS in the AI hype era – interview with prof Mark Mahoney [Podcast #215]",
    "author": "freeCodeCamp.org",
    "views": "41K",
    "date": "8mo ago",
    "duration": "1:16:06",
    "lang": "en"
  },
  {
    "id": 39,
    "youtubeId": "4T3YlTSWa5s",
    "title": "How to stay curious as a dev in the AI hype era with Sumit Saha [Podcast #205]",
    "author": "freeCodeCamp.org",
    "views": "26K",
    "date": "11mo ago",
    "duration": "1:04:20",
    "lang": "en"
  },
  {
    "id": 40,
    "youtubeId": "5k4asZXrzHI",
    "title": "How to become a developer in your 30s with Anjana Vakil [Podcast #162]",
    "author": "freeCodeCamp.org",
    "views": "38K",
    "date": "1y ago",
    "duration": "2:51:56",
    "lang": "en"
  },
  {
    "id": 41,
    "youtubeId": "uJrh9GHrC38",
    "title": "The world still needs people who care - CodePen founder Chris Coyier interview [Podcast #212]",
    "author": "freeCodeCamp.org",
    "views": "18K",
    "date": "9mo ago",
    "duration": "1:18:45",
    "lang": "en"
  },
  {
    "id": 42,
    "youtubeId": "KYAakLooVuE",
    "title": "He's helped THOUSANDS of people learn to code [Leon Noel of #100devs on freeCodeCamp Podcast #117]",
    "author": "freeCodeCamp.org",
    "views": "28K",
    "date": "2y ago",
    "duration": "1:56:40",
    "lang": "en"
  },
  {
    "id": 43,
    "youtubeId": "28c0QMQZ5yA",
    "title": "How to become a self-taught developer while supporting a family [Podcast #164]",
    "author": "freeCodeCamp.org",
    "views": "35K",
    "date": "1y ago",
    "duration": "1:22:58",
    "lang": "en"
  },
  {
    "id": 44,
    "youtubeId": "DzVm161M4Kk",
    "title": "First developer job at age 38 with lawyer turned software engineer Zubin Pratap [Podcast #203]",
    "author": "freeCodeCamp.org",
    "views": "24K",
    "date": "11mo ago",
    "duration": "1:13:10",
    "lang": "en"
  },
  {
    "id": 45,
    "youtubeId": "ZK6XWSCCgPQ",
    "title": "Harvard CS50 prof David J. Malan on why you should learn programming slowly [Podcast #197]",
    "author": "freeCodeCamp.org",
    "views": "118K",
    "date": "1y ago",
    "duration": "1:13:28",
    "lang": "en"
  },
  {
    "id": 46,
    "youtubeId": "WomQr-jRO1c",
    "title": "From Stay-at-Home Mom to Developer at Age 36 [freeCodeCamp Podcast #115]",
    "author": "freeCodeCamp.org",
    "views": "35K",
    "date": "2y ago",
    "duration": "1:13:47",
    "lang": "en"
  },
  {
    "id": 47,
    "youtubeId": "lIghF_OewYg",
    "title": "The \"AI is going to replace devs\" hype is over – 22-year dev veteran Jason Lengstorf [Podcast #201]",
    "author": "freeCodeCamp.org",
    "views": "91K",
    "date": "1y ago",
    "duration": "1:08:25",
    "lang": "en"
  },
  {
    "id": 48,
    "youtubeId": "wjj2gZbcoNw",
    "title": "Getting a developer job in 2025 with Lane Wagner [Podcast #157]",
    "author": "freeCodeCamp.org",
    "views": "56K",
    "date": "1y ago",
    "duration": "2:26:40",
    "lang": "en"
  },
  {
    "id": 49,
    "youtubeId": "NCvKYoTeJR0",
    "title": "From Therapist to six figure freelance dev [Podcast #176]",
    "author": "freeCodeCamp.org",
    "views": "18K",
    "date": "1y ago",
    "duration": "1:20:31",
    "lang": "en"
  },
  {
    "id": 50,
    "youtubeId": "8h7ZRfk4EMQ",
    "title": "What Happened to Deno? Ryan Dahl Explains",
    "author": "Syntax",
    "views": "49K",
    "date": "3d ago",
    "duration": "47:51",
    "lang": "en"
  }
];
