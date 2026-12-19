export type Level = "easy" | "mid" | "hard";
export type Challenge = {
  code: string[];
  bug: number;
  fix: string[];
  why: string;
};

export const DEBUG_LEVELS: Record<
  Level,
  { label: string; tag: string; bonus: number }
> = {
  easy: { label: "Oson", tag: "sintaksis", bonus: 10 },
  mid: { label: "O‘rta", tag: "mantiq", bonus: 12 },
  hard: { label: "Qiyin", tag: "tuzoqlar", bonus: 15 },
};

export const CHALLENGES: Record<Level, Challenge[]> = {
  easy: [
    {
      code: ['ism = "Dilnoza"', 'print("Salom"', "print(ism)"],
      bug: 1,
      fix: ['print("Salom")'],
      why: "Qavs yopilmagan: print(...) qavs bilan tugashi kerak.",
    },
    {
      code: ["yosh = 18", "if yosh >= 18", '    print("Voyaga yetgan")'],
      bug: 1,
      fix: ["if yosh >= 18:"],
      why: "if, for, def qatorlari ikki nuqta (:) bilan tugaydi.",
    },
    {
      code: ["for i in range(3)", "    print(i)"],
      bug: 0,
      fix: ["for i in range(3):"],
      why: "for sikli qatori ikki nuqta bilan tugashi shart.",
    },
    {
      code: ["def salom(ism):", 'print("Salom, " + ism)', 'salom("Ali")'],
      bug: 1,
      fix: ['    print("Salom, " + ism)'],
      why: "Funksiya tanasi chekinish (indent) bilan yoziladi.",
    },
    {
      code: ["sonlar = [1, 2, 3", "print(sum(sonlar))"],
      bug: 0,
      fix: ["sonlar = [1, 2, 3]"],
      why: "Kvadrat qavs ] yopilmagan.",
    },
    {
      code: ["x = 5", "if x = 5:", '    print("besh")'],
      bug: 1,
      fix: ["if x == 5:"],
      why: "Solishtirish uchun == ishlatiladi, = esa qiymat beradi.",
    },
  ],
  mid: [
    {
      code: [
        "jami = 0",
        "for i in range(1, 4):",
        "    jami += i",
        "print(jami)  # 10 (1+2+3+4)",
      ],
      bug: 1,
      fix: ["for i in range(1, 5):"],
      why: "range oxirgi sonni olmaydi: 4 kirishi uchun range(1, 5).",
    },
    {
      code: [
        "sonlar = [4, 8, 15]",
        "o_rtacha = sum(sonlar) / 2",
        "print(o_rtacha)  # 9.0",
      ],
      bug: 1,
      fix: ["o_rtacha = sum(sonlar) / len(sonlar)"],
      why: "O‘rtacha = yig‘indi / elementlar soni, 2 ga emas.",
    },
    {
      code: [
        "def juft_mi(n):",
        "    return n % 2 == 1",
        "print(juft_mi(4))  # True",
      ],
      bug: 1,
      fix: ["    return n % 2 == 0"],
      why: "Juft sonda qoldiq 0 bo‘ladi, 1 emas.",
    },
    {
      code: ['meva = ["olma", "nok", "uzum"]', "print(meva[3])  # uzum"],
      bug: 1,
      fix: ["print(meva[2])"],
      why: "Indekslar 0 dan boshlanadi: oxirgi element meva[2].",
    },
    {
      code: [
        "n = 5",
        "f = 1",
        "for i in range(1, n):",
        "    f *= i",
        "print(f)  # 120",
      ],
      bug: 2,
      fix: ["for i in range(1, n + 1):"],
      why: "5! uchun 5 ham ko‘paytirilishi kerak: range(1, n + 1).",
    },
    {
      code: [
        "narx = 200",
        "chegirma = 10",
        "yangi = narx - narx * chegirma",
        "print(yangi)  # 180.0",
      ],
      bug: 2,
      fix: ["yangi = narx - narx * chegirma / 100"],
      why: "Foizni 100 ga bo‘lish kerak.",
    },
  ],
  hard: [
    {
      code: [
        "a = 0.1 + 0.2",
        "if a == 0.3:",
        '    print("teng")  # teng chiqishi kerak',
      ],
      bug: 1,
      fix: ["if abs(a - 0.3) < 1e-9:"],
      why: "Float sonlarni == bilan solishtirib bo‘lmaydi: 0.1+0.2 aniq 0.3 emas.",
    },
    {
      code: ['s = "salom"', 's[0] = "S"', "print(s)  # Salom"],
      bug: 1,
      fix: ['s = "S" + s[1:]', "s = s.capitalize()"],
      why: "Satrlar o‘zgarmas (immutable): yangi satr yasash kerak.",
    },
    {
      code: ["x = [1, 2, 3]", "y = x", "y.append(4)", "print(x)  # [1, 2, 3]"],
      bug: 1,
      fix: ["y = x.copy()", "y = x[:]", "y = list(x)"],
      why: "y = x nusxa olmaydi, ikkala nom bitta ro‘yxatga ishora qiladi.",
    },
    {
      code: [
        'son = input("Son: ")  # 5 kiritildi',
        "natija = son * 2",
        "print(natija)  # 10",
      ],
      bug: 1,
      fix: ["natija = int(son) * 2"],
      why: "input() doim satr qaytaradi: '5' * 2 = '55'. int() kerak.",
    },
    {
      code: [
        "def f(n):",
        "    if n == 0:",
        "        return 1",
        "    return n * f(n)",
        "print(f(3))  # 6",
      ],
      bug: 3,
      fix: ["    return n * f(n - 1)"],
      why: "Rekursiyada argument kamayishi kerak, aks holda cheksiz takrorlanadi.",
    },
    {
      code: ['d = {"a": 1}', 'print(d["b"])  # 0 chiqishi kerak'],
      bug: 1,
      fix: ['print(d.get("b", 0))'],
      why: "Mavjud bo‘lmagan kalit KeyError beradi; .get() xavfsiz variant.",
    },
  ],
};
