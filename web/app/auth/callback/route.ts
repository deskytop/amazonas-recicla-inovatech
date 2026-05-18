import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db/client";
import { profiles, bins } from "@/lib/db/schema";
import { broadcastBinWelcome } from "@/lib/realtime/broadcast";

// Janela em que consideramos que o profile recém-criado significa "signup".
// O trigger handle_new_user é síncrono com o INSERT em auth.users, então
// 30s cobre o round-trip do OAuth callback com folga.
const SIGNUP_WINDOW_MS = 30_000;

// Casa apenas /app/bin/{code}/iniciar com code alfanumérico+hífen.
const BIN_NEXT_REGEX = /^\/app\/bin\/([A-Za-z0-9-]+)\/iniciar$/;

function sanitizeNext(raw: string | null): string {
  if (!raw) return "/app";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/app";
  return raw;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = sanitizeNext(searchParams.get("next"));

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  const supabase = await createClient();
  const { error, data } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  // Confete só pra signup vindo de QR de bin específico.
  const match = next.match(BIN_NEXT_REGEX);
  const binCode = match?.[1];
  if (binCode) {
    const [profile] = await db
      .select({ createdAt: profiles.createdAt })
      .from(profiles)
      .where(eq(profiles.id, data.user.id))
      .limit(1);

    const isRecentSignup =
      profile && Date.now() - profile.createdAt.getTime() < SIGNUP_WINDOW_MS;

    if (isRecentSignup) {
      const [bin] = await db
        .select({ id: bins.id })
        .from(bins)
        .where(eq(bins.code, binCode))
        .limit(1);
      if (bin) {
        await broadcastBinWelcome(bin.id);
      }
    }
  }

  return NextResponse.redirect(`${origin}${next}`);
}
