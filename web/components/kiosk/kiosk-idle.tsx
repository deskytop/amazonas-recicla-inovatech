import { QRDisplay } from "./qr-display";
import { ShowcaseCarousel } from "./showcase-carousel";
import { KioskBackdrop } from "./kiosk-backdrop";
import { MapPin } from "lucide-react";

export interface KioskIdleProps {
  claimUrl: string;
  binCode: string;
  locationName: string;
}

export function KioskIdle({ claimUrl, binCode, locationName }: KioskIdleProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-mesh-eco">
      {/* Backdrop SVG: trilhas PCB que viram folhas */}
      <KioskBackdrop />

      {/* Vinheta que protege o miolo onde o QR mora */}
      <div className="pointer-events-none absolute inset-0 vignette-center" />

      {/* Camada de grao SVG — substitui bg-grain (cujo `> *` quebra o
          stacking dos filhos absolutos) */}
      <div className="kiosk-grain-layer pointer-events-none absolute inset-0" />

      {/* Marca lateral vertical — peso editorial */}
      <span
        aria-hidden
        className="side-mark absolute left-3 top-1/2 -translate-y-1/2 select-none"
      >
        Est · MMXXVI · Manaus · Amazônia
      </span>

      <div className="relative z-10 flex min-h-screen flex-col p-12">
        <header className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-3">
            {/* Brasao minimalista: folha + chip */}
            <svg
              aria-hidden
              className="h-7 w-7 text-primary -translate-y-1.5"
              viewBox="0 0 32 32"
              fill="none"
            >
              <path
                d="M 16 4 C 8 4, 4 12, 4 18 C 4 24, 9 28, 16 28 C 23 28, 28 24, 28 18 C 28 12, 24 4, 16 4 Z"
                fill="currentColor"
                fillOpacity="0.12"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M 16 6 L 16 28"
                stroke="currentColor"
                strokeOpacity="0.55"
                strokeWidth="1"
              />
              <path d="M 16 12 L 22 9" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9" />
              <path d="M 16 16 L 24 14" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9" />
              <path d="M 16 20 L 23 20" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9" />
              <path d="M 16 12 L 10 9" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9" />
              <path d="M 16 16 L 8 14" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9" />
              <path d="M 16 20 L 9 20" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9" />
              {/* nó central tipo chip */}
              <rect x="13" y="15" width="6" height="6" rx="1" fill="currentColor" />
              <circle cx="16" cy="18" r="0.9" fill="var(--paper)" />
            </svg>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Amazonas Recicla
              </p>
              <h1 className="font-display text-2xl font-bold text-primary">
                Resíduo hoje, recurso amanhã
              </h1>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center justify-end gap-1.5 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="text-sm">{locationName}</span>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {binCode}
            </p>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center gap-16 py-8">
          <div className="flex flex-col items-center gap-5">
            {/* Container do QR: halo + viewfinder + QR */}
            <div className="relative">
              {/* halo verde pulsante atras */}
              <div
                aria-hidden
                className="qr-halo absolute -inset-6 rounded-[2rem]"
                style={{
                  background:
                    "radial-gradient(ellipse at center, oklch(0.85 0.28 130 / 0.55) 0%, oklch(0.85 0.28 130 / 0.18) 50%, transparent 75%)",
                  filter: "blur(18px)",
                }}
              />

              {/* QR */}
              <div className="relative">
                <QRDisplay value={claimUrl} size={420} />

                {/* viewfinder corners em ambar */}
                <CornerBracket position="tl" />
                <CornerBracket position="tr" />
                <CornerBracket position="bl" />
                <CornerBracket position="br" />
              </div>
            </div>

            <div className="text-center">
              <p className="font-display text-2xl font-bold text-primary">
                Escaneie para descartar
              </p>
              <p className="text-muted-foreground text-sm mt-1">
                Aponte a câmera do celular para o QR Code
              </p>
            </div>
          </div>

          <div className="flex-1 max-w-2xl">
            <ShowcaseCarousel />
          </div>
        </main>

        <footer className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono uppercase tracking-widest">
            Comprovantes auditáveis via PL 128/2025
          </span>
          {/* divider ornamental no meio do footer */}
          <span aria-hidden className="mx-6 h-px flex-1 divider-ornament opacity-30" />
          <span className="font-mono uppercase tracking-widest opacity-60">
            Inov@tech FAMETRO 2026
          </span>
        </footer>
      </div>
    </div>
  );
}

/**
 * Cantos viewfinder estilo "mira de scanner" ao redor do QR.
 * Cor ambar pra contrastar com o verde dominante sem competir com a leitura.
 */
function CornerBracket({ position }: { position: "tl" | "tr" | "bl" | "br" }) {
  const base = "absolute h-7 w-7 text-amber-accent";
  const posClasses: Record<typeof position, string> = {
    tl: "-top-3 -left-3 vf-tl",
    tr: "-top-3 -right-3 vf-tr",
    bl: "-bottom-3 -left-3 vf-bl",
    br: "-bottom-3 -right-3 vf-br",
  };
  const paths: Record<typeof position, string> = {
    tl: "M 0 12 L 0 0 L 12 0",
    tr: "M 16 0 L 28 0 L 28 12",
    bl: "M 0 16 L 0 28 L 12 28",
    br: "M 16 28 L 28 28 L 28 16",
  };

  return (
    <svg
      aria-hidden
      className={`${base} ${posClasses[position]}`}
      viewBox="0 0 28 28"
      fill="none"
    >
      <path
        d={paths[position]}
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
