<p align="center">
  <img src="public/logo.svg" width="120" alt="Solider logo">
</p>

<h1 align="center">Solider</h1>

<p align="center">
  Bepul va notijorat AI yordamchi — zaifliklarni topish va tuzatish uchun.<br>
  <em>Free, non-profit AI assistant for authorized security testing.</em><br>
  <a href="https://solider.uz">solider.uz</a> · O‘zbekcha · Русский · English
</p>

---

## Nima bu?

Solider — suhbat orqali ishlaydigan AI yordamchi. Terminal va brauzer bilan ishlaydi, zaifliklarni tahlil qiladi, hisobot tayyorlaydi. **Faqat o‘zingizniki yoki yozma ruxsat olingan tizimlarda** ishlating.

- **Hech qachon pullik emas.** Tarif, obuna, kredit, reklama va xayriya yo‘q.
- **Modellar haqida ochiq.** Tanlagichda har bir model, provayder va *Bepul/Pullik* belgisi ko‘rinadi (`GET /api/models`).
- **Ko‘p bepul model.** Bepul modellar 3 tadan bo‘laklanib navbat bilan sinaladi, so‘ng zaxira provayderlar (Groq, Cerebras, SambaNova, Hugging Face, NVIDIA, GitHub Models, Mistral, Google).
- **3 til:** uz, ru, en (`lib/i18n`).

## Litsenziya va minnatdorchilik

Solider [HackerAI](https://github.com/hackerai-tech/hackerai) loyihasining fork’i. Kod **Apache 2.0** va HackerAI, LLC ning **qo‘shimcha shartlari** ostida (qarang: [LICENSE](LICENSE)):

> Tijoriy maqsadlarda ishlatish — masalan pullik xizmat, kirishni sotish, daromad keltiradigan mahsulotga qo‘shish — alohida litsenziyasiz taqiqlangan.

Shu sababli Solider **hech qanday daromad olmaydi**. Biror kishi bu fork’ni tijoriy maqsadda ishlatmoqchi bo‘lsa, HackerAI, LLC dan litsenziya olishi shart. O‘zgarishlar ro‘yxati: [CHANGES.md](CHANGES.md), uchinchi tomon: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Ishga tushirish

Talablar: Node 22+, pnpm 10, Convex hisobi, WorkOS, OpenRouter kaliti va E2B (bulutli Agent uchun).

```bash
pnpm install
cp .env.local.example .env.local   # kalitlarni to‘ldiring
pnpm dev
```

Bepul model havzasi va zaxira provayderlar `.env.local.example` ichida tushuntirilgan (`OPENROUTER_FREE_MODEL_OVERRIDE`, `*_API_KEY`, `*_FALLBACK_MODEL`).

## Tekshiruv

```bash
pnpm exec tsc --noEmit
pnpm exec eslint app lib convex
pnpm test
```

## Xavfsizlik

Zaiflik topsangiz, GitHub’da maxfiy *security advisory* oching. Ruxsatsiz tizimlarga hujum qilish taqiqlangan va qonunga zid.
