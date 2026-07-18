# Ouvidoria Digital — Prefeitura Municipal

Sistema de ouvidoria com atendimento por IA (Ouvidor Digital), triagem automática de demandas, encaminhamento entre secretarias e painel de acompanhamento para secretários e prefeito.

---

## ✨ Funcionalidades

### Para o cidadão
- **Chat interativo com IA (Ouvidor Digital)** — coleta a demanda em linguagem natural, faz perguntas de esclarecimento e gera um resumo estruturado.
- **Protocolo automático** — cada demanda recebe um número (`OUV-AAAA-NNNNNN`) para acompanhamento.
- **Consulta pública** — o cidadão acompanha status e respostas informando protocolo + CPF.

### Para secretários
- **Painel com as demandas da própria secretaria** — filtros por status, ordenação por prioridade e SLA.
- **Responder ao cidadão** — respostas ficam visíveis na consulta pública.
- **Encaminhar** — enviar a demanda para outra secretaria ou outro usuário do sistema, com justificativa.
- **Timeline completa** — cada movimentação registrada (criação, triagem, atribuição, visualização, resposta, encaminhamento, resolução) com autor e duração em cada etapa.

### Para o prefeito
- **Visão geral** — total de demandas, distribuição por status e por secretaria, tempo médio até resolução.
- **Acesso a qualquer demanda** — histórico completo com quanto tempo ficou com cada usuário/secretaria.

### Log e auditoria
Todas as ações relevantes geram registro em `movimentacoes` (quem, quando, o quê, de onde para onde), permitindo reconstituir o ciclo de vida de qualquer demanda.

---

## 🧱 Stack

- **Frontend / SSR:** TanStack Start v1 (React 19 + Vite 7)
- **Estilo:** Tailwind CSS v4 + shadcn/ui
- **Backend gerenciado:** Lovable Cloud (Postgres + Auth + Storage + RLS)
- **IA:** Lovable AI Gateway (modelo `google/gemini-3-flash-preview`) para triagem e conversação
- **Deploy:** Cloudflare Workers (edge)

---

## 🚀 Rodando localmente

```bash
bun install
bun run dev
```

O app sobe em `http://localhost:8080`.

Variáveis de ambiente já vêm configuradas via Lovable Cloud (`.env` gerado automaticamente). Não edite `src/integrations/supabase/*` — são arquivos gerados.

---

## 🔐 Acesso (MVP demo)

Este é um MVP de demonstração — o login é **sem senha**, apenas selecionando o perfil:

- **Cidadão:** botão *"Abrir nova demanda"* na home → vai direto para o chat.
- **Consulta:** *"Consultar protocolo"* → informa protocolo + CPF.
- **Interno:** link *"Acesso interno"* no topo da home → escolhe um usuário demo (secretário de qualquer pasta ou prefeito).

O banco já vem populado com várias secretarias (Educação, Saúde, Infraestrutura, Assistência Social, Meio Ambiente, etc.) e usuários demo.

---

## 🗂 Estrutura

```
src/
├── routes/                     # File-based routing (TanStack Router)
│   ├── __root.tsx              # Shell (head, favicon, Toaster)
│   ├── index.tsx               # Home institucional
│   ├── chat.tsx                # Chat do cidadão com o Ouvidor Digital
│   ├── protocolo.tsx           # Consulta pública por protocolo + CPF
│   ├── login.tsx               # Seleção de perfil (demo)
│   ├── secretario.tsx          # Painel do secretário (lista + detalhe)
│   └── prefeito.tsx            # Painel do prefeito (dashboard + demandas)
├── server/
│   └── ouvidoria.functions.ts  # createServerFn: triagem IA, CRUD demandas, dashboard
├── components/
│   ├── Timeline.tsx            # Histórico de movimentações
│   ├── StatusBadge.tsx
│   └── PainelHeader.tsx
├── hooks/useCurrentUser.ts
└── lib/                        # utils, formatação, storage
```

---

## 🧠 Fluxo de uma demanda

```text
Cidadão → Chat IA → resumo + classificação
                            │
                            ▼
                    Demanda criada (protocolo)
                            │
                            ▼
              Atribuída à secretaria sugerida
                            │
              ┌─────────────┼─────────────┐
              ▼             ▼             ▼
          Responder    Encaminhar     Resolver
              │             │             │
              └─────────────┴─────────────┘
                            ▼
                   Cidadão consulta protocolo
```

Cada seta gera uma linha em `movimentacoes` com timestamp e autor.

---

## 📄 Licença

Projeto de demonstração (MVP). Uso institucional livre pela Prefeitura Municipal.
