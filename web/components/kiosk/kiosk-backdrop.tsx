/**
 * Backdrop decorativo do kiosk: trilhas tipo PCB que se ramificam em folhas
 * estilizadas (inspiradas em vitoria-regia e samambaia). Pintado em SVG inline
 * com viewBox 1600x900 + preserveAspectRatio="xMidYMid slice", para cobrir
 * qualquer aspect ratio sem distorcer.
 *
 * Estrategia anti-competicao com o QR:
 *   - opacidade baixa (0.10-0.18) das trilhas
 *   - canais vazios no miolo da composicao
 *   - vinheta radial (via CSS .vignette-center) por cima, "apagando" o centro
 */
export function KioskBackdrop() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full text-primary"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <defs>
        <linearGradient id="circuit-fade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="60%" stopColor="currentColor" stopOpacity="0.10" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.04" />
        </linearGradient>
        <radialGradient id="leaf-fill" cx="0.3" cy="0.3" r="0.9">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.06" />
        </radialGradient>
      </defs>

      {/* ===================== CANTO SUPERIOR ESQUERDO ===================== */}
      <g
        stroke="url(#circuit-fade)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M -20 110 L 180 110 L 180 220 L 320 220 L 320 360 L 240 360 L 240 470"
          className="circuit-trace"
          style={{ animationDelay: "0s" }}
        />
        <path
          d="M -20 250 L 90 250 L 90 380 L 30 380"
          className="circuit-trace"
          style={{ animationDelay: "2.1s" }}
        />
        <path
          d="M 60 60 L 60 150 L 130 150"
          className="circuit-trace"
          style={{ animationDelay: "1.2s" }}
        />
      </g>
      {/* vias (junctions) */}
      <g fill="currentColor" fillOpacity="0.22">
        <circle cx="180" cy="110" r="4" />
        <circle cx="320" cy="220" r="4" />
        <circle cx="320" cy="360" r="4" />
        <circle cx="90" cy="250" r="3" />
        <circle cx="60" cy="150" r="3" />
      </g>
      {/* folha 1 - serrilhada, brota da trilha em (240, 470) */}
      <g transform="translate(220 460) rotate(18)">
        <path
          d="M 0 0 C 5 -45, 35 -70, 70 -65 C 60 -32, 38 -8, 0 0 Z"
          fill="url(#leaf-fill)"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <path
          d="M 4 -4 Q 30 -32, 62 -55"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="0.8"
        />
        {/* nervuras laterais */}
        <path d="M 14 -10 Q 22 -22, 30 -22" stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.6" />
        <path d="M 26 -22 Q 36 -32, 42 -34" stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.6" />
        <path d="M 38 -34 Q 48 -42, 54 -46" stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.6" />
      </g>

      {/* ===================== CANTO SUPERIOR DIREITO ===================== */}
      <g
        stroke="url(#circuit-fade)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M 1620 80 L 1380 80 L 1380 200 L 1240 200 L 1240 330 L 1330 330"
          className="circuit-trace"
          style={{ animationDelay: "0.6s" }}
        />
        <path
          d="M 1620 220 L 1500 220 L 1500 110"
          className="circuit-trace"
          style={{ animationDelay: "1.8s" }}
        />
        <path
          d="M 1560 60 L 1560 40"
          className="circuit-trace"
          style={{ animationDelay: "3s" }}
        />
      </g>
      <g fill="currentColor" fillOpacity="0.22">
        <circle cx="1380" cy="80" r="4" />
        <circle cx="1380" cy="200" r="4" />
        <circle cx="1240" cy="200" r="4" />
        <circle cx="1500" cy="220" r="3" />
      </g>
      {/* folha 2 - oval lisa estilo vitoria-regia */}
      <g transform="translate(1250 360) rotate(-12)">
        <ellipse
          cx="0"
          cy="0"
          rx="78"
          ry="46"
          fill="url(#leaf-fill)"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        {/* recorte caracteristico da vitoria-regia */}
        <path d="M -76 0 L -8 0" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.2" />
        <path d="M 0 -42 L 0 42" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.6" />
        <path d="M -56 -20 L 56 20" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.5" />
        <path d="M -56 20 L 56 -20" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.5" />
      </g>

      {/* ===================== CANTO INFERIOR ESQUERDO ===================== */}
      <g
        stroke="url(#circuit-fade)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M -20 760 L 160 760 L 160 640 L 280 640 L 280 740 L 400 740"
          className="circuit-trace"
          style={{ animationDelay: "1.4s" }}
        />
        <path
          d="M 80 920 L 80 820 L 220 820"
          className="circuit-trace"
          style={{ animationDelay: "2.6s" }}
        />
      </g>
      <g fill="currentColor" fillOpacity="0.22">
        <circle cx="160" cy="760" r="4" />
        <circle cx="160" cy="640" r="3" />
        <circle cx="280" cy="640" r="3" />
        <circle cx="280" cy="740" r="3" />
        <circle cx="80" cy="820" r="3" />
      </g>
      {/* folha 3 - composta tipo samambaia, varias foliolos pequenos */}
      <g transform="translate(60 620) rotate(-25)">
        <path
          d="M 0 0 L 90 -10"
          stroke="currentColor"
          strokeOpacity="0.30"
          strokeWidth="1.2"
        />
        {[
          { x: 10, y: 0, len: 14 },
          { x: 22, y: -2, len: 18 },
          { x: 36, y: -4, len: 22 },
          { x: 50, y: -6, len: 20 },
          { x: 64, y: -8, len: 16 },
          { x: 76, y: -9, len: 12 },
        ].map((f, i) => (
          <g key={`fl-${i}`}>
            <ellipse
              cx={f.x}
              cy={f.y - f.len / 2}
              rx="4"
              ry={f.len / 2}
              fill="url(#leaf-fill)"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="0.6"
            />
            <ellipse
              cx={f.x}
              cy={f.y + f.len / 2}
              rx="4"
              ry={f.len / 2}
              fill="url(#leaf-fill)"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="0.6"
            />
          </g>
        ))}
      </g>

      {/* ===================== CANTO INFERIOR DIREITO ===================== */}
      <g
        stroke="url(#circuit-fade)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M 1620 700 L 1430 700 L 1430 580 L 1300 580 L 1300 680 L 1180 680"
          className="circuit-trace"
          style={{ animationDelay: "0.3s" }}
        />
        <path
          d="M 1620 840 L 1500 840 L 1500 760"
          className="circuit-trace"
          style={{ animationDelay: "2s" }}
        />
        <path
          d="M 1380 920 L 1380 800 L 1300 800"
          className="circuit-trace"
          style={{ animationDelay: "3.4s" }}
        />
      </g>
      <g fill="currentColor" fillOpacity="0.22">
        <circle cx="1430" cy="700" r="4" />
        <circle cx="1430" cy="580" r="3" />
        <circle cx="1300" cy="580" r="3" />
        <circle cx="1300" cy="680" r="3" />
        <circle cx="1500" cy="840" r="3" />
        <circle cx="1380" cy="800" r="3" />
      </g>
      {/* folha 4 - lanceolada com gota d'agua */}
      <g transform="translate(1500 540) rotate(35)">
        <path
          d="M 0 0 Q 30 -50, 80 -55 Q 60 -20, 0 0 Z"
          fill="url(#leaf-fill)"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <path d="M 4 -4 Q 30 -28, 72 -50" stroke="currentColor" strokeOpacity="0.28" strokeWidth="0.8" />
        <circle cx="58" cy="-44" r="2.4" fill="currentColor" fillOpacity="0.32" />
      </g>

      {/* ============= MICRO-RESISTORES / CAPACITORES NAS LATERAIS ============ */}
      <g fill="currentColor" fillOpacity="0.14">
        <rect x="40" y="430" width="14" height="6" rx="1" />
        <rect x="1546" y="120" width="14" height="6" rx="1" />
        <rect x="1546" y="680" width="6" height="14" rx="1" />
        <rect x="40" y="600" width="6" height="14" rx="1" />
      </g>

      {/* ============= NUMERACAO TECNICA SUTIL EM CADA QUADRANTE ============ */}
      <g
        fill="currentColor"
        fillOpacity="0.30"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize="10"
        letterSpacing="0.18em"
      >
        <text x="32" y="48">R-001 · MNS</text>
        <text x="1500" y="48">N-PCB-AM</text>
        <text x="32" y="876">EST · MMXXVI</text>
        <text x="1480" y="876">FAMETRO·26</text>
      </g>
    </svg>
  );
}
