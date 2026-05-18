"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Material } from "@/lib/domain/materials";
import type { SessionStatus } from "@/lib/domain/session-lifecycle";
import { KioskIdle } from "@/components/kiosk/kiosk-idle";
import { KioskAwaiting } from "@/components/kiosk/kiosk-awaiting";
import { KioskDetected } from "@/components/kiosk/kiosk-detected";
import { KioskCompleted } from "@/components/kiosk/kiosk-completed";
import { KioskConfetti } from "@/components/kiosk/kiosk-confetti";

interface ActiveSession {
  token: string;
  status: SessionStatus;
  material: Material | null;
  pointsValue: number | null;
  expiresAt: string;
  userDisplayName: string;
}

interface KioskViewProps {
  binId: string;
  binCode: string;
  locationName: string;
  claimUrl: string;
  initialSession: ActiveSession | null;
}

export function KioskView({
  binId,
  binCode,
  locationName,
  claimUrl,
  initialSession,
}: KioskViewProps) {
  const [session, setSession] = useState<ActiveSession | null>(initialSession);
  const [confettiKey, setConfettiKey] = useState<number | null>(null);

  useEffect(() => {
    const supabase = createClient();

    // Escuta broadcasts disparados pelas mutations server-side.
    // Mais seguro que postgres_changes: payload e sanitizado pelo backend
    // (sem expor pontos/level/email via RLS aberta).
    const channel = supabase
      .channel(`bin:${binId}`, { config: { broadcast: { self: false } } })
      .on("broadcast", { event: "session_change" }, (message) => {
        const payload = message.payload as {
          token: string;
          status: SessionStatus;
          material: Material | null;
          pointsValue: number | null;
          expiresAt: string;
          userDisplayName: string;
          welcome?: boolean;
        };
        setSession({
          token: payload.token,
          status: payload.status,
          material: payload.material,
          pointsValue: payload.pointsValue,
          expiresAt: payload.expiresAt,
          userDisplayName: payload.userDisplayName,
        });
        if (payload.welcome) {
          setConfettiKey(Date.now());
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [binId]);

  // Expiracao client-side: se sessao em awaiting_material/material_detected
  // ultrapassa expires_at, considera expired (fallback porque pg_cron expira no
  // banco mas nao dispara broadcast — o kiosk decide visualmente).
  const sessionStatus = session?.status;
  const sessionExpiresAt = session?.expiresAt;
  useEffect(() => {
    if (sessionStatus !== "awaiting_material" && sessionStatus !== "material_detected") {
      return;
    }
    if (!sessionExpiresAt) return;
    const remaining = new Date(sessionExpiresAt).getTime() - Date.now();
    const id = setTimeout(() => {
      setSession((s) =>
        s && (s.status === "awaiting_material" || s.status === "material_detected")
          ? { ...s, status: "expired" }
          : s,
      );
    }, Math.max(0, remaining));
    return () => clearTimeout(id);
  }, [sessionStatus, sessionExpiresAt]);

  // Reset apos 5s no completed
  useEffect(() => {
    if (session?.status === "completed") {
      const id = setTimeout(() => setSession(null), 5000);
      return () => clearTimeout(id);
    }
  }, [session?.status]);

  // Reset apos 3s em estados terminais negativos
  useEffect(() => {
    if (session?.status === "expired" || session?.status === "failed") {
      const id = setTimeout(() => setSession(null), 3000);
      return () => clearTimeout(id);
    }
  }, [session?.status]);

  const confettiOverlay =
    confettiKey !== null ? (
      <KioskConfetti key={confettiKey} onDone={() => setConfettiKey(null)} />
    ) : null;

  let screen;
  if (!session) {
    screen = <KioskIdle claimUrl={claimUrl} binCode={binCode} locationName={locationName} />;
  } else if (session.status === "awaiting_material") {
    screen = (
      <KioskAwaiting
        userDisplayName={session.userDisplayName}
        expiresAt={session.expiresAt}
      />
    );
  } else if (session.status === "material_detected" && session.material) {
    screen = (
      <KioskDetected
        userDisplayName={session.userDisplayName}
        material={session.material}
        pointsValue={session.pointsValue ?? 0}
      />
    );
  } else if (session.status === "completed" && session.material) {
    screen = (
      <KioskCompleted
        userDisplayName={session.userDisplayName}
        material={session.material}
        pointsValue={session.pointsValue ?? 0}
      />
    );
  } else {
    screen = <KioskIdle claimUrl={claimUrl} binCode={binCode} locationName={locationName} />;
  }

  return (
    <>
      {screen}
      {confettiOverlay}
    </>
  );
}
