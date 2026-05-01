
# Sistema de Ouvidoria Municipal — MVP

## Visão geral
Plataforma web onde cidadãos abrem demandas via chat com um "Ouvidor Digital" (IA Gemini), que faz a triagem e encaminha automaticamente para a Secretaria correta. Secretários respondem ou repassam, e o Prefeito acompanha tudo com histórico completo e tempo em cada responsável.

## Perfis de usuário

1. **Cidadão** — Abre demanda no chat (informa nome, CPF e contato no início, sem senha). Recebe número de protocolo para consultar depois.
2. **Secretário** — Vê demandas da sua secretaria, responde ao cidadão ou encaminha para outro usuário do sistema (outro secretário ou colaborador).
3. **Prefeito** — Vê todas as demandas, status, histórico completo e tempo em posse de cada responsável.

## Fluxo do Cidadão (chat com Gemini)

1. Cidadão acessa a página inicial → "Abrir nova demanda" ou "Consultar protocolo".
2. Chat pede: nome, CPF, telefone/email.
3. IA conduz a conversa para entender a demanda (faz perguntas de esclarecimento: local, urgência, descrição).
4. Quando tem informação suficiente, a IA:
   - Resume a demanda.
   - Classifica a categoria.
   - Sugere a Secretaria responsável.
   - Pede confirmação do cidadão antes de protocolar.
5. Sistema gera **protocolo** (ex: `OUV-2026-000123`) e mostra na tela.
6. Cidadão pode voltar depois e consultar pelo protocolo + CPF para ver respostas.

## Painel do Secretário

- Lista de demandas da sua secretaria (filtros: novas, em andamento, respondidas, encaminhadas).
- Detalhe da demanda: dados do cidadão, transcrição do chat com a IA, resumo gerado, histórico de movimentações.
- Ações: **Responder ao cidadão**, **Encaminhar** (escolhe outro usuário do sistema com motivo), **Marcar como resolvida**.
- Indicador de tempo desde o recebimento.

## Painel do Prefeito

- Visão geral: total de demandas, por status, por secretaria, tempo médio de resposta.
- Lista completa de demandas com busca e filtros (secretaria, status, período).
- Detalhe de qualquer demanda com **timeline completa**: quem recebeu, quando, quanto tempo ficou, encaminhamentos, respostas.

## Secretarias pré-cadastradas (seed)

- Secretaria de Educação
- Secretaria de Saúde
- Secretaria de Infraestrutura e Obras
- Secretaria de Assistência Social
- Secretaria de Meio Ambiente
- Secretaria de Cultura, Esporte e Lazer
- Secretaria de Fazenda
- Secretaria de Segurança Pública
- Secretaria de Transporte e Mobilidade
- Secretaria de Administração

Cada secretaria com 1–2 secretários fictícios atrelados.

## Login demo (sem senha)

Tela de login mostra **lista de usuários fake** clicáveis, separados por perfil:
- 1 Prefeito
- ~12 Secretários (espalhados pelas secretarias)
- Botão "Entrar como Cidadão" (vai direto pro chat)

Clicar no nome → entra no painel correspondente. Nada de senha.

## Log de auditoria

Toda ação relevante é registrada e visível na timeline da demanda:
- Demanda criada (com transcrição do chat)
- Classificação da IA (secretaria sugerida + confiança)
- Atribuição inicial
- Visualização pelo secretário
- Resposta enviada
- Encaminhamento (de quem, para quem, motivo)
- Mudança de status
- Tempo em posse de cada responsável (calculado entre eventos)

## Detalhes técnicos

- **Stack**: TanStack Start + Lovable Cloud (banco + auth básica para sessão demo).
- **IA**: Gemini via Lovable AI Gateway (modelo `google/gemini-3-flash-preview`) chamado de server function. A chave fornecida pelo usuário não será necessária — usamos o gateway nativo (mais seguro e sem expor chave no código). Posso confirmar isso ou usar a chave informada se preferir.
- **Triagem**: server function envia conversa + lista de secretarias para o Gemini com tool calling estruturado, recebe `{ resumo, categoria, secretaria_id, urgencia }`.
- **Banco** (tabelas principais):
  - `secretarias`, `usuarios` (com papel: prefeito/secretario/cidadao_demo), `usuarios_secretarias`
  - `demandas` (protocolo, cidadão, secretaria_atual, responsavel_atual, status, timestamps)
  - `mensagens_chat` (conversa cidadão↔IA)
  - `movimentacoes` (log/timeline: tipo, de_usuario, para_usuario, payload, criado_em)
  - `respostas` (mensagens do secretário ao cidadão)
- **Login demo**: ao clicar no usuário fake, cria sessão local (sem Supabase Auth real) — simples e suficiente para demonstração. Pode ser trocado por auth real depois.
- **Protocolo**: formato `OUV-AAAA-NNNNNN`, sequencial.

## Telas a construir

1. `/` — Home com 2 CTAs: "Abrir demanda" / "Consultar protocolo" + link discreto "Acesso interno".
2. `/chat` — Chat do cidadão com a IA.
3. `/protocolo/:codigo` — Consulta de protocolo (pede CPF).
4. `/login` — Lista de usuários demo agrupados por perfil.
5. `/secretario` — Painel do secretário (lista + detalhe).
6. `/prefeito` — Dashboard + lista global + detalhe com timeline.
7. Componente de **Timeline** reutilizável (usado em detalhe de demanda nos dois painéis).

## Fora do escopo do MVP
- Notificações por email/SMS ao cidadão.
- Upload de fotos/anexos no chat (pode ser adicionado depois).
- Auth real com senha/2FA.
- Relatórios exportáveis (PDF/Excel).
