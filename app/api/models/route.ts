import { NextResponse } from "next/server";
import { buildModelCatalog } from "@/lib/ai/model-catalog";

export const dynamic = "force-dynamic";

/**
 * Model tanlagich uchun haqiqiy ro'yxat: model nomi, provayder, bepul/pullik.
 * Faqat nomlar qaytadi; kalitlar va foydalanuvchi ma'lumotlari yo'q.
 */
export function GET() {
  return NextResponse.json(buildModelCatalog(), {
    headers: { "Cache-Control": "public, max-age=60" },
  });
}
