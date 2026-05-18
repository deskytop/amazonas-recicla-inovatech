import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { BottomNav } from "@/components/app/bottom-nav";
import { AppHeader } from "@/components/app/app-header";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    // Preserva o path original (setado pelo proxy via x-pathname) pra que o
    // callback do OAuth saiba pra onde voltar — essencial pro confete de signup
    // disparar quando alguem cadastra via QR de um bin especifico.
    const hdrs = await headers();
    const pathname = hdrs.get("x-pathname") ?? "/app";
    redirect(`/login?next=${encodeURIComponent(pathname)}`);
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="max-w-md mx-auto pb-20">{children}</main>
      <BottomNav />
    </div>
  );
}
