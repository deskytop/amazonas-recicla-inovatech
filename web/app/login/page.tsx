import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ next?: string }>;

// Aceita apenas paths internos (começando com '/' e não '//'), evitando open redirect.
function sanitizeNext(raw: string | undefined): string {
  if (!raw) return "/app";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/app";
  return raw;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { next: rawNext } = await searchParams;
  const next = sanitizeNext(rawNext);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    redirect(next);
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-2">
          <h1 className="font-display text-4xl font-bold text-primary">
            Entre na sua conta
          </h1>
          <p className="text-sm text-muted-foreground">
            Acesse com sua conta Google em um clique
          </p>
        </div>

        <LoginForm next={next} />
      </div>
    </main>
  );
}
