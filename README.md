# Amazonas Recicla

> Plataforma sociotécnica de incentivo ao descarte correto de resíduos sólidos urbanos na Amazônia. Combina uma **lixeira inteligente com classificação automática por visão computacional** a uma **plataforma digital gamificada** com métricas auditáveis para acesso a incentivos legais (IPTU Verde, créditos Ecoenel, brindes).

**Trabalho de Engenharia da Computação — 6º período noturno — FAMETRO / Inov@tech 2026.**

🌐 **Em produção:** [amazonas-recicla.vercel.app](https://amazonas-recicla.vercel.app)
📦 **Repositório:** [github.com/deskytop/amazonas-recicla-inovatech](https://github.com/deskytop/amazonas-recicla-inovatech)
👨‍💻 **Autor / Desenvolvedor:** Daniel Melo Vieira — implementação completa (web + firmware + integrações) realizada individualmente.

---

## Sumário

- [Visão geral](#visão-geral)
- [Highlights técnicos](#highlights-técnicos)
- [Stack](#stack)
- [Arquitetura](#arquitetura)
- [Site público (visitante)](#site-público-visitante)
- [Aplicativo do usuário (mobile-first, PWA)](#aplicativo-do-usuário-mobile-first-pwa)
- [Kiosk (tablet na lixeira)](#kiosk-tablet-na-lixeira)
- [Firmware (ESP32 + ESP32-CAM + Mega)](#firmware-esp32--esp32-cam--mega)
- [Modelo de dados](#modelo-de-dados)
- [API](#api)
- [Gamificação](#gamificação)
- [Setup local](#setup-local)
- [Segurança](#segurança)
- [Equipe acadêmica](#equipe-acadêmica)

---

## Visão geral

A Amazônia possui a pior infraestrutura de gestão de resíduos do Brasil: **91,9 %** dos municípios do Amazonas ainda usam lixões a céu aberto (IBGE, 2024), enquanto **182 mil toneladas de plástico** vão para os rios anualmente (UFPA, 2024).

O **Amazonas Recicla** propõe uma resposta sociotécnica:

1. **Uma lixeira que enxerga.** ESP32-CAM captura uma imagem do resíduo no momento do descarte; a Claude Sonnet 4.6 (vision) classifica em plástico, metal, vidro ou papel.
2. **Uma plataforma que comprova.** Cada descarte vira evento auditável vinculado ao usuário, com pontos creditados em tempo real e histórico imutável.
3. **Incentivos reais.** Os pontos podem ser convertidos em IPTU Verde, créditos Ecoenel e prêmios institucionais.

Toda a interface — site, aplicativo e kiosk — é **100 % responsiva e otimizada para mobile**, já que o ponto de contato principal é o celular do usuário diante da lixeira.

---

## Highlights técnicos

O projeto integra cinco competências de engenharia em um único produto funcional:

| Domínio | O que foi construído |
|---|---|
| **Fullstack web** | Next.js 16 com App Router, Server Components, Server Actions, Realtime via Supabase, autenticação OAuth, PWA instalável, design system próprio com Tailwind 4. |
| **IoT / Embarcados** | Firmware em C++ para três microcontroladores (ESP32-CAM, ESP32 DevKit, Arduino Mega) com comunicação UART entre placas, Wi-Fi com captive portal, HTTPS autenticado por chave bcrypt, divisor de tensão calculado para nivelamento lógico 5V↔3.3V. |
| **Visão computacional** | Integração direta com Claude Sonnet 4.6 via Anthropic SDK para classificação de resíduos a partir de JPEG capturado em tempo real pela câmera embarcada. |
| **Arquitetura de sistemas** | Modelagem de domínio (sessões com lifecycle, missões, recompensas, níveis), Row Level Security no Postgres, contrato de API documentado, observabilidade via heartbeat das lixeiras. |
| **Engenharia de qualidade** | TypeScript strict, validação Zod em todos os endpoints, testes unitários com Vitest, ESLint, GitHub Secret Scanning + Gitleaks + Dependabot configurados. |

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

## Site público (visitante)

Landing page institucional totalmente responsiva. Comunica problema, solução e estatísticas de impacto. Mobile-first, SSR via Next.js, sem JavaScript pesado.

**URL:** [amazonas-recicla.vercel.app](https://amazonas-recicla.vercel.app)

| Rota | Página |
|---|---|
| `/` | Hero + manifesto + métricas-chave |
| `/sobre` | Como funciona a lixeira e a plataforma |
| `/dados` | Painel público de impacto agregado |
| `/equipe` | Equipe acadêmica e orientação |

> <p align="center">
>   <img src="./assets/hero-desktop.png" alt="Desktop" width="520">
>   <img src="./assets/hero-mobile.png" alt="Mobile" width="180">
>   <br>
>   <em>Screenshot da home — hero <code>Recicle. Receba. Comprove.</code> (desktop e mobile).</em>
> </p>
>
---

## Aplicativo do usuário (mobile-first, PWA)

Após login via Google, o usuário acessa o app autenticado em `/app`. Todas as telas foram desenhadas **primeiro no celular** — o site adapta-se para tablet/desktop, nunca o contrário. **O aplicativo é instalável como PWA** (manifest configurado com `display: fullscreen` e tema verde).

**URL:** [amazonas-recicla.vercel.app/app](https://amazonas-recicla.vercel.app/app)

| Rota | Função |
|---|---|
| `/app` | Dashboard com saldo, nível, próximas missões |
| `/app/escanear` | Leitor de QR Code da lixeira (câmera do celular) |
| `/app/bin/[código]/iniciar` | Tela de confirmação para iniciar sessão de descarte |
| `/app/sessao/[token]` | Acompanhamento em tempo real do descarte ativo |
| `/app/historico` | Linha do tempo de todos os descartes |
| `/app/historico/[sessionId]` | Detalhe individual de um descarte (material, pontos, foto) |
| `/app/mapa` | Mapa de lixeiras (MapLibre GL) |
| `/app/missoes` | Missões gamificadas |
| `/app/recompensas` | Catálogo de recompensas resgatáveis |
| `/app/recompensas/[id]` | Detalhe de uma recompensa + fluxo de resgate |
| `/app/perfil` | Dados do usuário, nível atual e progresso |


> <p align="center">
>   <img src="./assets/app-mobile.png" alt="Dashboard" width="160">
>   <img src="./assets/app-scanner.png" alt="Escaneamento QR" width="160">
>   <img src="./assets/app-mapa.png" alt="Mapa" width="160">
>   <img src="./assets/app-rewards.png" alt="Recompensas" width="160">
>   <img src="./assets/app-perfil.png" alt="Perfil" width="160">
>   <br>
>   <em>📷 Mosaico mobile: dashboard, escaneamento QR, mapa, recompensas, perfil com nível.</em>
> </p>

---

## Kiosk (tablet na lixeira)

Interface dedicada para o **tablet acoplado fisicamente na lixeira**. Mostra QR Code dinâmico, status do equipamento, e ao iniciar uma sessão exibe em tempo real o usuário conectado, o material detectado e os pontos creditados — com animação de confete na confirmação.

**URL pública do kiosk:**

```
amazonas-recicla.vercel.app/kiosk/bin/<CÓDIGO_DA_LIXEIRA>
```

Exemplo real em uso na apresentação:

```
amazonas-recicla.vercel.app/kiosk/bin/BIN-MNS-001
```

A rota `/kiosk/bin/[binCode]` é parametrizada pelo código único da lixeira (`BIN-MNS-001`, `BIN-MNS-002`, ...). Cada lixeira tem seu próprio QR Code, e o tablet fica fixado naquela URL específica, atualizando-se via Supabase Realtime sempre que uma sessão é aberta naquela bin.

**Funcionalidades:**

- QR Code dinâmico que aponta para `/app/bin/<código>/iniciar`
- Detecção em tempo real quando o usuário escaneia (broadcast Supabase)
- Tela de boas-vindas com nome do usuário ao iniciar sessão
- Visualização ao vivo do material classificado pela IA
- Animação de confete sincronizada com a confirmação do descarte

> <p align="center">
>   <img src="./assets/qrcode-painel.png" alt="Painel kiosk com QR Code" width="700">
>   <br>
>   <em>📷 Tela do painel kiosk da lixeira — QR Code para escanear e descartar, com fato educativo rotativo.</em>
> </p>

---

## Firmware (ESP32 + ESP32-CAM + Mega)

Arquitetura distribuída em três microcontroladores que se comunicam via UART. Cada placa tem um papel claro, o que mantém o código de cada uma simples e desacopla os domínios (visão, conectividade, atuação física).

### Hardware

| Componente | Papel |
|---|---|
| **ESP32-CAM AI-Thinker** | Captura a imagem do resíduo |
| **ESP32 DevKit (38-pin)** | Gateway: Wi-Fi, HTTPS para o backend, polling de sessão ativa |
| **Arduino Mega 2560** | Controle físico: servo da gaveta, sensor IR, ultrassônico de nível, motor NEMA17 (V2) |

### Por que separar CAM e DevKit?

O regulador LDO interno do ESP32-CAM não dá conta do pico de ~500 mA quando o Wi-Fi liga, causando brownout. A solução foi dividir responsabilidades:

- **CAM** fica só com a câmera (sem Wi-Fi → sem pico).
- **DevKit** assume o Wi-Fi e o HTTPS para o backend.
- A imagem trafega do CAM para o DevKit via **UART2 a 460 800 baud**, em 4 fios (5V, GND, TX, RX).

Como o Mega trabalha em 5V e o ESP32 em 3.3V, o sentido **Mega → ESP32 usa divisor de tensão** (R 2K2 + R 4K7 → ~3.4V, dentro da faixa lógica HIGH do ESP32 e seguro contra clamp diodes).

### Conectividade e provisionamento

- **WiFiManager** com captive portal: no primeiro boot, o DevKit cria a rede `AmazonasRecicla-Setup` (senha `recicla123`). O usuário conecta o celular, escolhe a rede local e digita a senha — credenciais ficam persistidas em flash.
- **Trocar de rede** (ex: casa → feira da apresentação): segurar o botão `BOOT` por 5 s para zerar credenciais.
- **Autenticação no backend** via header `BIN_API_KEY` por lixeira, armazenado **hasheado com bcrypt** no banco (não em texto plano).

### Protocolo UART (DevKit ↔ Mega)

O DevKit envia comandos pelo UART2 e o Mega responde:

| Comando | Resposta | Quando |
|---|---|---|
| `PING` | `PONG <versao>` | Boot do DevKit |
| `HOME` | `OK home` | Início de operação |
| `OPEN_DRAWER` / `CLOSE_DRAWER` | `OK drawer_open/closed` | Início e fim da sessão |
| `GOTO <plastic\|metal\|glass\|paper\|home>` | `OK goto <material>` | Após Claude classificar |
| `GET_FILL` | `FILL <percent>` | Heartbeat |
| `GET_IR` | `IR <0\|1>` | Debug |

**Modo gracioso:** se o Mega não responder ao PING inicial, o DevKit continua funcionando sem ele — permite testar o fluxo digital antes do hardware estar montado.

### Fluxo end-to-end de um descarte

```
1. Usuário inicia sessão no celular              → POST /api/bins/[code]/sessions
2. DevKit detecta via polling (1.5s)             → GET /api/bins/[code]/active-session
3. DevKit envia CAPTURE para o ESP32-CAM         → UART2
4. CAM responde com JPEG via UART                → JPEG <N> + N bytes
5. DevKit faz POST /classify-image               → multipart com a foto
6. Backend chama Claude Sonnet 4.6 (vision)      → Anthropic SDK
7. Claude retorna material + pontos              → JSON
8. DevKit faz POST /complete                     → credita pontos
9. Celular e kiosk atualizam via Realtime        → confete 🎉
```

### Roadmap de hardware

| # | Funcionalidade | Status |
|---|---|:-:|
| 1 | Wi-Fi + heartbeat (DevKit) | ✅ |
| 2 | Polling + classify + complete (DevKit) | ✅ |
| 3 | Classificação real via Claude vision (CAM + DevKit + backend) | ✅ |
| 4 | Servo SG90 da trava da gaveta | 🔜 |
| 5 | Sensor IR confirmando deposição | 🔜 |
| 6 | HC-SR04 medindo fill level real | 🔜 |
| 7 | Motor NEMA17 + A4988 direcionando compartimentos | V2 |

---

## Modelo de dados

Schema gerenciado por Drizzle ORM sobre Supabase Postgres, com Row Level Security em todas as tabelas que cruzam usuários.

| Tabela | Propósito |
|---|---|
| `profiles` | Perfil do usuário (1:1 com `auth.users` do Supabase) — saldo, pontos lifetime, nível |
| `bins` | Lixeiras físicas — código, localização, chave de API (bcrypt), heartbeat |
| `sessions` | Sessões de descarte com lifecycle: `awaiting_material → material_detected → completed` (ou `expired`) |
| `rewards` | Catálogo de recompensas (IPTU Verde, créditos Ecoenel, brindes) |
| `redemptions` | Resgates feitos por usuários, com auditoria de pontos descontados |
| `missions` | Missões disponíveis (metas com multiplicadores) |
| `user_missions` | Progresso de cada usuário em cada missão |

---

## API

Todas as rotas em `/api/*` são serverless functions Next.js, validadas com Zod e protegidas conforme o contexto (sessão de usuário para o app, chave bcrypt para o firmware).

| Endpoint | Método | Quem chama | Função |
|---|---|---|---|
| `/api/health` | GET | qualquer | Health check |
| `/api/bins/[code]/heartbeat` | POST | firmware | Ping da lixeira (status, fill level) |
| `/api/bins/[code]/active-session` | GET | firmware | Polling de sessão ativa |
| `/api/bins/[code]/sessions` | POST | app | Cria uma nova sessão de descarte |
| `/api/sessions/[token]` | GET | app/kiosk | Estado atual da sessão |
| `/api/sessions/[token]/classify` | POST | firmware | Classifica (sem imagem — fallback) |
| `/api/sessions/[token]/classify-image` | POST | firmware | Envia JPEG + classifica via Claude vision |
| `/api/sessions/[token]/complete` | POST | firmware | Encerra sessão e credita pontos |

---

## Gamificação

Sistema de progressão por **pontos lifetime acumulados**, com 5 níveis em metáfora botânica:

| Nível | Nome | Faixa de pontos |
|:-:|---|---|
| 1 | Semente | 0 – 499 |
| 2 | Broto | 500 – 1.999 |
| 3 | Folha | 2.000 – 4.999 |
| 4 | Galho | 5.000 – 9.999 |
| 5 | Árvore | 10.000+ |

Complementado por **missões com multiplicadores temporários** e **catálogo de recompensas** trocáveis pelo saldo de pontos.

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

Scripts disponíveis:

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

Para o firmware, abrir o sketch correspondente no Arduino IDE 2.x com o board `ESP32 Dev Module` (gateway) ou `AI Thinker ESP32-CAM` (câmera). Bibliotecas necessárias: **WiFiManager** (tzapu) e **ArduinoJson** (v7.x).

---

## Segurança

Repositório público. Boas práticas exigidas em todo PR:

| Faça | Não faça |
|---|---|
| ✅ Use `.env.local` para credenciais (já no `.gitignore`) | ❌ NUNCA commitar `.env`, `.env.local` ou qualquer arquivo com chave real |
| ✅ Use `NEXT_PUBLIC_*` para o que é seguro expor no client | ❌ NUNCA importar `SUPABASE_SERVICE_ROLE_KEY` em arquivo com `"use client"` |
| ✅ Crie projeto Supabase pessoal para desenvolvimento | ❌ Nunca compartilhar credenciais entre devs |
| ✅ Revise `git diff --staged` antes de commitar | ❌ Não rode `git add -A` sem revisar o staged |
| ✅ Reporte vulnerabilidades via GitHub Security Advisory | ❌ Não abra issue pública sobre falha de segurança |

**Auditoria automática:** GitHub Secret Scanning, **Gitleaks** rodando em todo PR/push e **Dependabot** monitorando dependências. Variáveis com prefixo `NEXT_PUBLIC_` são embutidas no bundle do navegador — qualquer segredo real precisa ficar sem esse prefixo e ser usado apenas no servidor.

---

## Equipe acadêmica

Projeto registrado como trabalho da turma de Engenharia da Computação da FAMETRO — 6º período noturno, 2026. Apesar de constar como trabalho em grupo, **a implementação técnica completa (web + firmware + integrações) foi realizada individualmente por Daniel Melo Vieira**.

**Orientador:** Silvano Tavares Batista Junior.

---

## Status

Plataforma em produção. Apresentação na **Inov@tech 2026** — FAMETRO, Manaus.
