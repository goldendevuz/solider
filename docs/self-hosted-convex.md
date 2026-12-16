# Convex'ni self-host qilish (bepul yechim)

Convex Cloud'ning Free tarifi fayl yuklash uchun ishlatiladigan action
chaqiruvlarini to'lovli tarifga bog'lab qo'ygan (hajm limitidan mustaqil
ravishda). Loyihada hali daromad yo'qligi sababli ($0/oy), buning o'rniga
Convex'ning ochiq-manba backend'ini (`convex-backend`) o'z serverimizda
bepul ishga tushiramiz.

**Diqqat:** production hozir uy internetida (Tailscale orqali) ishlaydi.
`docker-compose.yml`dagi eski izohda aytilganidek, bu host tashqi bulut
worker'lari (masalan Trigger.dev) uchun vaqti-vaqti bilan ishonchsiz bo'lgan
(Redis'da shu muammo chiqqan edi). Convex HTTP Actions'ga WorkOS webhook yoki
Trigger.dev tashqaridan murojaat qilsa, xuddi shu xavf bor. Shu sabab:
birinchi avval **staging/parallel** muhitda sinab ko'ring, productionga faqat
ishlayotganiga ishonch hosil qilgach o'ting.

## 1-qadam: backend'ni ishga tushirish

```bash
# .env faylga qo'shing:
echo "CONVEX_INSTANCE_SECRET=$(openssl rand -hex 32)" >> .env
echo "CONVEX_CLOUD_ORIGIN=http://127.0.0.1:3210" >> .env
echo "CONVEX_SITE_ORIGIN=http://127.0.0.1:3211" >> .env

docker compose --profile full up -d convex-backend convex-dashboard
docker compose logs convex-backend | grep -i "admin key"
```

Chiqqan admin kalitni saqlang (`CONVEX_ADMIN_KEY`) — funksiyalarni deploy
qilish va ma'lumot import qilish uchun kerak.

## 2-qadam: funksiyalarni deploy qilish

```bash
npx convex deploy \
  --admin-key "$CONVEX_ADMIN_KEY" \
  --url http://127.0.0.1:3210 \
  --typecheck disable
```

`--typecheck disable` is needed because `convex/tsconfig.json` has no `@/*`
path mapping, so Convex's own typecheck can't resolve `@/lib/...` imports
used in `convex/__tests__/*` and a few `convex/*.ts` files -- pre-existing,
unrelated to self-hosting (CI doesn't run `npx convex deploy` at all, so it
was never hit before). Project-wide `tsc`/tests still run and catch real
type errors; this only skips Convex CLI's separate, narrower check.

## 3-qadam: Convex Cloud'dan ma'lumotlarni ko'chirish

```bash
# Eski (bulut) deploymentdan eksport:
npx convex export --path ./convex-export.zip

# Yangi (self-hosted) deploymentga import:
npx convex import --admin-key "$CONVEX_ADMIN_KEY" \
  --url http://127.0.0.1:3210 ./convex-export.zip
```

Fayllar (S3/R2'dagi haqiqiy bloblar) Convex eksportiga kirmaydi — ular allaqachon
AWS S3/Cloudflare R2'da, `convex/s3Utils.ts` orqali boshqariladi, shuning uchun
hech narsa ko'chirish shart emas.

## 4-qadam: ilovani ko'rsatish

`.env`dagi `NEXT_PUBLIC_CONVEX_URL` va `NEXT_PUBLIC_CONVEX_SITE_URL`ni
`CONVEX_CLOUD_ORIGIN`/`CONVEX_SITE_ORIGIN` qiymatlariga (yoki production'da
tashqi domenga, masalan `convex.solider.uz`) o'zgartiring, keyin:

```bash
docker compose --profile full up -d --build web
```

## 5-qadam: tekshirish

- `http://127.0.0.1:6791` — Convex Dashboard, ma'lumotlar ko'chganini tekshiring.
- Ilovada fayl yuklab ko'ring — endi "Paid plan required" xatosi chiqmasligi kerak.
- Cron/HTTP Actions ishlayotganini loglardan tekshiring (`docker compose logs convex-backend`).

## Orqaga qaytish

Agar muammo chiqsa, `.env`dagi `NEXT_PUBLIC_CONVEX_URL`ni eski Convex Cloud
manziliga qaytaring va `docker compose up -d --build web` — Cloud deployment
hali o'chirilmagan bo'lsa, darhol tiklanadi.
