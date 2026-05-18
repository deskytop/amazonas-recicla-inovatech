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
    const end = Date.now() + 4500;

    const tick = () => {
      myConfetti({
        particleCount: 6,
        angle: 60,
        spread: 70,
        startVelocity: 55,
        origin: { x: 0, y: 0.85 },
        colors,
      });
      myConfetti({
        particleCount: 6,
        angle: 120,
        spread: 70,
        startVelocity: 55,
        origin: { x: 1, y: 0.85 },
        colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(tick);
      }
    };

    myConfetti({
      particleCount: 180,
      spread: 110,
      startVelocity: 50,
      origin: { y: 0.6 },
      colors,
    });
    tick();

    const doneTimer = setTimeout(() => {
      myConfetti.reset();
      onDone();
    }, 5200);

    return () => {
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
