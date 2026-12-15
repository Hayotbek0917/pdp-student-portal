export const TEXTS = [
  "Tez yozish — bu poygani yutishning kaliti. Har bir so'z sizni marraga yaqinlashtiradi.",
  "Klaviatura ustida barmoqlar raqsga tushadi, fikrlar esa bir zumda ekranga ko'chadi.",
  "Sabr va mashq — mukammallikning ikki ustuni. Har kuni ozgina bo'lsa ham yozing.",
  "Poyga boshlandi! Botlar siz bilan bellashmoqda, lekin siz tezroq yozishingiz mumkin.",
  "Xatolardan qo'rqmang, ular sizni yanada kuchliroq qiladi. Davom eting va marraga yeting.",
];

export const randomText = (previous?: string): string => {
  let next = TEXTS[Math.floor(Math.random() * TEXTS.length)];
  let guard = 0;
  while (next === previous && guard++ < 10) {
    next = TEXTS[Math.floor(Math.random() * TEXTS.length)];
  }
  return next;
};
