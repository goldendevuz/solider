/**
 * Ommaviy sahifalar (loyiha haqida, ishonch, maxfiylik, shartlar) mazmuni.
 * Uch til: uz, ru, en. Faktlar kod bilan mos bo'lishi shart: yangi provayder yoki
 * saqlash joyi qo'shilsa, shu yerda ham yangilang.
 */
import type { Locale } from "./locales";

export type PageKey = "product" | "trust" | "privacy" | "terms";

export interface PageSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface PageContent {
  title: string;
  description: string;
  sections: PageSection[];
}

type PageSet = Record<PageKey, PageContent>;

const uz: PageSet = {
  product: {
    title: "Solider haqida",
    description:
      "Solider — bepul va notijorat AI yordamchi: o‘zingizning tizimlaringizda zaifliklarni topish va tuzatishga yordam beradi.",
    sections: [
      {
        heading: "Nima bu?",
        paragraphs: [
          "Solider — suhbat orqali ishlaydigan AI yordamchi. U terminal va brauzer bilan ishlay oladi, topilgan zaifliklarni tahlil qiladi va hisobot tayyorlaydi.",
          "Loyiha hech qachon pullik bo‘lmaydi: tarif, obuna, reklama va xayriya so‘rovlari yo‘q.",
        ],
      },
      {
        heading: "Nimalar qila oladi",
        bullets: [
          "Ruxsat olingan nishonni o‘rganish va zaifliklarni tekshirish",
          "Buluttagi xavfsiz muhitda buyruqlarni bajarish",
          "Fayl yuklash va ular ustida ishlash",
          "Topilmalarni tartibga solish va hisobot tayyorlash",
          "Bepul modellarni almashtirib ishlatish: biri limitga tushsa, keyingisi davom ettiradi",
        ],
      },
      {
        heading: "Faqat ruxsat olingan tizimlarda",
        paragraphs: [
          "Solider xavfsizlik mutaxassislari, talabalar va o‘z tizimini himoya qilmoqchi bo‘lganlar uchun. Boshqalarning tizimlariga ruxsatsiz hujum qilish taqiqlangan va qonunga zid.",
        ],
      },
      {
        heading: "Ochiq manba va minnatdorchilik",
        paragraphs: [
          "Solider — ochiq manbali HackerAI loyihasining notijorat dasturi (Apache 2.0 va tijoriy foydalanishni cheklovchi qo‘shimcha shartlar bilan). Asl mualliflarga minnatdormiz. Manba kodi GitHub’da ochiq.",
        ],
      },
    ],
  },
  trust: {
    title: "Xavfsizlik va ishonch",
    description:
      "Solider ma’lumotlaringiz bilan nima qilishi: AI provayderlar, bulutli muhit, saqlash va hisob xavfsizligi.",
    sections: [
      {
        heading: "Ma’lumotlar qayerga boradi",
        paragraphs: [
          "Xabarlaringiz, fayllaringiz va buyruq natijalari AI modelga yuborilishi uchun OpenRouter orqali model provayderlariga uzatiladi. Asosiy yo‘l rad etsa, zaxira provayderlar (Groq, Cerebras, SambaNova, Hugging Face, NVIDIA, GitHub Models, Mistral, Google) ishlatilishi mumkin.",
          "Ba’zi bepul provayderlar so‘rovlarni modellarni yaxshilash uchun ishlatishi mumkin. Parol, kalit va shaxsiy ma’lumotlarni yubormang.",
        ],
      },
      {
        heading: "Bulutli muhit va saqlash",
        bullets: [
          "Buyruqlar izolyatsiyalangan bulutli muhitda (E2B) bajariladi",
          "Asosiy ma’lumotlar bazasi: Convex",
          "Yuklangan fayllar: S3 mos saqlash (Cloudflare R2 yoki AWS S3)",
          "Kirish va hisoblar: WorkOS",
          "So‘rovlar tezligini cheklash: Upstash Redis",
        ],
      },
      {
        heading: "Hisob xavfsizligi",
        paragraphs: [
          "Hisobingizni istalgan vaqtda sozlamalardan o‘chirishingiz mumkin; bunda suhbatlar va fayllar o‘chiriladi. Solider to‘lov kartasi yoki to‘lov ma’lumotlarini umuman so‘ramaydi va saqlamaydi.",
        ],
      },
      {
        heading: "Tahlil va cookie",
        paragraphs: [
          "Ixtiyoriy tahlil faqat roziligingiz bilan yoqiladi. Rad etsangiz ham Solider to‘liq ishlaydi.",
        ],
      },
      {
        heading: "Zaiflik haqida xabar bering",
        paragraphs: [
          "Xavfsizlik muammosini topsangiz, GitHub’dagi loyiha sahifasida maxfiy xabar (security advisory) orqali yozing.",
        ],
      },
    ],
  },
  privacy: {
    title: "Maxfiylik siyosati",
    description:
      "Solider qanday ma’lumot yig‘adi, nega va qancha vaqt saqlaydi.",
    sections: [
      {
        heading: "Qanday ma’lumot yig‘iladi",
        bullets: [
          "Hisob: elektron pochta va ism (kirish xizmati orqali)",
          "Mazmun: suhbatlar, yuklangan fayllar, buyruq natijalari",
          "Texnik: so‘rovlar soni va limitlar uchun zarur identifikatorlar",
          "Tahlil: faqat roziligingiz bilan",
        ],
      },
      {
        heading: "Nima uchun ishlatiladi",
        paragraphs: [
          "Ma’lumotlar faqat xizmatni ishlatish, limitlarni adolatli saqlash va suiiste’molning oldini olish uchun ishlatiladi. Solider ma’lumotlaringizni sotmaydi va reklama uchun ishlatmaydi.",
        ],
      },
      {
        heading: "Uchinchi tomonlar",
        paragraphs: [
          "AI modellar, bulutli muhit, ma’lumotlar bazasi, saqlash va kirish xizmatlari — ishonch sahifasida sanalgan provayderlar. Ular ma’lumotni faqat xizmat ko‘rsatish uchun oladi.",
        ],
      },
      {
        heading: "Sizning huquqlaringiz",
        paragraphs: [
          "Hisob va uning ma’lumotlarini sozlamalardan o‘chirishingiz mumkin. Boshqa so‘rovlar uchun GitHub’dagi loyiha sahifasiga yozing.",
        ],
      },
    ],
  },
  terms: {
    title: "Foydalanish shartlari",
    description: "Solider’dan foydalanish qoidalari.",
    sections: [
      {
        heading: "Bepul va notijorat",
        paragraphs: [
          "Solider bepul va notijorat. Xizmat “borligicha” taqdim etiladi: uzluksiz ishlashiga, natijalar to‘g‘riligiga kafolat berilmaydi. Limitlar umumiy quvvatni himoya qilish uchun qo‘yiladi.",
        ],
      },
      {
        heading: "Faqat ruxsat bilan sinash",
        paragraphs: [
          "Siz faqat o‘zingizga tegishli yoki yozma ruxsat olingan tizimlarda sinov o‘tkazishingiz mumkin. Boshqalarning tizimlariga ruxsatsiz kirish, ma’lumot o‘g‘irlash, xizmatni to‘xtatish va boshqa noqonuniy ishlar qat’iyan taqiqlanadi. Qonunbuzarlik uchun javobgarlik sizda.",
        ],
      },
      {
        heading: "Taqiqlanganlar",
        bullets: [
          "Zararli dastur yaratish yoki tarqatish",
          "Ommaviy hujum, DoS yoki spam",
          "Xizmat limitlarini aylanib o‘tish",
          "Boshqa foydalanuvchilarga zarar yetkazish",
        ],
      },
      {
        heading: "Hisobni to‘xtatish",
        paragraphs: [
          "Shartlarni buzgan hisoblar ogohlantirishsiz to‘xtatilishi mumkin.",
        ],
      },
      {
        heading: "Litsenziya",
        paragraphs: [
          "Kod Apache 2.0 va HackerAI, LLC ning tijoriy foydalanishni cheklovchi qo‘shimcha shartlari ostida. Solider tijoriy maqsadda ishlatilmaydi.",
        ],
      },
    ],
  },
};

