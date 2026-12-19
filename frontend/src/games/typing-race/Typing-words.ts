export const TEXTS = [
  "Tez yozish — bu poygani yutishning kaliti. Har bir so'z sizni marraga yaqinlashtiradi.",
  "Klaviatura ustida barmoqlar raqsga tushadi, fikrlar esa bir zumda ekranga ko'chadi.",
  "Sabr va mashq — mukammallikning ikki ustuni. Har kuni ozgina bo'lsa ham yozing.",
  "Poyga boshlandi! Botlar siz bilan bellashmoqda, lekin siz tezroq yozishingiz mumkin.",
  "Xatolardan qo'rqmang, ular sizni yanada kuchliroq qiladi. Davom eting va marraga yeting.",
  "JavaScript — veb-saytlarni jonlantiruvchi til. Har bir tugma bosilishi aslida kichik bir funksiya chaqiruvidir.",
  "Dasturchi xatoni yashirmaydi, uni topadi va tuzatadi. Debugging — bu ham mahorat, ham sabr.",
  "HTML sahifaning skeletini, CSS uning kiyimini, JavaScript esa uning jonini yaratadi.",
  "Git yordamida kodingizning har bir o'zgarishini saqlang va jamoa bilan xavfsiz ishlang.",
  "Yaxshi dasturchi kodni mashinaga emas, odamga tushunarli qilib yozadi.",
  "Bugun o'rgangan har bir yangi buyruq ertangi katta loyihaning poydevoridir.",
];

export const randomText = (previous?: string): string => {
  let next = TEXTS[Math.floor(Math.random() * TEXTS.length)];
  let guard = 0;
  while (next === previous && guard++ < 10) {
    next = TEXTS[Math.floor(Math.random() * TEXTS.length)];
  }
  return next;
};
