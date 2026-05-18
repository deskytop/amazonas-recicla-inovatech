"use client";

import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";

interface KioskConfettiProps {
  onDone: () => void;
}

/**
 * Overlay full-screen que dispara rajadas de confete por ~5s e some.
 * pointer-events-none pra nao bloquear nada por baixo.
 */
export function KioskConfetti({ onDone }: KioskConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const myConfetti = confetti.create(canvas, {
      resize: true,
      useWorker: true,
    });

    const colors = ["#10b981", "#22c55e", "#84cc16", "#facc15", "#f97316"];
    const DURATION_MS = 4500;
    const end = Date.now() + DURATION_MS;

    // Bursts laterais leves, espacados a cada 350ms (em vez de cada frame).
    // Gravity baixa + decay alto pra fazer o confete planar mais devagar.
    const baseOpts = {
      spread: 55,
      startVelocity: 28,
      gravity: 0.55,
      decay: 0.93,
      ticks: 220,
      scalar: 0.9,
      colors,
    } as const;

    const intervalId = setInterval(() => {
      if (Date.now() >= end) {
        clearInterval(intervalId);
        return;
      }
      myConfetti({
        ...baseOpts,
        particleCount: 4,
        angle: 60,
        origin: { x: 0, y: 0.9 },
      });
      myConfetti({
        ...baseOpts,
        particleCount: 4,
        angle: 120,
        origin: { x: 1, y: 0.9 },
      });
    }, 350);

    // Burst de abertura, suave (1/3 do que era antes).
    myConfetti({
      ...baseOpts,
      particleCount: 60,
      spread: 80,
      startVelocity: 32,
      origin: { y: 0.65 },
    });

    const doneTimer = setTimeout(() => {
      myConfetti.reset();
      onDone();
    }, DURATION_MS + 700);

    return () => {
      clearInterval(intervalId);
      clearTimeout(doneTimer);
      myConfetti.reset();
    };
  }, [onDone]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-50 h-full w-full pointer-events-none"
      aria-hidden
    />
  );
}
