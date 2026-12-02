import type { Messages } from "./en";

export const uz: Messages = {
  common: {
    free: "Bepul",
    paid: "Pullik",
    language: "Til",
    close: "Yopish",
  },
  models: {
    title: "Modelni tanlang",
    auto: "Avto",
    autoHint:
      "Siz uchun bepul modelni o‘zi tanlaydi. Hech qachon pul yechilmaydi.",
    thinking: "Mulohaza yuritadigan model",
    provider: "Provayder",
    via: "{route} orqali ulanadi",
    freeBadge: "Bepul",
    paidBadge: "Pullik model",
    freeHint:
      "Bepul model. Provayder so‘rovlar sonini cheklashi mumkin; shunda Solider keyingi bepul modelga o‘tadi.",
    paidHint:
      "Pullik model. Uning narxini platforma egasi to‘laydi, siz emas. Bu byudjet tugasa, Solider avtomatik bepul modelga o‘tadi.",
    fallbackTitle: "Zaxira provayderlar",
    fallbackHint:
      "Asosiy yo‘l so‘rovni rad etgandagina ishlatiladi. Hammasi bepul tarifda.",
    loading: "Modellar yuklanmoqda…",
    loadError: "Modellar ro‘yxatini yuklab bo‘lmadi.",
    none: "Hozircha model sozlanmagan.",
    nonProfit:
      "Solider notijorat loyiha. Bu yerda hech narsa uchun pul to‘lamaysiz.",
  },
  limits: {
    stopped:
      "Bepul limit tugagani uchun bajarilayotgan ish to‘xtadi. Tugallangan qismi saqlandi.",
    remaining: "Bugun yana {count} ta so‘rov qoldi.",
    reached:
      "Bugungi limit tugadi. U {time} yangilanadi. Ungacha boshqa bepul modelga o‘tishingiz mumkin.",
    resetsNow: "hozir",
    resetsIn: "{time} dan keyin",
    percentLeft: "Bepul limitning {percent}% qoldi. U {time} yangilanadi.",
    cutOff:
      "Bepul limit tugadi va bu javob uzilib qoldi. U {time} yangilanadi.",
    allowanceUsed: "Bepul limit tugadi. U {time} yangilanadi.",
    dismiss: "Yopish",
    freeForever:
      "Solider bepul va notijorat, shuning uchun limitlar faqat hamma uchun umumiy quvvatni himoya qiladi.",
    switchModel: "Boshqa modelni sinash",
    retry: "Qayta urinish",
  },
  errors: {
    generic: "Nimadir xato ketdi.",
    tryAgain: "Qayta urinish",
    tryAgainIn: "{time} dan keyin qayta urining",
    resetsIn: "{time} da yangilanadi",
    sameFailsAgain:
      "Xuddi shu suhbat bilan qayta urinish odatda yana xato beradi.",
    newTask: "Yangi vazifa",
    reconnect: "Qayta ulanish",
    stream: {
      quota:
        "Bepul model xizmatining limiti tugadi. Birozdan keyin qayta urinib ko‘ring yoki boshqa modelni tanlang.",
      denied:
        "Model provayderi so‘rovni rad etdi. Birozdan keyin qayta urinib ko‘ring yoki boshqa modelni tanlang.",
      rateLimited: "Model vaqtincha band. Biroz kutib, qayta urinib ko‘ring.",
      timeout:
        "Model javob berishga haddan tashqari uzoq vaqt oldi. Qayta urinib ko‘ring.",
      server:
        "Model provayderida server xatosi yuz berdi. Qayta urinib ko‘ring yoki boshqa modelni tanlang.",
    },
  },
  settings: {
    account: "Hisob",
    accountHint: "Solider hamma uchun bepul. Boshqariladigan tarif yo‘q.",
    deleteAccount: "Hisobni o‘chirish",
    delete: "O‘chirish",
    language: "Til",
  },
  nav: {
    settings: "Sozlamalar",
    help: "Loyiha haqida",
    trust: "Xavfsizlik va ishonch",
    sourceCode: "Manba kodi",
    logout: "Chiqish",
    openMenu: "{name} uchun foydalanuvchi menyusini ochish",
    guest: "Foydalanuvchi",
    freeForever: "Bepul · notijorat",
    language: "Til",
  },
  chat: {
    attachFiles: "Fayl biriktirish",
    addFiles: "Fayl qo‘shish",
  },
  footer: {
    about: "Loyiha haqida",
    trust: "Xavfsizlik va ishonch",
    privacy: "Maxfiylik siyosati",
    terms: "Foydalanish shartlari",
    project: "Loyiha",
    legal: "Huquqiy",
    source: "Manba kodi",
    issues: "Muammo haqida xabar berish",
    rights:
      "Solider bepul va notijorat. Ochiq manbali HackerAI loyihasi asosida qurilgan.",
    updated: "Oxirgi yangilanish: {date}",
    start: "Bepul boshlash",
  },
  header: {
    about: "Loyiha haqida",
    trust: "Ishonch",
    signIn: "Kirish",
    getStarted: "Boshlash",
    explore: "Bo‘limlar",
    openNav: "Menyuni ochish",
    closeNav: "Menyuni yopish",
    navigation: "Navigatsiya",
    primary: "Asosiy",
    mobile: "Mobil",
    home: "Solider bosh sahifa",
  },
  landing: {
    title: "Bugun nimani himoyalaymiz?",
    subtitle:
      "Sun’iy intellekt bilan zaifliklarni toping va tuzating. Hamma uchun bepul.",
    badgeFree: "Bepul",
    badgeNonProfit: "Notijorat",
    badgeLanguages: "3 til",
    typingPrefix: "Solider’dan so‘rang: ",
    tail1: "zaifliklarni toping...",
    tail2: "xavfsizligini tekshiring...",
    tail3: "himoyasini sinab ko‘ring...",
    tail4: "kodini ko‘rib chiqing...",
    tail5: "pentest hisobotini yozing...",
    tail6: "xatolarni qidiring...",
    f1Title: "Doim bepul",
    f1Body:
      "Tarif, reklama va kreditlar yo‘q. Bitta bepul model limitga tushsa, keyingisi davom ettiradi.",
    f2Title: "Haqiqiy vositalar",
    f2Body:
      "Xavfsiz bulutli muhitda terminal va brauzer, fayl yuklash va hisobotlar.",
    f3Title: "Modellar haqida ochiq",
    f3Body:
      "Yuborishdan oldin qaysi model va provayder javob berishini, bepul yoki pullikligini ko‘rasiz.",
    authorizedOnly: "Faqat o‘zingizniki yoki ruxsat olingan tizimlar uchun.",
  },
  consent: {
    prefix: "Solider’ga xabar yuborib, siz ",
    terms: "Shartlar",
    middle: " bilan rozi bo‘lasiz va ",
    privacy: "Maxfiylik siyosati",
    cookies: "Cookie sozlamalari",
  },
};