const ru: PageSet = {
  product: {
    title: "О Solider",
    description:
      "Solider — бесплатный некоммерческий ИИ-помощник: помогает находить и исправлять уязвимости в ваших собственных системах.",
    sections: [
      {
        heading: "Что это",
        paragraphs: [
          "Solider — ИИ-помощник, с которым работают через диалог. Он умеет пользоваться терминалом и браузером, разбирать найденные уязвимости и готовить отчёт.",
          "Проект никогда не станет платным: никаких тарифов, подписок, рекламы и сборов пожертвований.",
        ],
      },
      {
        heading: "Что он умеет",
        bullets: [
          "Изучать разрешённую цель и проверять уязвимости",
          "Выполнять команды в безопасной облачной среде",
          "Принимать файлы и работать с ними",
          "Упорядочивать находки и готовить отчёты",
          "Переключаться между бесплатными моделями: упёрлись в лимит одной — продолжит следующая",
        ],
      },
      {
        heading: "Только в разрешённых системах",
        paragraphs: [
          "Solider — для специалистов по безопасности, студентов и тех, кто защищает свои системы. Атаковать чужие системы без разрешения запрещено и противозаконно.",
        ],
      },
      {
        heading: "Открытый код и благодарность",
        paragraphs: [
          "Solider — некоммерческая версия открытого проекта HackerAI (Apache 2.0 и дополнительные условия, ограничивающие коммерческое использование). Мы благодарны первоначальным авторам. Исходный код открыт на GitHub.",
        ],
      },
    ],
  },
  trust: {
    title: "Безопасность и доверие",
    description:
      "Что Solider делает с вашими данными: ИИ-провайдеры, облачная среда, хранение и безопасность аккаунта.",
    sections: [
      {
        heading: "Куда уходят данные",
        paragraphs: [
          "Ваши сообщения, файлы и результаты команд передаются провайдерам моделей через OpenRouter, чтобы ИИ мог ответить. Если основной маршрут отказывает, могут использоваться резервные провайдеры (Groq, Cerebras, SambaNova, Hugging Face, NVIDIA, GitHub Models, Mistral, Google).",
          "Некоторые бесплатные провайдеры могут использовать запросы для улучшения моделей. Не отправляйте пароли, ключи и личные данные.",
        ],
      },
      {
        heading: "Облачная среда и хранение",
        bullets: [
          "Команды выполняются в изолированной облачной среде (E2B)",
          "Основная база данных: Convex",
          "Загруженные файлы: S3-совместимое хранилище (Cloudflare R2 или AWS S3)",
          "Вход и аккаунты: WorkOS",
          "Ограничение частоты запросов: Upstash Redis",
        ],
      },
      {
        heading: "Безопасность аккаунта",
        paragraphs: [
          "Аккаунт можно удалить в любой момент в настройках; диалоги и файлы при этом удаляются. Solider не запрашивает и не хранит платёжные карты и платёжные данные.",
        ],
      },
      {
        heading: "Аналитика и cookie",
        paragraphs: [
          "Необязательная аналитика включается только с вашего согласия. Если откажетесь, Solider работает полностью.",
        ],
      },
      {
        heading: "Сообщить об уязвимости",
        paragraphs: [
          "Нашли проблему безопасности? Напишите приватно через security advisory на странице проекта в GitHub.",
        ],
      },
    ],
  },
  privacy: {
    title: "Политика конфиденциальности",
    description: "Какие данные собирает Solider, зачем и как долго их хранит.",
    sections: [
      {
        heading: "Какие данные собираются",
        bullets: [
          "Аккаунт: электронная почта и имя (через сервис входа)",
          "Содержимое: диалоги, загруженные файлы, результаты команд",
          "Технические: идентификаторы, нужные для подсчёта запросов и лимитов",
          "Аналитика: только с вашего согласия",
        ],
      },
      {
        heading: "Зачем они используются",
        paragraphs: [
          "Данные используются только для работы сервиса, честных лимитов и защиты от злоупотреблений. Solider не продаёт ваши данные и не использует их для рекламы.",
        ],
      },
      {
        heading: "Третьи стороны",
        paragraphs: [
          "ИИ-модели, облачная среда, база данных, хранилище и вход — провайдеры, перечисленные на странице доверия. Они получают данные только для оказания услуги.",
        ],
      },
      {
        heading: "Ваши права",
        paragraphs: [
          "Аккаунт и его данные можно удалить в настройках. По другим вопросам пишите на странице проекта в GitHub.",
        ],
      },
    ],
  },
  terms: {
    title: "Условия использования",
    description: "Правила пользования Solider.",
    sections: [
      {
        heading: "Бесплатно и некоммерчески",
        paragraphs: [
          "Solider бесплатен и некоммерческий. Сервис предоставляется «как есть»: бесперебойная работа и точность результатов не гарантируются. Лимиты нужны, чтобы защитить общую мощность.",
        ],
      },
      {
        heading: "Тестировать только с разрешения",
        paragraphs: [
          "Вы можете проводить проверки только в системах, которые принадлежат вам или на которые есть письменное разрешение. Несанкционированный доступ к чужим системам, кража данных, нарушение работы сервисов и другие незаконные действия строго запрещены. Ответственность за нарушения закона лежит на вас.",
        ],
      },
      {
        heading: "Запрещено",
        bullets: [
          "Создавать или распространять вредоносное ПО",
          "Массовые атаки, DoS или спам",
          "Обходить лимиты сервиса",
          "Причинять вред другим пользователям",
        ],
      },
      {
        heading: "Блокировка аккаунта",
        paragraphs: [
          "Аккаунты, нарушающие условия, могут быть заблокированы без предупреждения.",
        ],
      },
      {
        heading: "Лицензия",
        paragraphs: [
          "Код распространяется по Apache 2.0 и дополнительным условиям HackerAI, LLC, ограничивающим коммерческое использование. Solider не используется в коммерческих целях.",
        ],
      },
    ],
  },
};

