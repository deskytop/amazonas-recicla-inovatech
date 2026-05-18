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
  const rawNext = searchParams.get("next");
  const next = sanitizeNext(rawNext);

  console.log("[auth/callback] start", { rawNext, next, hasCode: Boolean(code) });

  if (!code) {
    console.warn("[auth/callback] no code, redirecting to login");
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  const supabase = await createClient();
  const { error, data } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    console.warn("[auth/callback] exchange failed", { error: error?.message });
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  console.log("[auth/callback] user authenticated", { userId: data.user.id });

  // Confete só pra signup vindo de QR de bin específico.
  const match = next.match(BIN_NEXT_REGEX);
  const binCode = match?.[1];
  console.log("[auth/callback] next match", { binCode: binCode ?? null });

  if (binCode) {
    const [profile] = await db
      .select({ createdAt: profiles.createdAt })
      .from(profiles)
      .where(eq(profiles.id, data.user.id))
      .limit(1);

    const ageMs = profile ? Date.now() - profile.createdAt.getTime() : null;
    const isRecentSignup = profile !== undefined && ageMs !== null && ageMs < SIGNUP_WINDOW_MS;
    console.log("[auth/callback] profile check", {
      profileFound: Boolean(profile),
      createdAt: profile?.createdAt?.toISOString() ?? null,
      ageMs,
      isRecentSignup,
    });

    if (isRecentSignup) {
      const [bin] = await db
        .select({ id: bins.id })
        .from(bins)
        .where(eq(bins.code, binCode))
        .limit(1);
      console.log("[auth/callback] bin lookup", { binCode, binId: bin?.id ?? null });
      if (bin) {
        await broadcastBinWelcome(bin.id);
        console.log("[auth/callback] welcome dispatched", { binId: bin.id });
      }
    }
  }

  return NextResponse.redirect(`${origin}${next}`);
}
