# Amazonas Recicla

> Plataforma sociotécnica de incentivo ao descarte correto de resíduos sólidos urbanos na Amazônia. Combina uma **lixeira inteligente com classificação automática por visão computacional** a uma **plataforma digital gamificada** com métricas auditáveis para acesso a incentivos legais (IPTU Verde, créditos Ecoenel, brindes).

**Trabalho de Engenharia da Computação — 6º período noturno — FAMETRO / Inov@tech 2026.**

🌐 **Em produção:** [amazonas-recicla.vercel.app](https://amazonas-recicla.vercel.app)
📦 **Repositório:** [github.com/deskytop/amazonas-recicla-inovatech](https://github.com/deskytop/amazonas-recicla-inovatech)

---

## Sumário

- [Visão geral](#visão-geral)
- [Stack](#stack)
- [Arquitetura](#arquitetura)
- [Superfícies do produto](#superfícies-do-produto)
  - [Site público (visitante)](#1-site-público-visitante)
  - [Aplicativo do usuário (mobile-first)](#2-aplicativo-do-usuário-mobile-first)
  - [Kiosk (tablet na lixeira)](#3-kiosk-tablet-na-lixeira)
  - [Firmware (ESP32 + ESP32-CAM + Mega)](#4-firmware-esp32--esp32-cam--mega)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Setup local](#setup-local)
- [Segurança](#segurança)
- [Equipe](#equipe)

---

## Visão geral

A Amazônia possui a pior infraestrutura de gestão de resíduos do Brasil: **91,9 %** dos municípios do Amazonas ainda usam lixões a céu aberto (IBGE, 2024), enquanto **182 mil toneladas de plástico** vão para os rios anualmente (UFPA, 2024).

O **Amazonas Recicla** propõe uma resposta sociotécnica:

1. **Uma lixeira que enxerga.** ESP32-CAM captura uma imagem do resíduo no momento do descarte; a Claude Sonnet 4.6 (vision) classifica em plástico, metal, vidro ou papel.
2. **Uma plataforma que comprova.** Cada descarte vira evento auditável vinculado ao usuário, com pontos creditados em tempo real e histórico imutável.
3. **Incentivos reais.** Os pontos podem ser convertidos em IPTU Verde, créditos Ecoenel e prêmios institucionais.

Toda a interface — site, aplicativo e kiosk — é **100 % responsiva e otimizada para mobile**, já que o ponto de contato principal é o celular do usuário diante da lixeira.

---

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend / Fullstack | **Next.js 16** (App Router, Server Components) + **React 19** |
| Linguagem | **TypeScript 5** |
| Estilo | **Tailwind CSS 4** + shadcn/ui + base-ui |
| Banco de dados | **Supabase (Postgres)** + Row Level Security |
| ORM | **Drizzle ORM** |
| Autenticação | **Supabase Auth** (OAuth Google) |
| Realtime | **Supabase Realtime** (atualização do kiosk em tempo real) |
| Mapa | **MapLibre GL** + react-map-gl |
| QR Code | html5-qrcode (leitura) + qrcode (geração) |
| Validação | **Zod** |
| Visão computacional | **Claude Sonnet 4.6** via Anthropic SDK |
| Firmware | **Arduino / C++** — ESP32 DevKit, ESP32-CAM AI-Thinker, Arduino Mega |
| Deploy | **Vercel** (web) |
| Testes | **Vitest** |

---

## Arquitetura

```
┌──────────────────────────────────────────────────────────────────────┐
│                          USUÁRIO (celular)                           │
│  escaneia QR da lixeira ──► /app/bin/<código>/iniciar ──► inicia    │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ Supabase Realtime
┌───────────────────────────────▼──────────────────────────────────────┐
│                         BACKEND (Next.js + Supabase)                 │
│  • API Routes /api/bins/[code]/...                                   │
│  • Autenticação Google OAuth                                         │
│  • Postgres + RLS + Drizzle                                          │
│  • Anthropic SDK (visão computacional)                               │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ HTTPS (BIN_API_KEY bcrypt)
┌───────────────────────────────▼──────────────────────────────────────┐
│                            LIXEIRA                                   │
│  ESP32-CAM  ──UART2 460800──►  ESP32 DevKit  ──UART──►  Arduino Mega│
│  (câmera)                      (gateway HTTPS)          (motor/servo)│
└──────────────────────────────────────────────────────────────────────┘
```

A separação CAM + DevKit resolve o brownout do regulador interno do ESP32-CAM (pico de ~500 mA quando o Wi-Fi liga). O CAM cuida apenas da imagem; o DevKit é o gateway HTTPS para o backend.

---

## Superfícies do produto

> _As imagens abaixo são placeholders — substituir por screenshots reais da plataforma._

### 1. Site público (visitante)

Landing page institucional totalmente responsiva. Comunica problema, solução e estatísticas de impacto. Mobile-first, sem JavaScript pesado, com SSR via Next.js.

**URL:** [amazonas-recicla.vercel.app](https://amazonas-recicla.vercel.app)

| Rota | Página |
|---|---|
| `/` | Hero + manifesto + métricas-chave |
| `/sobre` | Como funciona a lixeira e a plataforma |
| `/dados` | Painel público de impacto agregado |
| `/equipe` | Equipe e orientação acadêmica |

> 📷 _**[placeholder]** Screenshot da home — hero `Recicle. Receba. Comprove.` (desktop e mobile)._
>
> 📷 _**[placeholder]** Screenshot da página `/sobre` mostrando os 3 passos do fluxo._

---

### 2. Aplicativo do usuário (mobile-first)

Após login via Google, o usuário acessa o app autenticado em `/app`. Todas as telas foram desenhadas **primeiro no celular** — o site adapta-se para tablet/desktop, nunca o contrário.

**URL:** [amazonas-recicla.vercel.app/app](https://amazonas-recicla.vercel.app/app)

| Rota | Função |
|---|---|
| `/app` | Dashboard com saldo de pontos e atalhos |
| `/app/escanear` | Leitor de QR Code da lixeira (câmera do celular) |
| `/app/bin/[código]/iniciar` | Tela de confirmação para iniciar sessão de descarte |
| `/app/sessao/[token]` | Acompanhamento em tempo real do descarte ativo |
| `/app/historico` | Linha do tempo de todos os descartes do usuário |
| `/app/mapa` | Mapa de lixeiras (MapLibre GL) |
| `/app/missoes` | Missões gamificadas (multiplicadores, metas) |
| `/app/recompensas` | Catálogo de recompensas resgatáveis |
| `/app/perfil` | Dados do usuário e configurações |

> 📷 _**[placeholder]** Mosaico mobile: dashboard, escaneamento QR, sessão ativa, mapa, recompensas._

---

### 3. Kiosk (tablet na lixeira)

Interface dedicada para o **tablet acoplado fisicamente na lixeira**. Mostra QR Code dinâmico, status do equipamento, e ao iniciar uma sessão exibe em tempo real o usuário conectado, o material detectado e os pontos creditados — com animação de confete na confirmação.

**URL pública do kiosk:**

```
amazonas-recicla.vercel.app/kiosk/bin/<CÓDIGO_DA_LIXEIRA>
```

Exemplo real em uso na apresentação:

```
amazonas-recicla.vercel.app/kiosk/bin/BIN-MNS-001
```

> A rota `/kiosk/bin/[binCode]` é parametrizada pelo código único da lixeira (`BIN-MNS-001`, `BIN-MNS-002`, ...). Cada lixeira tem seu próprio QR Code, e o tablet fica fixado naquela URL específica, atualizando-se via Supabase Realtime sempre que uma sessão é aberta naquela bin.

**Funcionalidades do kiosk:**

- QR Code dinâmico que aponta para `/app/bin/<código>/iniciar`
- Detecção em tempo real quando o usuário escaneia (broadcast Supabase)
- Tela de boas-vindas com nome do usuário ao iniciar sessão
- Visualização ao vivo do material classificado pela IA
- Animação de confete sincronizada com a confirmação do descarte

> 📷 _**[placeholder]** Foto do tablet na lixeira + screenshot da tela de boas-vindas + tela de confete pós-descarte._

---

### 4. Firmware (ESP32 + ESP32-CAM + Mega)

Arquitetura distribuída em três microcontroladores comunicando-se via UART:

| Componente | Papel |
|---|---|
| **ESP32-CAM AI-Thinker** | Captura a imagem do resíduo |
| **ESP32 DevKit** | Gateway: Wi-Fi, HTTPS para o backend, polling de sessão ativa |
| **Arduino Mega** | Controle físico: servo da gaveta, sensor IR, ultrassônico de nível, motor NEMA17 (V2) |

Fluxo end-to-end:

```
1. Usuário inicia sessão no celular
2. DevKit detecta via polling (1.5s)
3. DevKit envia CAPTURE → ESP32-CAM
4. CAM responde com JPEG via UART
5. DevKit faz POST /classify-image para o backend
6. Backend chama Claude Sonnet 4.6 (vision)
7. Claude retorna material + pontos
8. DevKit faz POST /complete
9. Celular e kiosk atualizam via Realtime → confete 🎉
```

Detalhes completos de cabeamento, protocolo UART, ritual de flash e troubleshooting: [`firmware/README.md`](firmware/README.md).

> 📷 _**[placeholder]** Foto da lixeira montada + diagrama do circuito + close do ESP32-CAM._

---

## Estrutura do repositório

| Pasta | Conteúdo |
|---|---|
| [`web/`](web/) | Next.js 16 — site institucional, app autenticado, kiosk e API. Deploy via Vercel. |
| [`firmware/`](firmware/) | Sketches Arduino — gateway ESP32, ESP32-CAM e Arduino Mega. |
| [`shared/`](shared/) | Contratos e tipos compartilhados entre web e firmware. |
| `docs/superpowers/` | Especificações e planos de execução (locais). |
| `archives/` | Material de pesquisa, protótipos, PDF do trabalho — **não versionado**. |

---

## Setup local

> **Pré-requisitos:** Node.js 20+, conta gratuita Supabase, conta Google (para OAuth).

```bash
# 1. Clone e instale
git clone https://github.com/deskytop/amazonas-recicla-inovatech.git
cd amazonas-recicla-inovatech/web
npm install

# 2. Crie seu próprio projeto Supabase (gratuito)
#    Dashboard: https://supabase.com/dashboard → New project
#    Region recomendada: South America (São Paulo)

# 3. Configure variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com suas credenciais — NUNCA commita .env.local

# 4. Rode
npm run dev
```

Scripts úteis:

```bash
npm run dev          # servidor local
npm run build        # build de produção
npm run lint         # ESLint
npm run test         # Vitest
npm run db:push      # aplica schema Drizzle no Supabase
npm run db:studio    # abre o Drizzle Studio
npm run seed:bin     # cria uma bin de teste
npm run seed:rewards # popula catálogo de recompensas
```

Detalhe completo do schema do banco, fluxos críticos e contratos da API: ver [`docs/superpowers/specs/2026-05-07-amazonas-recicla-design.md`](docs/superpowers/specs/2026-05-07-amazonas-recicla-design.md).

---

## Segurança

**Este é um repositório PÚBLICO.** Antes de contribuir, leia [`SECURITY.md`](SECURITY.md).

| Faça | Não faça |
|---|---|
| ✅ Use `.env.local` para credenciais (já no `.gitignore`) | ❌ NUNCA commitar `.env`, `.env.local` ou qualquer arquivo com chave real |
| ✅ Use `NEXT_PUBLIC_*` para o que é seguro expor no client | ❌ NUNCA importar `SUPABASE_SERVICE_ROLE_KEY` em arquivo com `"use client"` |
| ✅ Crie projeto Supabase pessoal para desenvolvimento | ❌ Nunca compartilhar credenciais entre devs |
| ✅ Revise `git diff --staged` antes de commitar | ❌ Não rode `git add -A` sem revisar o staged |
| ✅ Reporte vulnerabilidades via GitHub Security Advisory | ❌ Não abra issue pública sobre falha de segurança |

Auditoria automática: **GitHub Secret Scanning**, **Gitleaks** em cada PR/push e **Dependabot** monitorando dependências.

---

## Equipe

16 alunos do curso de Engenharia da Computação — FAMETRO, 6º período noturno.

**Orientador:** Silvano Tavares Batista Junior.

Lista completa de membros: ver `/equipe` no site em produção ou [`docs/superpowers/specs/2026-05-07-amazonas-recicla-design.md`](docs/superpowers/specs/2026-05-07-amazonas-recicla-design.md) (seção 2).

---

## Status

Plataforma em produção. Apresentação na **Inov@tech 2026** — FAMETRO, Manaus.