const en: PageSet = {
  product: {
    title: "About Solider",
    description:
      "Solider is a free, non-profit AI assistant that helps you find and fix vulnerabilities in systems you own or are authorized to test.",
    sections: [
      {
        heading: "What is it?",
        paragraphs: [
          "Solider is an AI assistant you work with by chatting. It can use a terminal and a browser, analyze the vulnerabilities it finds, and prepare a report.",
          "The project will never become paid: no plans, subscriptions, ads or donation requests.",
        ],
      },
      {
        heading: "What it can do",
        bullets: [
          "Investigate an authorized target and check for vulnerabilities",
          "Run commands in a safe cloud environment",
          "Take file uploads and work with them",
          "Organize findings and prepare reports",
          "Rotate between free models: when one hits its limit, the next carries on",
        ],
      },
      {
        heading: "Authorized systems only",
        paragraphs: [
          "Solider is for security practitioners, students and anyone defending their own systems. Attacking other people's systems without permission is forbidden and illegal.",
        ],
      },
      {
        heading: "Open source and thanks",
        paragraphs: [
          "Solider is a non-profit deployment of the open-source HackerAI project (Apache 2.0 plus additional conditions that restrict commercial use). We are grateful to the original authors. The source code is on GitHub.",
        ],
      },
    ],
  },
  trust: {
    title: "Security & Trust",
    description:
      "What Solider does with your data: AI providers, the cloud environment, storage and account security.",
    sections: [
      {
        heading: "Where your data goes",
        paragraphs: [
          "Your messages, files and command output are sent to model providers through OpenRouter so the AI can answer. If the main route refuses a request, backup providers (Groq, Cerebras, SambaNova, Hugging Face, NVIDIA, GitHub Models, Mistral, Google) may be used.",
          "Some free providers may use requests to improve their models. Do not send passwords, keys or personal data.",
        ],
      },
      {
        heading: "Cloud environment and storage",
        bullets: [
          "Commands run in an isolated cloud environment (E2B)",
          "Main database: Convex",
          "Uploaded files: S3-compatible storage (Cloudflare R2 or AWS S3)",
          "Sign-in and accounts: WorkOS",
          "Request rate limiting: Upstash Redis",
        ],
      },
      {
        heading: "Account security",
        paragraphs: [
          "You can delete your account at any time in settings; conversations and files are deleted with it. Solider never asks for or stores payment cards or payment details.",
        ],
      },
      {
        heading: "Analytics and cookies",
        paragraphs: [
          "Optional analytics is enabled only with your consent. Solider works fully if you decline.",
        ],
      },
      {
        heading: "Report a vulnerability",
        paragraphs: [
          "If you find a security issue, report it privately through a security advisory on the project's GitHub page.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    description: "What data Solider collects, why, and how long it is kept.",
    sections: [
      {
        heading: "What is collected",
        bullets: [
          "Account: email and name (through the sign-in service)",
          "Content: conversations, uploaded files, command output",
          "Technical: identifiers needed to count requests and apply limits",
          "Analytics: only with your consent",
        ],
      },
      {
        heading: "Why it is used",
        paragraphs: [
          "Data is used only to run the service, keep limits fair and prevent abuse. Solider does not sell your data or use it for advertising.",
        ],
      },
      {
        heading: "Third parties",
        paragraphs: [
          "AI models, the cloud environment, the database, storage and sign-in are the providers listed on the trust page. They receive data only to deliver the service.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "You can delete your account and its data in settings. For anything else, write on the project's GitHub page.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    description: "The rules for using Solider.",
    sections: [
      {
        heading: "Free and non-profit",
        paragraphs: [
          "Solider is free and non-profit. The service is provided “as is”: uninterrupted operation and accuracy of results are not guaranteed. Limits exist to protect shared capacity.",
        ],
      },
      {
        heading: "Test only with permission",
        paragraphs: [
          "You may test only systems you own or have written permission to test. Unauthorized access to other people's systems, data theft, disrupting services and any other illegal activity is strictly forbidden. You are responsible for breaking the law.",
        ],
      },
      {
        heading: "Not allowed",
        bullets: [
          "Creating or distributing malware",
          "Mass attacks, DoS or spam",
          "Circumventing service limits",
          "Harming other users",
        ],
      },
      {
        heading: "Account suspension",
        paragraphs: [
          "Accounts that break these terms may be suspended without notice.",
        ],
      },
      {
        heading: "License",
        paragraphs: [
          "The code is under Apache 2.0 and HackerAI, LLC's additional conditions that restrict commercial use. Solider is not used for commercial purposes.",
        ],
      },
    ],
  },
};

export const PAGES: Record<Locale, PageSet> = { uz, ru, en };
