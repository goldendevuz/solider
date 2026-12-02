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
    downloadApp: "Ilovani yuklab olish",
    installApp: "Ilovani o‘rnatish",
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
};
