import mehrobdanChayonImg from "../../../shared/assets/images/mehrobdan-chayon.webp";

export type BookCategory = "uzbek" | "foreign" | "it";

export interface BookExtraDetails {
  year: string;
  category: BookCategory;
  authorBio: string;
  summary: string;
  coverImage?: string;
  coverUrl?: string;
}

export const BOOK_CATEGORY_LABELS: Record<BookCategory, string> = {
  uzbek: "O'zbek adabiyoti",
  foreign: "Chet el adabiyoti",
  it: "IT va dasturlash",
};

export const BOOK_DETAILS_MAP: Record<string, BookExtraDetails> = {
  "mehrobdan chayon": {
    "coverImage": mehrobdanChayonImg,
    "year": "1929-yil",
    "category": "uzbek",
    "authorBio": "Abdulla Qodiriy (Julqunboy, 1894–1938) — o‘zbek romanchiligi asoschisi, buyuk adib, publitsist va jamoat arbobi.",
    "summary": "XIX asr Qo‘qon xonligi saroy muhiti, ijtimoiy adolatsizlik va iste’dodli xattot Anvar bilan oqila Ra’no o‘rtasidagi pok muhabbat haqidagi tarixiy roman.",
    "coverUrl": "https://assets.asaxiy.uz/product/items/desktop/6faa8040da20ef399b63a72d0e4ab57520220615101548158198p7o8GxxnU.jpg.webp"
  },
  "o'tkan kunlar": {
    "year": "1925-yil",
    "category": "uzbek",
    "authorBio": "Abdulla Qodiriy (1894–1938) — o‘zbek adabiyotida birinchi roman muallifi, milliy uyg‘onish davrining yirik vakili.",
    "summary": "XIX asr Toshkent va Marg‘ilon hayoti fonida Otabek va Kumushbibining sadoqatli muhabbati hamda zamona fitnalari tasvirlangan ilk o‘zbek romani.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/3/3d/Stamps_of_Uzbekistan%2C_2004-07.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "obid ketmon": {
    "year": "1934-yil",
    "category": "uzbek",
    "authorBio": "Abdulla Qodiriy (1894–1938) — realistik nasr ustasi, hajviy hikoyalar va yirik romanlar muallifi.",
    "summary": "XX asr boshlarida o‘zbek qishlog‘idagi mehnatkash dehqon Obid ketmon hayoti va jamiyatdagi ijtimoiy o‘zgarishlarni yorituvchi qissa.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/e/e7/Obid_ketmon.png?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "kecha va kunduz": {
    "year": "1936-yil",
    "category": "uzbek",
    "authorBio": "Cho‘lpon (Abdulhamid Sulaymon o‘g‘li, 1897–1938) — jadid shoiri, nosir, dramaturg va mohir tarjimon.",
    "summary": "Mustamlakachilik davridagi ma’naviy uyg‘onish, ayol erki va erkinlikka intilishni Zebi obrazi orqali ochib beruvchi mashhur roman.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/9/9c/Abdulhamid_Cholpon.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "navoiy": {
    "year": "1945-yil",
    "category": "uzbek",
    "authorBio": "Oybek (Muso Toshmuhammad o‘g‘li, 1905–1968) — O‘zbekiston xalq yozuvchisi, shoir va akademik.",
    "summary": "Buyuk mutafakkir va shoir Alisher Navoiyning hayoti, ijodi, adolatparvarlik faoliyati va Hirotdagi ilm-ma’rifat muhitiga bag‘ishlangan tarixiy roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/I.Karimov_sh.k.-2024-2.jpg/500px-I.Karimov_sh.k.-2024-2.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "qutlug' qon": {
    "year": "1940-yil",
    "category": "uzbek",
    "authorBio": "Oybek (1905–1968) — yirik o‘zbek romanchisi va shoiri, ko‘plab tarixiy hamda ijtimoiy asarlar muallifi.",
    "summary": "XX asr boshlarida Yo‘lchi va Gulnor taqdiri orqali mehnatkash xalqning og‘ir hayoti va 1916-yil qo‘zg‘oloni tasvirlangan roman.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/0/0c/Oybek_%28Guliston_Magazine%29.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "shum bola": {
    "year": "1936-yil",
    "category": "uzbek",
    "authorBio": "G‘afur G‘ulom (1903–1966) — O‘zbekiston xalq shoiri, nosir va akademik, o‘zbek adabiyotida yumor ustasi.",
    "summary": "Qoravoy ismli ziyrak, sho‘x bolaning Toshkent va uning atrofidagi sarguzashtlari orqali xalqning donishmandligi va hayotsevarligini ko‘rsatuvchi qissa.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/%D0%93%D0%B0%D1%84%D1%83%D1%80_%D0%93%D1%83%D0%BB%D1%8F%D0%BC_%28%D0%BF%D0%BE%D1%80%D1%82%D1%80%D0%B5%D1%82%29.jpg/500px-%D0%93%D0%B0%D1%84%D1%83%D1%80_%D0%93%D1%83%D0%BB%D1%8F%D0%BC_%28%D0%BF%D0%BE%D1%80%D1%82%D1%80%D0%B5%D1%82%29.jpg?utm_source=ru.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "yodgor": {
    "year": "1936-yil",
    "category": "uzbek",
    "authorBio": "G‘afur G‘ulom (1903–1966) — she’riyat va nasrda yuksak insoniylik g‘oyalarini kuylagan adib.",
    "summary": "Yosh yigitning ma’naviy ulg‘ayishi, mehr-oqibat va beg‘ubor muhabbat sinovlari haqida samimiy qissa.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/%D0%93%D0%B0%D1%84%D1%83%D1%80_%D0%93%D1%83%D0%BB%D1%8F%D0%BC_%28%D0%BF%D0%BE%D1%80%D1%82%D1%80%D0%B5%D1%82%29.jpg/500px-%D0%93%D0%B0%D1%84%D1%83%D1%80_%D0%93%D1%83%D0%BB%D1%8F%D0%BC_%28%D0%BF%D0%BE%D1%80%D1%82%D1%80%D0%B5%D1%82%29.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "sinchalak": {
    "year": "1958-yil",
    "category": "uzbek",
    "authorBio": "Abdulla Qahhor (1907–1968) — O‘zbekiston xalq yozuvchisi, mohir hikoyanavis va dramaturg.",
    "summary": "Saida ismli qat’iyatli ayolning jamoa xo‘jaligidagi rahbarlik faoliyati, byurokratiya va adolatsizlikka qarshi kurashi haqida qissa.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/4/49/Stamps_of_Uzbekistan%2C_2007-06.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "sarob": {
    "year": "1937-yil",
    "category": "uzbek",
    "authorBio": "Abdulla Qahhor (1907–1968) — o‘zbek nasrida ixchamlik, aniqlik va o‘tkir psixologizm maktabini yaratgan yozuvchi.",
    "summary": "Saidiy obrazi orqali shaxsiy manfaat, ruhiy ikkilanish va noto‘g‘ri yo‘lning inson taqdiriga ta’sirini ochib beruvchi roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/9909385-L.jpg"
  },
  "o'tmishdan ertaklar": {
    "year": "1965-yil",
    "category": "uzbek",
    "authorBio": "Abdulla Qahhor (1907–1968) — o‘zbek hikoya va qissa janrining eng yirik namoyandalaridan biri.",
    "summary": "Adibning bolalik xotiralariga asoslangan, qiyin davrlarda insoniylik va ilmga intilishni aks ettiruvchi avtobiografik qissa.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/4/49/Stamps_of_Uzbekistan%2C_2007-06.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "yulduzli tunlar": {
    "year": "1978-yil",
    "category": "uzbek",
    "authorBio": "Pirimqul Qodirov (1928–2010) — O‘zbekiston xalq yozuvchisi, tarixiy roman janrining zabardast vakili.",
    "summary": "Zahiriddin Muhammad Boburning bolaligidan Hindistonda buyuk davlat barpo etishigacha bo‘lgan mashaqqatli hayot yo‘li haqida epik roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/11949623-L.jpg"
  },
  "avlodlar dovoni": {
    "year": "1988-yil",
    "category": "uzbek",
    "authorBio": "Pirimqul Qodirov (1928–2010) — tarixiy haqiqat va badiiy mahoratni uyg‘unlashtirgan yozuvchi.",
    "summary": "«Yulduzli tunlar»ning davomi bo‘lib, Humoyun va Akbar davri, avlodlar o‘rtasidagi davlatchilik hamda ma’naviyat merosini yoritadi.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/0/0c/Oybek_%28Guliston_Magazine%29.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "ulug'bek xazinasi": {
    "year": "1973-yil",
    "category": "uzbek",
    "authorBio": "Odil Yoqubov (1926–2009) — O‘zbekiston xalq yozuvchisi, o‘tkir ijtimoiy va tarixiy romanlar muallifi.",
    "summary": "Buyuk olim va hukmdor Mirzo Ulug‘bekning ilmiy merosi, shogirdi Ali Qushchining jasorati va xiyonatga qarshi kurashi haqida roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Samarkand%2C_Registan%2C_Ulugbek_Medressa_%286238565020%29.jpg/500px-Samarkand%2C_Registan%2C_Ulugbek_Medressa_%286238565020%29.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "ko'hna dunyo": {
    "year": "1982-yil",
    "category": "uzbek",
    "authorBio": "Odil Yoqubov (1926–2009) — ma’naviy poklik va adolat g‘oyalarini ilgari surgan mashhur adib.",
    "summary": "Ibn Sino va Abu Rayhon Beruniy hayoti orqali ilm-fan, haqiqat va hokimiyat o‘rtasidagi murakkab munosabatlarni yorituvchi roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Johan_Krouth%C3%A9n_-_Portr%C3%A4tt_av_Verner_von_Heidenstam.jpg/500px-Johan_Krouth%C3%A9n_-_Portr%C3%A4tt_av_Verner_von_Heidenstam.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "diyonat": {
    "year": "1977-yil",
    "category": "uzbek",
    "authorBio": "Odil Yoqubov (1926–2009) — o‘zbek zamonaviy nasrida axloqiy-ijtimoiy masalalarni chuqur yoritgan yozuvchi.",
    "summary": "Professor Normurod Shomurodovning vijdon, halollik va jamiyatdagi salbiy illatlarga qarshi kurashini aks ettiruvchi roman."
  },
  "dunyoning ishlari": {
    "year": "1982-yil",
    "category": "uzbek",
    "authorBio": "O‘tkir Hoshimov (1941–2013) — O‘zbekiston xalq yozuvchisi, ona mehri va insoniy fazilatlar kuychisi.",
    "summary": "Bir-biriga bog‘langan ta’sirli novellalar orqali ona muhabbati, farzandlik burchi va hayotiy saboqlar ulug‘langan mashhur qissa.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/a/ac/O%27tkir_Hoshimov.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "ikki eshik orasi": {
    "year": "1986-yil",
    "category": "uzbek",
    "authorBio": "O‘tkir Hoshimov (1941–2013) — chuqur psixologizm va xalqona uslubi bilan sevilib o‘qiladigan adib.",
    "summary": "Urush va undan keyingi yillarda oddiy o‘zbek xonadonlarining sabr-toqati, muhabbati va taqdir sinovlari tasvirlangan roman.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/a/ac/O%27tkir_Hoshimov.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "tushda kechgan umrlar": {
    "year": "1993-yil",
    "category": "uzbek",
    "authorBio": "O‘tkir Hoshimov (1941–2013) — XX asr oxiridagi o‘zbek adabiyotining eng sermahsul yozuvchilaridan biri.",
    "summary": "Afg‘on urushi va ma’naviy tanazzul fojiasini Rustamning fojiali taqdiri misolida ochib beruvchi o‘tkir ijtimoiy roman.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/a/ac/O%27tkir_Hoshimov.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "daftar hoshiyasidagi bitiklar": {
    "year": "2001-yil",
    "category": "uzbek",
    "authorBio": "O‘tkir Hoshimov (1941–2013) — donishmand fikrlari va hajviy kuzatishlari bilan mashhur yozuvchi.",
    "summary": "Hayot, oila, do‘stlik, mehnat va halollik haqida qisqa, ta’sirli hikmatlar hamda kuzatishlar to‘plami.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/a/ac/O%27tkir_Hoshimov.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "ufq": {
    "year": "1964-yil",
    "category": "uzbek",
    "authorBio": "Said Ahmad (1920–2007) — O‘zbekiston Qahramoni, xalq yozuvchisi va mohir satirik.",
    "summary": "Ikkinchi jahon urushi va Farg‘ona kanali qurilishi davridagi xalqning fidoyiligi, oilaviy sadoqat va matonat haqidagi trilogiya.",
    "coverUrl": "https://covers.openlibrary.org/b/id/15144848-L.jpg"
  },
  "jimjitlik": {
    "year": "1988-yil",
    "category": "uzbek",
    "authorBio": "Said Ahmad (1920–2007) — o‘zbek nasri va dramaturgiyasida o‘chmas iz qoldirgan adib.",
    "summary": "Adolat, halollik va jamiyatdagi loqaydlikka qarshi murosasiz kurash haqida dramatik roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/uz/thumb/5/50/Said_Ahmad.jpg/500px-Said_Ahmad.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "otamdan qolgan dalalar": {
    "year": "1993-yil",
    "category": "uzbek",
    "authorBio": "Tog‘ay Murod (1948–2003) — O‘zbekiston xalq yozuvchisi, o‘ziga xos lirik-epik uslub yaratgan nosir.",
    "summary": "Dehqonchilik mashaqqati, ota-bobolar yeriga sadoqat va qishloq odamlarining fidokorona mehnati haqida ta’sirli roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Togay-Murod.jpg/500px-Togay-Murod.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "ot kishnagan oqshom": {
    "year": "1979-yil",
    "category": "uzbek",
    "authorBio": "Tog‘ay Murod (1948–2003) — milliy ruh, urf-odatlar va xalq og‘zaki ijodini nasrga singdirgan yozuvchi.",
    "summary": "Ziyodulla chavandoz va uning sadoqatli oti Tarlon haqidagi o‘zbekona g‘urur va mardlikni ulug‘lovchi qissa.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Togay-Murod.jpg/500px-Togay-Murod.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "sariq devni minib": {
    "year": "1968-yil",
    "category": "uzbek",
    "authorBio": "Xudoyberdi To‘xtaboyev (1932–2021) — O‘zbekiston xalq yozuvchisi, bolalar va o‘smirlar adabiyotining yirik vakili.",
    "summary": "Hoshimjon ismli bolaning sehrli qalpoqcha bilan boshidan kechirgan kulgili va tarbiyaviy sarguzashtlari haqida roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/6671947-L.jpg"
  },
  "shirin qovunlar mamlakati": {
    "year": "1986-yil",
    "category": "uzbek",
    "authorBio": "Xudoyberdi To‘xtaboyev (1932–2021) — asarlari o‘nlab xorijiy tillarga tarjima qilingan sevimli bolalar yozuvchisi.",
    "summary": "Halol mehnat, do‘stlik va tabiatga muhabbatni ertaknamo sarguzashtlar orqali o‘rgatuvchi qiziqarli roman."
  },
  "shaytanat": {
    "year": "1992-yil",
    "category": "uzbek",
    "authorBio": "Tohir Malik (1946–2019) — O‘zbekiston xalq yozuvchisi, detektiv va ma’rifiy asarlar ustasi.",
    "summary": "Asadbek va uning atrofidagi voqealar orqali jinoyat olamining halokatli oqibatlari hamda insoniy pushaymonlikni ochib beruvchi mashhur roman."
  },
  "alvido bolalik": {
    "year": "1989-yil",
    "category": "uzbek",
    "authorBio": "Tohir Malik (1946–2019) — yoshlar tarbiyasi va axloqiy masalalarga bag‘ishlangan asarlari bilan tanilgan adib.",
    "summary": "O‘smirlarning hayotiy tanlovlari, oila tarbiyasi va noto‘g‘ri do‘stlarning ta’siridan ogohlantiruvchi ta’sirli qissa.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/%D0%91%D1%83%D0%B8%D0%B4%D1%8B.png/500px-%D0%91%D1%83%D0%B8%D0%B4%D1%8B.png?utm_source=ru.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "odamiylik mulki": {
    "year": "2006-yil",
    "category": "uzbek",
    "authorBio": "Tohir Malik (1946–2019) — badiiy ijod bilan birga axloq va ma’naviyat targ‘ibotchisi bo‘lgan adib.",
    "summary": "Insoniy fazilatlar, odob-axloq, halollik, sabr va ota-onaga hurmat haqida qimmatli ma’rifiy-axloqiy asar."
  },
  "xamsa": {
    "year": "1485-yil",
    "category": "uzbek",
    "authorBio": "Alisher Navoiy (1441–1501) — buyuk o‘zbek shoiri, mutafakkir va davlat arbobi, turkiy adabiyot asoschisi.",
    "summary": "Besh buyuk dostondan («Hayrat ul-abror», «Farhod va Shirin», «Layli va Majnun», «Sab’ai sayyor», «Saddi Iskandariy») iborat jahonshumul asar.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/1/15/File-0111Navoii.jpeg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "boburnoma": {
    "year": "1530-yil",
    "category": "uzbek",
    "authorBio": "Zahiriddin Muhammad Bobur (1483–1530) — buyuk shoir, sarkarda, tarixchi va Boburiylar davlati asoschisi.",
    "summary": "Markaziy Osiyo, Afg‘oniston va Hindiston tarixi, geografiyasi, tabiati hamda madaniyati haqida jahon miqyosidagi memuar asar.",
    "coverUrl": "https://covers.openlibrary.org/b/id/4503024-L.jpg"
  },
  "o'zbekiston — mening uyim": {
    "year": "1983-yil",
    "category": "uzbek",
    "authorBio": "Abdulla Oripov (1941–2016) — O‘zbekiston Qahramoni, O‘zbekiston davlat madhiyasi muallifi, xalq shoiri.",
    "summary": "Vatanparvarlik, inson qadri, milliy g‘urur va hayot falsafasini yuksak badiiy tilda ifodalovchi she’rlar to‘plami.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Minnikhanov_on_Vladimir_Putin%27s_state_visit_to_Uzbekistan_%282024-05-27%29_11_%28cropped%29.jpg/500px-Minnikhanov_on_Vladimir_Putin%27s_state_visit_to_Uzbekistan_%282024-05-27%29_11_%28cropped%29.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "ruhlar isyoni": {
    "year": "1979-yil",
    "category": "uzbek",
    "authorBio": "Erkin Vohidov (1936–2016) — O‘zbekiston Qahramoni, xalq shoiri, dramaturg va tarjimon.",
    "summary": "Inson erki, jasorat va adolat uchun kurashni bengal shoiri Nazrul Islom hayoti misolida kuylagan mashhur doston.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Erkin_Vohidov_6.jpg/500px-Erkin_Vohidov_6.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "chinor": {
    "year": "1969-yil",
    "category": "uzbek",
    "authorBio": "Asqad Muxtor (1920–1997) — O‘zbekiston xalq yozuvchisi, shoir va falsafiy nasr ustasi.",
    "summary": "Ochil buva va uning avlodlari taqdiri orqali oilaviy rishtalar, zamonlar almashinuvi va hayotiy donishmandlik haqida roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/AsqadMuxtorYozuvchi.jpg/500px-AsqadMuxtorYozuvchi.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "qora ko'zlar": {
    "year": "1966-yil",
    "category": "uzbek",
    "authorBio": "Pirimqul Qodirov (1928–2010) — tarixiy va zamonaviy mavzularda yuksak saviyali romanlar yaratgan adib.",
    "summary": "Qishloq va shahar hayoti chorrahasidagi yoshlar taqdiri, muhabbat va kasbga sadoqat haqida roman."
  },
  "o'n sakkizga kirmagan kim bor": {
    "year": "1965-yil",
    "category": "uzbek",
    "authorBio": "Shukur Xolmirzayev (1940–2005) — O‘zbekiston xalq yozuvchisi, tabiat va inson ruhiyati bilimdoni.",
    "summary": "Yoshlik orzulari, ilk muhabbat va halol insoniy munosabatlarni Surxondaryo tabiati fonida tasvirlovchi qissa."
  },
  "olabo'ji": {
    "year": "1991-yil",
    "category": "uzbek",
    "authorBio": "Shukur Xolmirzayev (1940–2005) — o‘zbek hikoyachiligida realistik va samimiy uslub asoschilaridan biri.",
    "summary": "Inson vijdonining sinovi, erkinlik va jamiyatdagi ma’naviy ziddiyatlarni yorituvchi ta’sirli roman."
  },
  "shovqin": {
    "year": "2011-yil",
    "category": "uzbek",
    "authorBio": "Erkin A’zam (1950-y.t.) — O‘zbekiston xalq yozuvchisi, zamonaviy kino va nasrning yorqin vakili.",
    "summary": "Zamonaviy shahar hayotidagi shovqin-suron ichida o‘zligini izlayotgan inson ruhiyati haqida teran roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Erkin_A%CA%BCzam.jpg/500px-Erkin_A%CA%BCzam.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "oydin kechalar": {
    "year": "1986-yil",
    "category": "uzbek",
    "authorBio": "Erkin A’zam — nozik yumor va psixologik tahlilni uyg‘unlashtirgan mashhur yozuvchi.",
    "summary": "Yoshlar hayoti, samimiy do‘stlik va oddiy insoniy quvonchlarni nafis til bilan tasvirlovchi qissalar to‘plami.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Erkin_A%CA%BCzam.jpg/500px-Erkin_A%CA%BCzam.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "boqiy darbadar": {
    "year": "2010-yil",
    "category": "uzbek",
    "authorBio": "Isajon Sulton (1967-y.t.) — O‘zbekiston xalq yozuvchisi, falsafiy-ramziy nasr vakili.",
    "summary": "Insonning bu dunyodagi o‘rni, ruhiy izlanishlari, ezgulik va yovuzlik o‘rtasidagi abadiy kurash haqida falsafiy roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/%D0%98%D1%81%D0%B0%D0%B6%D0%BE%D0%BD_%D0%A1%D1%83%D0%BB%D1%82%D0%BE%D0%BD._%D0%A4%D0%BE%D1%82%D0%BE..jpg/500px-%D0%98%D1%81%D0%B0%D0%B6%D0%BE%D0%BD_%D0%A1%D1%83%D0%BB%D1%82%D0%BE%D0%BD._%D0%A4%D0%BE%D1%82%D0%BE..jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "muvozanat": {
    "year": "2003-yil",
    "category": "uzbek",
    "authorBio": "Ulug‘bek Hamdam (1968-y.t.) — zamonaviy o‘zbek romanchiligining yetakchi vakillaridan biri, adabiyotshunos.",
    "summary": "Yangi davr o‘zgarishlari sharoitida Yusuf obrazi orqali ruhiy muvozanat va ma’naviy qadriyatlarni saqlash muammosini yorituvchi roman."
  },
  "isyon va itoat": {
    "year": "2006-yil",
    "category": "uzbek",
    "authorBio": "Ulug‘bek Hamdam — chuqur falsafiy va ruhiy tahlilga boy romanlar muallifi.",
    "summary": "Insonning o‘z taqdiri, e’tiqodi va jamiyat qonunlari oldidagi murakkab ruhiy tanlovlari haqida roman."
  },
  "qora kitob": {
    "year": "1996-yil",
    "category": "uzbek",
    "authorBio": "Nazar Eshonqul (1962-y.t.) — zamonaviy o‘zbek nasrida modernist va falsafiy hikoya janrining yetakchi vakili.",
    "summary": "Inson qalbidagi ziddiyatlar, ma’naviy bo‘shliq va yovuzlikning ildizlarini ramziy obrazlar orqali tahlil qiluvchi qissa.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Nazar_Eshonqul.png/500px-Nazar_Eshonqul.png?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "maymun yetaklagan odam": {
    "year": "1991-yil",
    "category": "uzbek",
    "authorBio": "Nazar Eshonqul — jahon adabiyoti an’analari bilan milliy ruhni uyg‘unlashtirgan adib.",
    "summary": "Ijodkor ruhiyati, erkinlik va hayot mazmuni haqidagi chuqur falsafiy hikoyalar to‘plami.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Nazar_Eshonqul.png/500px-Nazar_Eshonqul.png?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "o'lmas qoyalar": {
    "year": "1981-yil",
    "category": "uzbek",
    "authorBio": "Mamadali Mahmudov (Evril Turon, 1940–2020) — tarixiy romanlar muallifi, vatanparvar adib.",
    "summary": "Markaziy Osiyo xalqlarining ozodlik va milliy g‘urur uchun olib borgan kurashlarini aks ettiruvchi tarixiy roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Forish_tumani.jpg/500px-Forish_tumani.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "karvon": {
    "year": "1968-yil",
    "category": "uzbek",
    "authorBio": "Mirkarim Osim (1907–1984) — o‘zbek tarixiy qissa janrining asoschilaridan biri.",
    "summary": "O‘rta asrlar tarixiy siymolari, ilm-fan va madaniyat rivojiga hissa qo‘shgan ajdodlar hayotidan hikoya qiluvchi qissa."
  },
  "sarbadorlar": {
    "year": "1989-yil",
    "category": "uzbek",
    "authorBio": "Muhammad Ali (1942-y.t.) — O‘zbekiston xalq yozuvchisi, yirik tarixiy roman-dilogiyalar muallifi.",
    "summary": "XIV asr Samarqanddagi sarbadorlar harakati, xalq jasorati va mustaqillikka intilish haqidagi epik tarixiy roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Maulana_Muhammad_Ali.jpg/500px-Maulana_Muhammad_Ali.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "ulug' saltanat": {
    "year": "2003-yil",
    "category": "uzbek",
    "authorBio": "Muhammad Ali — Sohibqiron Amir Temur davri haqida yirik epik asarlar yaratgan yozuvchi.",
    "summary": "Amir Temur saltanatining barpo etilishi, davlatchilik tizimi, adolat va ilm-fan ravnaqi haqida keng ko‘lamli roman.",
    "coverUrl": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Timur_reconstruction03.jpg/500px-Timur_reconstruction03.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail"
  },
  "saylanma she'rlar": {
    "year": "1996-yil",
    "category": "uzbek",
    "authorBio": "Muhammad Yusuf (1954–2001) — O‘zbekiston xalq shoiri, samimiy va yurakka yaqin she’rlar muallifi.",
    "summary": "Vatan, ona, muhabbat va xalq hayoti haqidagi sodda, ta’sirchan va qo‘shiqqa aylangan mashhur she’rlar to‘plami.",
    "coverUrl": "https://covers.openlibrary.org/b/id/717634-L.jpg"
  },
  "turkiy guliston yoxud axloq": {
    "year": "1913-yil",
    "category": "uzbek",
    "authorBio": "Abdulla Avloniy (1878–1934) — jadid pedagogi, shoir, dramaturg va zamonaviy ta’lim asoschilaridan biri.",
    "summary": "Tarbiya, axloq, ilm, halollik va vatanparvarlik fazilatlarini yoshlarga sodda hamda ibratli tilda tushuntiruvchi ma’rifiy asar.",
    "coverUrl": "https://upload.wikimedia.org/wikipedia/commons/9/91/Abdulla_Avloniy_2026_stamp_of_Uzbekistan.jpg?utm_source=uz.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled"
  },
  "jinoyat va jazo": {
    "year": "1866-yil",
    "category": "foreign",
    "authorBio": "Fyodor Dostoyevskiy (1821–1881) — rus adabiyoti va jahon psixologik romanchiligining buyuk darg‘asi.",
    "summary": "Kambag‘al talaba Raskolnikovning jinoyatidan keyingi vijdon azobi, axloqiy tavba va ruhiy poklanish yo‘lini yorituvchi shoh asar.",
    "coverUrl": "https://covers.openlibrary.org/b/id/15183762-L.jpg"
  },
  "aka-uka karamazovlar": {
    "year": "1880-yil",
    "category": "foreign",
    "authorBio": "Fyodor Dostoyevskiy (1821–1881) — inson qalbining eng teran falsafiy ziddiyatlarini ochib bergan buyuk yozuvchi.",
    "summary": "E’tiqod, shubha, erkin iroda va axloqiy mas’uliyat masalalarini uch aka-uka taqdiri orqali tahlil qiluvchi falsafiy roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/11263774-L.jpg"
  },
  "urush va tinchlik": {
    "year": "1869-yil",
    "category": "foreign",
    "authorBio": "Lev Tolstoy (1828–1910) — jahon adabiyotining eng buyuk realist yozuvchisi va mutafakkirlaridan biri.",
    "summary": "Napoleon urushlari davrida bir necha oila taqdiri orqali muhabbat, tarix, insoniylik va hayot mazmunini tasvirlovchi roman-epopeya.",
    "coverUrl": "https://covers.openlibrary.org/b/id/12621906-L.jpg"
  },
  "anna karenina": {
    "year": "1878-yil",
    "category": "foreign",
    "authorBio": "Lev Tolstoy (1828–1910) — inson ruhiyati va jamiyat hayotini benazir aniqlik bilan yoritgan adib.",
    "summary": "Oila, muhabbat, jamiyat qoidalari va shaxsiy baxt izlash o‘rtasidagi dramatik ziddiyatlar haqida klassik roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/15310602-L.jpg"
  },
  "usta va margarita": {
    "year": "1967-yil",
    "category": "foreign",
    "authorBio": "Mixail Bulgakov (1891–1940) — XX asr rus adabiyotining yirik satirik yozuvchisi va dramaturgi.",
    "summary": "Fantastika, satira va falsafani birlashtirgan holda ijod erkinligi, sadoqatli muhabbat va adolat g‘oyalarini kuylovchi roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/15013644-L.jpg"
  },
  "1984": {
    "year": "1949-yil",
    "category": "foreign",
    "authorBio": "Jorj Oruell (1903–1950) — ingliz yozuvchisi va jurnalisti, mashhur antiutopik romanlar muallifi.",
    "summary": "Totalitar nazorat, haqiqatni buzish va fikr erkinligining cheklanishini Uinston Smit taqdiri orqali ko‘rsatuvchi antiutopiya.",
    "coverUrl": "https://covers.openlibrary.org/b/id/9267242-L.jpg"
  },
  "molxona": {
    "year": "1945-yil",
    "category": "foreign",
    "authorBio": "Jorj Oruell (1903–1950) — siyosiy satira va ijtimoiy tanqid ustasi.",
    "summary": "Fermadagi hayvonlar qo‘zg‘oloni allegoriyasi orqali hokimiyatning buzilishi va tengsizlikning qayta paydo bo‘lishini fosh etuvchi qissa.",
    "coverUrl": "https://covers.openlibrary.org/b/id/11261770-L.jpg"
  },
  "graf monte-kristo": {
    "year": "1844-yil",
    "category": "foreign",
    "authorBio": "Aleksandr Dyuma (1802–1870) — fransuz adabiyotida tarixiy-sarguzasht romanlarning tengsiz ustasi.",
    "summary": "Nohaq qamalgan Edmond Dantesning qochishi, boylikka erishishi va adolatli qasosi haqidagi mashhur sarguzasht roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8851690-L.jpg"
  },
  "uch mushketyor": {
    "year": "1844-yil",
    "category": "foreign",
    "authorBio": "Aleksandr Dyuma (1802–1870) — «Barcha bir kishi uchun, bir kishi barcha uchun» shiorini abadiylashtirgan adib.",
    "summary": "D’Artanyan va uch sadoqatli do‘stning jasorat, do‘stlik va saroy fitnalariga qarshi sarguzashtlari haqida roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/15079464-L.jpg"
  },
  "xorlanganlar": {
    "year": "1862-yil",
    "category": "foreign",
    "authorBio": "Viktor Gyugo (1802–1885) — fransuz romantizmining buyuk vakili, shoir, dramaturg va romanchisi.",
    "summary": "Jan Valjan taqdiri orqali mehr-shafqat, adolat, kechirimlilik va insonning qayta tug‘ilishi haqidagi ulug‘ roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/12721865-L.jpg"
  },
  "alkimyogar": {
    "year": "1988-yil",
    "category": "foreign",
    "authorBio": "Paulo Koelo (1947-y.t.) — braziliyalik mashhur yozuvchi, asarlari 80 dan ortiq tilga tarjima qilingan.",
    "summary": "Cho‘pon yigit Santyagoning o‘z orzusi — Shaxsiy Taqdiri ortidan qilgan sayohati va ichki o‘zlikni kashf etishi haqida falsafiy qissa.",
    "coverUrl": "https://covers.openlibrary.org/b/id/11556106-L.jpg"
  },
  "kichkina shahzoda": {
    "year": "1943-yil",
    "category": "foreign",
    "authorBio": "Antuan de Sent-Ekzyuperi (1900–1944) — fransuz yozuvchisi va uchuvchi, jahon adabiyotining yorqin siymosi.",
    "summary": "Do‘stlik, mas’uliyat, muhabbat va bolalarcha beg‘ubor dunyoqarash haqida kattalar hamda bolalar uchun falsafiy ertak.",
    "coverUrl": "https://covers.openlibrary.org/b/id/10746692-L.jpg"
  },
  "atom odatlar": {
    "year": "2018-yil",
    "category": "foreign",
    "authorBio": "Jeyms Klir (1986-y.t.) — amerikalik muallif, odatlar shakllanishi va samaradorlik bo‘yicha yetakchi mutaxassis.",
    "summary": "Har kuni 1 foizga yaxshilanish orqali foydali odatlarni shakllantirish, zararli odatlardan qutulish va katta natijalarga erishish tizimi.",
    "coverUrl": "https://covers.openlibrary.org/b/id/12539702-L.jpg"
  },
  "chol va dengiz": {
    "year": "1952-yil",
    "category": "foreign",
    "authorBio": "Ernest Xeminguey (1899–1961) — Nobel mukofoti laureati, amerikalik buyuk yozuvchi va jurnalist.",
    "summary": "Keksa baliqchi Santyagoning ulkan baliq bilan kurashi orqali inson irodasi, sabr va g‘ururini ulug‘lovchi qissa.",
    "coverUrl": "https://covers.openlibrary.org/b/id/463307-L.jpg"
  },
  "buyuk getsbi": {
    "year": "1925-yil",
    "category": "foreign",
    "authorBio": "F. Skott Fitsjerald (1896–1940) — «Jaz asri»ni mahorat bilan tasvirlagan amerikalik klassik yozuvchi.",
    "summary": "1920-yillar Amerikasi fonida orzu, boylik, illyuziya va javobsiz muhabbat fojiasini aks ettiruvchi roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/10590366-L.jpg"
  },
  "andisha va g'urur": {
    "year": "1813-yil",
    "category": "foreign",
    "authorBio": "Jeyn Osten (1775–1817) — ingliz adabiyotida nozik yumor va ijtimoiy kuzatishlari bilan mashhur yozuvchi.",
    "summary": "Elizabet Bennet va janob Darsi munosabatlari orqali xurofot, g‘urur va chin muhabbat haqidagi klassik roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/14348537-L.jpg"
  },
  "yuz yil tanholikda": {
    "year": "1967-yil",
    "category": "foreign",
    "authorBio": "Gabriel Garsia Markes (1927–2014) — Nobel mukofoti laureati, sehrli realizm yo‘nalishining buyuk vakili.",
    "summary": "Makondo shahridagi Buendia oilasining yetti avlodi tarixi orqali xotira, sevgi va tanholikni tasvirlovchi roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/15332241-L.jpg"
  },
  "o'tgan shamollar bilan": {
    "year": "1936-yil",
    "category": "foreign",
    "authorBio": "Margaret Mitchell (1900–1949) — Pulitser mukofoti sovrindori, amerikalik yozuvchi va jurnalist.",
    "summary": "Amerika fuqarolar urushi fonida irodali Skarlett O’Xaraning omon qolish, muhabbat va o‘zgarishlar yo‘lidagi kurashi.",
    "coverUrl": "https://covers.openlibrary.org/b/id/14817133-L.jpg"
  },
  "dorian greyning portreti": {
    "year": "1890-yil",
    "category": "foreign",
    "authorBio": "Oskar Uayld (1854–1900) — irlandiyalik yozuvchi, shoir va o‘tkir aforizmlar ustasi.",
    "summary": "Go‘zallik va abadiy yoshlik ortidan quvgan Dorian Greyning o‘z vijdoni va axloqidan uzoqlashishi haqida falsafiy roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/14314858-L.jpg"
  },
  "evrilish": {
    "year": "1915-yil",
    "category": "foreign",
    "authorBio": "Frans Kafka (1883–1924) — XX asr jahon adabiyotida absurd va psixologik proza ustasi.",
    "summary": "Gregor Zamzaning kutilmagan o‘zgarishi orqali yolg‘izlik, begonalashuv va oiladagi sovuqqonlikni ochib beruvchi qissa.",
    "coverUrl": "https://covers.openlibrary.org/b/id/6889547-L.jpg"
  },
  "shamol ortidan yugurib": {
    "year": "2003-yil",
    "category": "foreign",
    "authorBio": "Xolid Husayniy (1965-y.t.) — afg‘on-amerikalik yozuvchi va shifokor, xalqaro bestsellerlar muallifi.",
    "summary": "Amir va Hasan do‘stligi, xiyonat, gunohdan forig‘ bo‘lish va sadoqat haqidagi chuqur ta’sirli roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/14846827-L.jpg"
  },
  "ming quyosh yog'dusi": {
    "year": "2007-yil",
    "category": "foreign",
    "authorBio": "Xolid Husayniy — insoniy mehr va matonatni yuksak samimiyat bilan yorituvchi mashhur adib.",
    "summary": "Ikki ayol — Maryam va Laylo o‘rtasidagi sadoqat, sabr-toqat va umid haqida yurakni larzaga soluvchi roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8579790-L.jpg"
  },
  "sherlok xolms haqida hikoyalar": {
    "year": "1892-yil",
    "category": "foreign",
    "authorBio": "Ser Artur Konan Doyl (1859–1930) — shotlandiyalik yozuvchi va shifokor, detektiv janr klassigi.",
    "summary": "Buyuk izquvar Sherlok Xolms va doktor Vatsonning mantiq, kuzatuvchanlik va deduksiya yordamida ochgan sirli jinoyatlari.",
    "coverUrl": "https://covers.openlibrary.org/b/id/6717853-L.jpg"
  },
  "martin iden": {
    "year": "1909-yil",
    "category": "foreign",
    "authorBio": "Jek London (1876–1916) — amerikalik mashhur yozuvchi, sarguzasht va ruhiy kurash haqidagi asarlar muallifi.",
    "summary": "Oddiy dengizchining o‘z ustida tinimsiz ishlab mashhur yozuvchi bo‘lishi va jamiyat illyuziyalaridan hafsalasi pir bo‘lishi.",
    "coverUrl": "https://covers.openlibrary.org/b/id/9223765-L.jpg"
  },
  "oq tish": {
    "year": "1906-yil",
    "category": "foreign",
    "authorBio": "Jek London (1876–1916) — tabiat va tirik qolish irodasini mahorat bilan tasvirlagan adib.",
    "summary": "Yovvoyi tabiatda ulg‘aygan bo‘ri-itning odamlar bilan to‘qnashuvi va mehr orqali sadoqatli do‘stga aylanishi haqida roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8236920-L.jpg"
  },
  "boy ota, kambag'al ota": {
    "year": "1997-yil",
    "category": "foreign",
    "authorBio": "Robert Kiyosaki (1947-y.t.) — amerikalik tadbirkor, investor va moliyaviy savodxonlik targ‘ibotchisi.",
    "summary": "Aktiv va passivlar farqi, investitsiya, tadbirkorlik fikrlashi va moliyaviy erkinlik asoslarini sodda tilda tushuntiruvchi kitob.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8315302-L.jpg"
  },
  "muvaffaqiyatli insonlarning 7 ko'nikmasi": {
    "year": "1989-yil",
    "category": "foreign",
    "authorBio": "Stiven Kovi (1932–2012) — amerikalik professor, liderlik va shaxsiy rivojlanish bo‘yicha dunyoga mashhur muallif.",
    "summary": "Proaktivlik, maqsadni aniq belgilash, ustuvorlik berish va hamkorlik orqali shaxsiy hamda kasbiy samaradorlikka erishish qo‘llanmasi.",
    "coverUrl": "https://covers.openlibrary.org/b/id/10858579-L.jpg"
  },
  "o'yla va boy bo'l": {
    "year": "1937-yil",
    "category": "foreign",
    "authorBio": "Napoleon Xill (1883–1970) — shaxsiy muvaffaqiyat adabiyoti asoschilaridan biri, amerikalik muallif.",
    "summary": "Maqsadga sodiqlik, qat’iyat, tasavvur va to‘g‘ri fikrlash tamoyillari orqali katta yutuqlarga erishish falsafasi.",
    "coverUrl": "https://covers.openlibrary.org/b/id/14542536-L.jpg"
  },
  "do'st orttirish va odamlarga ta'sir o'tkazish": {
    "year": "1936-yil",
    "category": "foreign",
    "authorBio": "Deyl Karnegi (1888–1955) — kommunikatsiya, notiqlik va shaxslararo munosabatlar bo‘yicha mashhur o‘qituvchi.",
    "summary": "Tinglash madaniyati, samimiy e’tibor, nizolarni hal qilish va insonlar bilan samarali muloqot qurish sirlari.",
    "coverUrl": "https://covers.openlibrary.org/b/id/13314878-L.jpg"
  },
  "tez va sekin fikrlash": {
    "year": "2011-yil",
    "category": "foreign",
    "authorBio": "Daniel Kaneman (1934–2024) — iqtisodiyot bo‘yicha Nobel mukofoti laureati, kognitiv psixolog.",
    "summary": "Inson miyasidagi tezkor (intuitiv) va sekin (mantiqiy) fikrlash tizimlari hamda qaror qabul qilishdagi kognitiv xatolar tahlili.",
    "coverUrl": "https://covers.openlibrary.org/b/id/13290711-L.jpg"
  },
  "sapiens: insoniyatning qisqacha tarixi": {
    "year": "2011-yil",
    "category": "foreign",
    "authorBio": "Yuval Noy Xarari (1976-y.t.) — isroillik tarixchi, professor va jahon bestsellerlari muallifi.",
    "summary": "Homo sapiensning kognitiv, qishloq xo‘jaligi va ilmiy inqiloblar orqali bugungi sivilizatsiyagacha bosib o‘tgan yo‘li.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8634250-L.jpg"
  },
  "noldan birga": {
    "year": "2014-yil",
    "category": "foreign",
    "authorBio": "Piter Til (1967-y.t.) — PayPal hammuassisi, investor va texnologiya sohasidagi tadbirkor.",
    "summary": "Startaplar qanday qilib mavjud narsani nusxalash o‘rniga butunlay yangi qiymat va innovatsiya yaratishi haqida kitob.",
    "coverUrl": "https://covers.openlibrary.org/b/id/9002334-L.jpg"
  },
  "yengilmas startap": {
    "year": "2011-yil",
    "category": "foreign",
    "authorBio": "Erik Ris (1978-y.t.) — amerikalik tadbirkor va Lean Startup metodologiyasi yaratuvchisi.",
    "summary": "MVP yaratish, tezkor tajriba o‘tkazish va mijozlar fikri asosida mahsulotni rivojlantirish strategiyasi.",
    "coverUrl": "https://covers.openlibrary.org/b/id/7104760-L.jpg"
  },
  "diqqat (deep work)": {
    "year": "2016-yil",
    "category": "foreign",
    "authorBio": "Kel Nyuport (1982-y.t.) — Jorjtaun universiteti kompyuter fanlari professori va muallif.",
    "summary": "Chalg‘ituvchi omillarga to‘la dunyoda chuqur diqqatni jamlash, murakkab ko‘nikmalarni tez egallash va sifatli natija chiqarish usullari.",
    "coverUrl": "https://covers.openlibrary.org/b/id/7988607-L.jpg"
  },
  "esensializm": {
    "year": "2014-yil",
    "category": "foreign",
    "authorBio": "Greg Makkeon — britaniyalik biznes strateg va muallif, samaradorlik bo‘yicha ma’ruzachi.",
    "summary": "«Kamroq, lekin yaxshiroq» tamoyili asosida faqat eng muhim ishlarga e’tibor qaratish va ortiqcha yukdan xalos bo‘lish.",
    "coverUrl": "https://covers.openlibrary.org/b/id/7285986-L.jpg"
  },
  "o'zgarishlar shahridagi qiz": {
    "year": "1868-yil",
    "category": "foreign",
    "authorBio": "Luyza Mey Alkott (1832–1888) — amerikalik yozuvchi, «Kichik ayollar» asari bilan dunyoga tanilgan.",
    "summary": "Oila birligi, orzular, mehnatsevarlik va to‘rt opa-singilning mustaqil shaxs bo‘lib ulg‘ayishi haqidagi klassik qissa.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8775559-L.jpg"
  },
  "farengeyt bo'yicha 451 daraja": {
    "year": "1953-yil",
    "category": "foreign",
    "authorBio": "Rey Bredberi (1920–2012) — amerikalik mashhur ilmiy-fantastik va falsafiy yozuvchi.",
    "summary": "Kitoblar taqiqlangan va yoqib yuboriladigan jamiyatda bilim, fikr erkinligi va insoniyat xotirasini asrash haqida antiutopiya.",
    "coverUrl": "https://covers.openlibrary.org/b/id/12993656-L.jpg"
  },
  "ajoyib yangi dunyo": {
    "year": "1932-yil",
    "category": "foreign",
    "authorBio": "Oldos Xaksli (1894–1963) — ingliz yozuvchisi va faylasufi, zamonaviy antiutopiya ustasi.",
    "summary": "Texnologiya va sun’iy rohat orqali erkin fikr so‘ndirilgan kelajak jamiyatining tanqidiy tasviri.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8231823-L.jpg"
  },
  "robinzon kruzo": {
    "year": "1719-yil",
    "category": "foreign",
    "authorBio": "Daniel Defo (1660–1731) — ingliz yozuvchisi va jurnalisti, ingliz romani asoschilaridan biri.",
    "summary": "Kimsasiz orolda qolgan dengizchining matonat, aql-idrok va mehnat yordamida hayotni qayta qurishi haqida sarguzasht roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/368541-L.jpg"
  },
  "guliverning sayohatlari": {
    "year": "1726-yil",
    "category": "foreign",
    "authorBio": "Jonatan Svift (1667–1745) — irlandiyalik yozuvchi va buyuk satirik.",
    "summary": "G‘aroyib mamlakatlarga sayohatlar orqali inson tabiatidagi nuqsonlar va jamiyat adolatsizliklarini hajv qiluvchi roman.",
    "coverUrl": "https://covers.openlibrary.org/b/id/12717083-L.jpg"
  },
  "don kixot": {
    "year": "1605-yil",
    "category": "foreign",
    "authorBio": "Migel de Servantes (1547–1616) — ispan adabiyotining eng buyuk yozuvchisi, zamonaviy roman otasi.",
    "summary": "Olijanob orzular va haqiqiy dunyo to‘qnashuvini Don Kixot hamda Sancho Pansa sarguzashtlari orqali ko‘rsatuvchi asar.",
    "coverUrl": "https://covers.openlibrary.org/b/id/13846974-L.jpg"
  },
  "iliada": {
    "year": "mil.avv. VIII asr",
    "category": "foreign",
    "authorBio": "Gomer — qadimgi yunon adabiyotining afsonaviy shoiri, Yevropa epik she’riyati asoschisi.",
    "summary": "Troya urushi, qahramonlik, g‘urur, g‘azab va insoniy taqdir haqidagi qadimgi epik doston.",
    "coverUrl": "https://covers.openlibrary.org/b/id/12621988-L.jpg"
  },
  "ilohiy komediya": {
    "year": "1321-yil",
    "category": "foreign",
    "authorBio": "Dante Aligyeri (1265–1321) — italyan adabiyoti va Uyg‘onish davrining buyuk shoiri.",
    "summary": "Inson ruhining adolat, tavba va ma’naviy kamolot sari Do‘zax, A’rof va Jannat orqali ramziy sayohati.",
    "coverUrl": "https://covers.openlibrary.org/b/id/13551619-L.jpg"
  },
  "gamlet": {
    "year": "1601-yil",
    "category": "foreign",
    "authorBio": "Uilyam Shekspir (1564–1616) — ingliz dramaturgi va shoiri, jahon teatr san’atining buyuk dahosi.",
    "summary": "Xiyonat, qasos, shubha va «Yo hayot, yo mamot» savolini o‘rtaga tashlovchi o‘lmas fojia.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8281954-L.jpg"
  },
  "otello": {
    "year": "1604-yil",
    "category": "foreign",
    "authorBio": "Uilyam Shekspir (1564–1616) — inson ehtiroslari va fojialarini benazir mahorat bilan tasvirlagan adib.",
    "summary": "Rashk, fitna, ishonch va pok muhabbatning fojiali to‘qnashuvini aks ettiruvchi mashhur drama.",
    "coverUrl": "https://covers.openlibrary.org/b/id/7165018-L.jpg"
  },
  "baxtiyorlik falsafasi": {
    "year": "mil. 58-yil",
    "category": "foreign",
    "authorBio": "Lutsiy Anney Seneka (mil.avv. 4 – mil. 65) — qadimgi Rim faylasufi, stoitsizm maktabining yorqin vakili.",
    "summary": "Xotirjamlik, vaqtni qadrlash, aql bilan yashash va ichki muvozanatni saqlash haqidagi stoik falsafiy fikrlar.",
    "coverUrl": "https://covers.openlibrary.org/b/id/103759-L.jpg"
  },
  "o'zimga maktublar": {
    "year": "mil. 180-yil",
    "category": "foreign",
    "authorBio": "Mark Avreliy (121–180) — Rim imperatori va stoik faylasuf, tarixdagi donishmand hukmdorlardan biri.",
    "summary": "Shaxsiy kundalik sifatida yozilgan, intizom, vazminlik, halollik va qiyinchiliklarga matonat bilan qarash saboqlari.",
    "coverUrl": "https://covers.openlibrary.org/b/id/211529-L.jpg"
  },
  "sun'iy intellekt asri": {
    "year": "2018-yil",
    "category": "foreign",
    "authorBio": "Kay-Fu Li — sun’iy intellekt bo‘yicha yetakchi tadqiqotchi, Google China sobiq rahbari va investor.",
    "summary": "Sun’iy intellektning iqtisodiyot, ta’lim va kasblarga ta’siri hamda inson ijodkorligining kelajakdagi o‘rni haqida tahlil.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8276796-L.jpg"
  },
  "stiv jobs": {
    "year": "2011-yil",
    "category": "foreign",
    "authorBio": "Uolter Ayzekson — mashhur amerikalik biograf va jurnalist (Jobs, Eynshteyn, Ilon Mask biografiyalari muallifi).",
    "summary": "Apple asoschisi Stiv Jobsning hayoti, dizayn falsafasi, mukammallikka intilishi va texnologiya olamidagi inqiloblari.",
    "coverUrl": "https://covers.openlibrary.org/b/id/12374726-L.jpg"
  },
  "kuchli iroda (grit)": {
    "year": "2016-yil",
    "category": "foreign",
    "authorBio": "Anjela Dakvort — Pensilvaniya universiteti psixologiya professori va tadqiqotchi.",
    "summary": "Uzoq muddatli muvaffaqiyatda iste’doddan ko‘ra ko‘proq ishtiyoq va qat’iyat (grit) qanchalik hal qiluvchi rol o‘ynashini isbotlaydi.",
    "coverUrl": "https://covers.openlibrary.org/b/id/7438753-L.jpg"
  },
  "clean code": {
    "year": "2008-yil",
    "category": "it",
    "authorBio": "Robert C. Martin («Uncle Bob») — amerikalik dasturchi, Agile Manifesto hammuallifi va SOLID tamoyillari targ‘ibotchisi.",
    "summary": "O‘qilishi oson, toza va qo‘llab-quvvatlashga qulay kod yozish qoidalari: nomlash, funksiyalar, izohlar, testlar va refaktoring.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8065615-L.jpg"
  },
  "you don't know js": {
    "year": "2014-yil",
    "category": "it",
    "authorBio": "Kyle Simpson («getify») — amerikalik JavaScript dasturchi, o‘qituvchi va open-source loyihalar muallifi.",
    "summary": "JavaScript tilining ichki mexanizmlari: scope, closures, `this`, prototiplar, tiplar va asinxron dasturlash bo‘yicha chuqur qo‘llanma.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8117575-L.jpg"
  },
  "designing data-intensive applications": {
    "year": "2017-yil",
    "category": "it",
    "authorBio": "Martin Kleppmann — Kembrij universiteti tadqiqotchisi va taqsimlangan tizimlar (distributed systems) mutaxassisi.",
    "summary": "Ishonchli, kengayuvchan va barqaror ma’lumot tizimlarini loyihalash: DB indekslari, replikatsiya, sharding, tranzaksiyalar va streaming.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8434671-L.jpg"
  },
  "the pragmatic programmer": {
    "year": "1999-yil",
    "category": "it",
    "authorBio": "David Thomas va Andrew Hunt — Agile Manifesto hammualliflari, tajribali dasturchilar va maslahatchilar.",
    "summary": "Professional dasturchi tafakkuri, DRY tamoyili, avtomatlashtirish, debugging va uzoq muddatli kod sifatini saqlash bo‘yicha klassik asar.",
    "coverUrl": "https://covers.openlibrary.org/b/id/10143650-L.jpg"
  },
  "clean architecture": {
    "year": "2017-yil",
    "category": "it",
    "authorBio": "Robert C. Martin («Uncle Bob») — dasturiy ta’minot arxitekturasi va muhandislik madaniyati bo‘yicha mashhur muallif.",
    "summary": "SOLID tamoyillari, qatlamlar (layers), bog‘liqliklarni boshqarish va vaqt o‘tishi bilan oson kengayadigan arxitektura loyihalash.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8605114-L.jpg"
  },
  "grokking algorithms": {
    "year": "2016-yil",
    "category": "it",
    "authorBio": "Aditya Bhargava — dasturiy ta’minot muhandisi va illustratsiyali texnik maqolalar muallifi.",
    "summary": "Algoritmlar va ma’lumotlar tuzilmalarini rasmlar va sodda Python misollari yordamida oson o‘rganish bo‘yicha eng mashhur kitob.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8512926-L.jpg"
  },
  "introduction to algorithms (clrs)": {
    "year": "1990-yil",
    "category": "it",
    "authorBio": "MIT professorlari Thomas Cormen, Charles Leiserson, Ronald Rivest va Clifford Stein — algoritmlar nazariyasi klassiklari.",
    "summary": "Saralash, graflar, dinamik dasturlash, ochko‘z algoritmlar va murakkablik tahlili bo‘yicha akademik fundamental darslik.",
    "coverUrl": "https://covers.openlibrary.org/b/id/2341462-L.jpg"
  },
  "refactoring": {
    "year": "1999-yil",
    "category": "it",
    "authorBio": "Martin Fowler — Thoughtworks bosh olimi, dasturiy arxitektura va Agile metodologiyalari bo‘yicha yetakchi mutaxassis.",
    "summary": "Dastur ishlashini buzmasdan mavjud kod strukturasini yaxshilash, «code smell»larni aniqlash va xavfsiz refaktoring katalogi.",
    "coverUrl": "https://covers.openlibrary.org/b/id/7087623-L.jpg"
  },
  "design patterns (gang of four)": {
    "year": "1994-yil",
    "category": "it",
    "authorBio": "Erich Gamma, Richard Helm, Ralph Johnson va John Vlissides — «To‘rtlik to‘dasi» (GoF) nomi bilan mashhur mualliflar.",
    "summary": "Obyektga yo‘naltirilgan dasturlashda qayta ishlatiluvchi 23 ta klassik loyihalash andozasi (Singleton, Factory, Observer va h.k.).",
    "coverUrl": "https://covers.openlibrary.org/b/id/6601119-L.jpg"
  },
  "fluent python": {
    "year": "2015-yil",
    "category": "it",
    "authorBio": "Luciano Ramalho — Python Software Foundation a’zosi, Thoughtworks bosh maslahatchisi va tajribali Python o‘qituvchisi.",
    "summary": "Python tilini «pythonic» tarzda chuqur yozish: data model, generatorlar, dekoratorlar, metaprogramming va asyncio.",
    "coverUrl": "https://covers.openlibrary.org/b/id/8743408-L.jpg"
  },
  "django for professionals": {
    "year": "2020-yil",
    "category": "it",
    "authorBio": "William S. Vincent — Django Software Foundation kengashi a’zosi va Django bo‘yicha mashhur o‘quv kitoblar muallifi.",
    "summary": "Docker, PostgreSQL, autentifikatsiya, qidiruv, testlar va xavfsizlik bilan production darajadagi Django veb-ilovalar qurish.",
    "coverUrl": "https://covers.openlibrary.org/b/id/9395215-L.jpg"
  },
  "two scoops of django": {
    "year": "2013-yil",
    "category": "it",
    "authorBio": "Daniel va Audrey Feldroy — uzoq yillik Django dasturchilari va dasturiy muhandislik bo‘yicha maslahatchilar.",
    "summary": "Django va DRF loyihalarida best practice’lar: sozlamalar strukturasi, modellar, xavfsizlik, performance va test strategiyalari.",
    "coverUrl": "https://covers.openlibrary.org/b/id/11385173-L.jpg"
  },
  "learning react": {
    "year": "2017-yil",
    "category": "it",
    "authorBio": "Alex Banks va Eve Porcello — Moon Highway asoschilari, React, GraphQL va JavaScript bo‘yicha trenerlar.",
    "summary": "Zamonaviy React, komponentlar, hooks, state management, routing va samarali frontend ilovalar yaratish amaliyoti.",
    "coverUrl": "https://covers.openlibrary.org/b/id/10282783-L.jpg"
  },
  "effective typescript": {
    "year": "2019-yil",
    "category": "it",
    "authorBio": "Dan Vanderkam — Google sobiq dasturchisi, ochiq manbali loyihalar va TypeScript amaliyoti bo‘yicha mutaxassis.",
    "summary": "TypeScript tip tizimidan samarali foydalanish, tip xatolarini kamaytirish va kengayuvchan frontend/backend kod yozish bo‘yicha 83 ta maslahat.",
    "coverUrl": "https://covers.openlibrary.org/b/id/10677564-L.jpg"
  },
  "system design interview": {
    "year": "2020-yil",
    "category": "it",
    "authorBio": "Alex Xu — Twitter, Apple va Zynga kompaniyalarida ishlagan senior dasturchi va ByteByteGo asoschisi.",
    "summary": "Rate limiter, news feed, chat, URL shortener va distributed cache kabi yuqori yuklamali tizimlarni bosqichma-bosqich loyihalash.",
    "coverUrl": "https://covers.openlibrary.org/b/id/11916707-L.jpg"
  },
  "code complete": {
    "year": "1993-yil",
    "category": "it",
    "authorBio": "Steve McConnell — dasturiy muhandislik bo‘yicha tan olingan mutaxassis, Construx Software rahbari.",
    "summary": "Dastur tuzishning barcha bosqichlari: arxitektura, klasslar, funksiyalar, debugging, optimallashtirish va sifat nazorati.",
    "coverUrl": "https://covers.openlibrary.org/b/id/461500-L.jpg"
  },
  "the mythical man-month": {
    "year": "1975-yil",
    "category": "it",
    "authorBio": "Fred Brooks (1931–2022) — Turing mukofoti sovrindori, IBM OS/360 loyihasi rahbari.",
    "summary": "Dasturiy loyihalarni boshqarish, jamoa kommunikatsiyasi va «kechikayotgan loyihaga odam qo‘shish uni yanada kechiktirishi» qonuni.",
    "coverUrl": "https://covers.openlibrary.org/b/id/6915361-L.jpg"
  },
  "don't make me think": {
    "year": "2000-yil",
    "category": "it",
    "authorBio": "Steve Krug — UX va veb-qulaylik (usability) bo‘yicha dunyoga mashhur maslahatchi.",
    "summary": "Foydalanuvchiga o‘ylab o‘tirmasdan tushunarli bo‘ladigan interfeyslar, navigatsiya va UX dizayn qoidalarining sodda qo‘llanmasi.",
    "coverUrl": "https://covers.openlibrary.org/b/id/554640-L.jpg"
  },
  "domain-driven design": {
    "year": "2003-yil",
    "category": "it",
    "authorBio": "Eric Evans — murakkab biznes tizimlarini modellashtirish bo‘yicha dasturiy arxitektor va maslahatchi.",
    "summary": "Bounded Context, Entities, Value Objects, Aggregates va Ubiquitous Language yordamida murakkab domenlarni toza arxitekturada qurish.",
    "coverUrl": "https://covers.openlibrary.org/b/id/5548424-L.jpg"
  },
  "database internals": {
    "year": "2019-yil",
    "category": "it",
    "authorBio": "Alex Petrov — ma’lumotlar bazalari va taqsimlangan tizimlar bo‘yicha dasturchi va tadqiqotchi.",
    "summary": "B-Tree, LSM-Tree, WAL, konsensus algoritmlari va zamonaviy ma’lumotlar bazalari ichki qanday ishlashini tushuntiruvchi kitob.",
    "coverUrl": "https://covers.openlibrary.org/b/id/14572292-L.jpg"
  }
};

export function getBookExtraDetails(title: string): BookExtraDetails | null {
  return BOOK_DETAILS_MAP[title.trim().toLowerCase()] ?? null;
}

export function resolveBookCategory(title: string, meta = ""): BookCategory {
  const extra = getBookExtraDetails(title);
  if (extra) return extra.category;
  const lower = meta.toLowerCase();
  if (lower.includes("o'zbek") || lower.includes("ozbek")) return "uzbek";
  if (lower.includes("it va dasturlash")) return "it";
  return "foreign";
}
