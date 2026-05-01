import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

// ============================================================
// Tipos compartilhados
// ============================================================
export type ChatMessage = { role: "user" | "assistant"; content: string };
export type TriagemResult = {
  precisaMaisInfo: boolean;
  proximaPergunta?: string;
  pronto: boolean;
  titulo?: string;
  resumo?: string;
  categoria?: string;
  urgencia?: "baixa" | "media" | "alta";
  secretariaNome?: string;
};

// ============================================================
// CHAT COM GEMINI (triagem)
// ============================================================
const chatSchema = z.object({
  cidadao: z.object({
    nome: z.string().min(1).max(120),
    cpf: z.string().min(11).max(20),
    contato: z.string().min(3).max(120),
  }),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(40),
});

export const chatTriagem = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => chatSchema.parse(input))
  .handler(async ({ data }) => {
    const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
    if (!LOVABLE_API_KEY) {
      return {
        error: "LOVABLE_API_KEY não configurada.",
        result: null as TriagemResult | null,
      };
    }

    // Lista secretarias para o modelo escolher
    const { data: secretarias, error: secErr } = await supabaseAdmin
      .from("secretarias")
      .select("nome, descricao");
    if (secErr) return { error: secErr.message, result: null };

    const listaSecretarias = (secretarias ?? [])
      .map((s) => `- ${s.nome}: ${s.descricao ?? ""}`)
      .join("\n");

    const systemPrompt = `Você é o "Ouvidor Digital" da Prefeitura. Sua missão é acolher o cidadão, entender sua demanda com empatia e clareza, fazendo perguntas curtas para coletar:
- Descrição clara do problema
- Localização (bairro, rua, ponto de referência)
- Há quanto tempo o problema ocorre
- Urgência percebida

Cidadão: ${data.cidadao.nome} (CPF ${data.cidadao.cpf}, contato ${data.cidadao.contato}).

Secretarias disponíveis:
${listaSecretarias}

Quando você tiver informações suficientes para protocolar a demanda, chame a função "finalizar_demanda" com o resumo, categoria, urgência e a Secretaria mais adequada (use exatamente o nome da lista). Caso contrário, chame "perguntar" com a próxima pergunta natural ao cidadão. Sempre responda em português do Brasil, tom respeitoso e direto.`;

    const tools = [
      {
        type: "function",
        function: {
          name: "perguntar",
          description: "Faz a próxima pergunta ao cidadão para esclarecer a demanda.",
          parameters: {
            type: "object",
            properties: {
              pergunta: { type: "string", description: "Pergunta curta e clara." },
            },
            required: ["pergunta"],
            additionalProperties: false,
          },
        },
      },
      {
        type: "function",
        function: {
          name: "finalizar_demanda",
          description: "Finaliza a triagem e prepara a demanda para protocolação.",
          parameters: {
            type: "object",
            properties: {
              titulo: { type: "string", description: "Título curto (máx 80 caracteres)." },
              resumo: { type: "string", description: "Resumo objetivo da demanda." },
              categoria: { type: "string", description: "Categoria curta (ex: Buraco na via)." },
              urgencia: { type: "string", enum: ["baixa", "media", "alta"] },
              secretaria: {
                type: "string",
                description: "Nome EXATO da secretaria responsável (da lista fornecida).",
              },
              mensagem_confirmacao: {
                type: "string",
                description:
                  "Mensagem amigável ao cidadão confirmando que a demanda será protocolada.",
              },
            },
            required: [
              "titulo",
              "resumo",
              "categoria",
              "urgencia",
              "secretaria",
              "mensagem_confirmacao",
            ],
            additionalProperties: false,
          },
        },
      },
    ];

    const body = {
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: systemPrompt },
        ...data.messages,
      ],
      tools,
      tool_choice: "auto",
    };

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!resp.ok) {
      const txt = await resp.text();
      console.error("AI gateway error", resp.status, txt);
      if (resp.status === 429)
        return { error: "Muitas requisições. Tente novamente em instantes.", result: null };
      if (resp.status === 402)
        return { error: "Créditos de IA esgotados. Adicione créditos no workspace.", result: null };
      return { error: "Erro no serviço de IA.", result: null };
    }

    const json = await resp.json();
    const choice = json.choices?.[0]?.message;
    const toolCall = choice?.tool_calls?.[0];

    if (toolCall?.function?.name === "finalizar_demanda") {
      const args = JSON.parse(toolCall.function.arguments || "{}");
      return {
        error: null,
        result: {
          precisaMaisInfo: false,
          pronto: true,
          titulo: String(args.titulo ?? "").slice(0, 200),
          resumo: String(args.resumo ?? ""),
          categoria: String(args.categoria ?? ""),
          urgencia: (["baixa", "media", "alta"].includes(args.urgencia)
            ? args.urgencia
            : "media") as "baixa" | "media" | "alta",
          secretariaNome: String(args.secretaria ?? ""),
          proximaPergunta: String(args.mensagem_confirmacao ?? ""),
        } satisfies TriagemResult,
      };
    }

    if (toolCall?.function?.name === "perguntar") {
      const args = JSON.parse(toolCall.function.arguments || "{}");
      return {
        error: null,
        result: {
          precisaMaisInfo: true,
          pronto: false,
          proximaPergunta: String(args.pergunta ?? "Pode me contar mais?"),
        } satisfies TriagemResult,
      };
    }

    // Fallback: texto livre
    return {
      error: null,
      result: {
        precisaMaisInfo: true,
        pronto: false,
        proximaPergunta:
          choice?.content ??
          "Pode me dar mais detalhes sobre a sua demanda (local, há quanto tempo)?",
      } satisfies TriagemResult,
    };
  });

// ============================================================
// CRIAR DEMANDA
// ============================================================
const criarDemandaSchema = z.object({
  cidadao: z.object({
    nome: z.string().min(1).max(120),
    cpf: z.string().min(11).max(20),
    contato: z.string().min(3).max(120),
  }),
  titulo: z.string().min(1).max(200),
  resumo: z.string().min(1).max(4000),
  categoria: z.string().min(1).max(100),
  urgencia: z.enum(["baixa", "media", "alta"]),
  secretariaNome: z.string().min(1).max(200),
  mensagens: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().min(1).max(4000),
    })
  ),
});

export const criarDemanda = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => criarDemandaSchema.parse(input))
  .handler(async ({ data }) => {
    // Achar secretaria
    const { data: sec, error: secErr } = await supabaseAdmin
      .from("secretarias")
      .select("id, nome")
      .ilike("nome", data.secretariaNome)
      .maybeSingle();
    if (secErr) throw new Error(secErr.message);

    const secretariaId = sec?.id ?? null;

    // Gerar protocolo
    const { data: protoData, error: protoErr } = await supabaseAdmin.rpc("gerar_protocolo");
    if (protoErr) throw new Error(protoErr.message);
    const protocolo = protoData as unknown as string;

    // Criar demanda
    const { data: demanda, error: dErr } = await supabaseAdmin
      .from("demandas")
      .insert({
        protocolo,
        cidadao_nome: data.cidadao.nome,
        cidadao_cpf: data.cidadao.cpf,
        cidadao_contato: data.cidadao.contato,
        titulo: data.titulo,
        resumo: data.resumo,
        categoria: data.categoria,
        urgencia: data.urgencia,
        status: "aberta",
        secretaria_atual_id: secretariaId,
        responsavel_desde: new Date().toISOString(),
      })
      .select("id, protocolo")
      .single();
    if (dErr) throw new Error(dErr.message);

    // Salvar transcrição do chat
    if (data.mensagens.length > 0) {
      const rows = data.mensagens.map((m) => ({
        demanda_id: demanda.id,
        papel: m.role,
        conteudo: m.content,
      }));
      await supabaseAdmin.from("mensagens_chat").insert(rows);
    }

    // Movimentações
    await supabaseAdmin.from("movimentacoes").insert([
      {
        demanda_id: demanda.id,
        tipo: "criada",
        observacao: `Demanda aberta pelo cidadão via Ouvidor Digital.`,
      },
      {
        demanda_id: demanda.id,
        tipo: "classificada_ia",
        para_secretaria_id: secretariaId,
        observacao: `Triagem da IA: categoria "${data.categoria}", urgência ${data.urgencia}.`,
        metadata: { categoria: data.categoria, urgencia: data.urgencia },
      },
    ]);

    return { protocolo: demanda.protocolo, id: demanda.id };
  });

// ============================================================
// CONSULTA DE PROTOCOLO (cidadão)
// ============================================================
const consultaSchema = z.object({
  protocolo: z.string().min(3).max(50),
  cpf: z.string().min(11).max(20),
});

export const consultarProtocolo = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => consultaSchema.parse(input))
  .handler(async ({ data }) => {
    const { data: dem, error } = await supabaseAdmin
      .from("demandas")
      .select(
        "id, protocolo, titulo, resumo, status, urgencia, categoria, created_at, updated_at, cidadao_nome, cidadao_cpf, secretarias:secretaria_atual_id(nome)"
      )
      .eq("protocolo", data.protocolo.trim().toUpperCase())
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!dem) return { demanda: null, respostas: [] };

    if (dem.cidadao_cpf.replace(/\D/g, "") !== data.cpf.replace(/\D/g, "")) {
      return { demanda: null, respostas: [] };
    }

    const { data: respostas } = await supabaseAdmin
      .from("respostas")
      .select("conteudo, created_at, usuarios:autor_id(nome, cargo)")
      .eq("demanda_id", dem.id)
      .order("created_at", { ascending: true });

    return { demanda: dem, respostas: respostas ?? [] };
  });

// ============================================================
// LISTAGEM (secretário / prefeito)
// ============================================================
const listSchema = z.object({
  papel: z.enum(["prefeito", "secretario"]),
  usuarioId: z.string().uuid(),
});

export const listarDemandas = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => listSchema.parse(input))
  .handler(async ({ data }) => {
    let query = supabaseAdmin
      .from("demandas")
      .select(
        "id, protocolo, titulo, status, urgencia, categoria, created_at, updated_at, responsavel_desde, secretarias:secretaria_atual_id(nome), responsavel:responsavel_atual_id(nome)"
      )
      .order("created_at", { ascending: false });

    if (data.papel === "secretario") {
      const { data: u, error } = await supabaseAdmin
        .from("usuarios")
        .select("secretaria_id")
        .eq("id", data.usuarioId)
        .single();
      if (error) throw new Error(error.message);
      if (!u.secretaria_id) return { demandas: [] };
      query = query.eq("secretaria_atual_id", u.secretaria_id);
    }

    const { data: demandas, error } = await query;
    if (error) throw new Error(error.message);
    return { demandas: demandas ?? [] };
  });

// ============================================================
// DETALHE DA DEMANDA
// ============================================================
const detalheSchema = z.object({ demandaId: z.string().uuid(), usuarioId: z.string().uuid() });

export const detalheDemanda = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => detalheSchema.parse(input))
  .handler(async ({ data }) => {
    const { data: demanda, error } = await supabaseAdmin
      .from("demandas")
      .select(
        "*, secretarias:secretaria_atual_id(id, nome), responsavel:responsavel_atual_id(id, nome, cargo)"
      )
      .eq("id", data.demandaId)
      .single();
    if (error) throw new Error(error.message);

    const { data: mensagens } = await supabaseAdmin
      .from("mensagens_chat")
      .select("papel, conteudo, created_at")
      .eq("demanda_id", data.demandaId)
      .order("created_at", { ascending: true });

    const { data: respostas } = await supabaseAdmin
      .from("respostas")
      .select("conteudo, created_at, usuarios:autor_id(nome, cargo)")
      .eq("demanda_id", data.demandaId)
      .order("created_at", { ascending: true });

    const { data: movimentacoes } = await supabaseAdmin
      .from("movimentacoes")
      .select(
        "tipo, observacao, metadata, created_at, de_usuario:de_usuario_id(nome), para_usuario:para_usuario_id(nome), de_secretaria:de_secretaria_id(nome), para_secretaria:para_secretaria_id(nome)"
      )
      .eq("demanda_id", data.demandaId)
      .order("created_at", { ascending: true });

    // Registrar visualização (se for secretário e ainda não houver visualização recente desse usuário)
    await supabaseAdmin.from("movimentacoes").insert({
      demanda_id: data.demandaId,
      tipo: "visualizada",
      de_usuario_id: data.usuarioId,
      observacao: "Demanda visualizada.",
    });

    return {
      demanda,
      mensagens: mensagens ?? [],
      respostas: respostas ?? [],
      movimentacoes: movimentacoes ?? [],
    };
  });

// ============================================================
// RESPONDER AO CIDADÃO
// ============================================================
const responderSchema = z.object({
  demandaId: z.string().uuid(),
  autorId: z.string().uuid(),
  conteudo: z.string().min(1).max(4000),
  marcarResolvida: z.boolean().optional(),
});

export const responderDemanda = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => responderSchema.parse(input))
  .handler(async ({ data }) => {
    const { error: rErr } = await supabaseAdmin.from("respostas").insert({
      demanda_id: data.demandaId,
      autor_id: data.autorId,
      conteudo: data.conteudo,
    });
    if (rErr) throw new Error(rErr.message);

    const novoStatus = data.marcarResolvida ? "resolvida" : "respondida";
    await supabaseAdmin
      .from("demandas")
      .update({ status: novoStatus })
      .eq("id", data.demandaId);

    await supabaseAdmin.from("movimentacoes").insert({
      demanda_id: data.demandaId,
      tipo: data.marcarResolvida ? "resolvida" : "respondida",
      de_usuario_id: data.autorId,
      observacao: data.marcarResolvida
        ? "Demanda respondida e marcada como resolvida."
        : "Resposta enviada ao cidadão.",
    });

    return { ok: true };
  });

// ============================================================
// ENCAMINHAR
// ============================================================
const encaminharSchema = z.object({
  demandaId: z.string().uuid(),
  deUsuarioId: z.string().uuid(),
  paraUsuarioId: z.string().uuid(),
  motivo: z.string().min(1).max(500),
});

export const encaminharDemanda = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => encaminharSchema.parse(input))
  .handler(async ({ data }) => {
    // Buscar destinatário
    const { data: dest, error: dErr } = await supabaseAdmin
      .from("usuarios")
      .select("id, nome, secretaria_id")
      .eq("id", data.paraUsuarioId)
      .single();
    if (dErr) throw new Error(dErr.message);

    const { data: demAtual } = await supabaseAdmin
      .from("demandas")
      .select("secretaria_atual_id, responsavel_atual_id")
      .eq("id", data.demandaId)
      .single();

    await supabaseAdmin
      .from("demandas")
      .update({
        secretaria_atual_id: dest.secretaria_id,
        responsavel_atual_id: dest.id,
        responsavel_desde: new Date().toISOString(),
        status: "encaminhada",
      })
      .eq("id", data.demandaId);

    await supabaseAdmin.from("movimentacoes").insert({
      demanda_id: data.demandaId,
      tipo: "encaminhada",
      de_usuario_id: data.deUsuarioId,
      para_usuario_id: dest.id,
      de_secretaria_id: demAtual?.secretaria_atual_id ?? null,
      para_secretaria_id: dest.secretaria_id,
      observacao: data.motivo,
    });

    return { ok: true };
  });

// ============================================================
// ASSUMIR DEMANDA (secretário pega para si)
// ============================================================
const assumirSchema = z.object({
  demandaId: z.string().uuid(),
  usuarioId: z.string().uuid(),
});

export const assumirDemanda = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => assumirSchema.parse(input))
  .handler(async ({ data }) => {
    await supabaseAdmin
      .from("demandas")
      .update({
        responsavel_atual_id: data.usuarioId,
        responsavel_desde: new Date().toISOString(),
        status: "em_andamento",
      })
      .eq("id", data.demandaId);

    await supabaseAdmin.from("movimentacoes").insert({
      demanda_id: data.demandaId,
      tipo: "atribuida",
      para_usuario_id: data.usuarioId,
      observacao: "Secretário assumiu a demanda.",
    });

    return { ok: true };
  });

// ============================================================
// LISTAGENS PARA UI
// ============================================================
export const listarUsuarios = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabaseAdmin
    .from("usuarios")
    .select("id, nome, cargo, papel, email, secretarias:secretaria_id(nome)")
    .order("papel")
    .order("nome");
  if (error) throw new Error(error.message);
  return { usuarios: data ?? [] };
});

const usuarioPorIdSchema = z.object({ id: z.string().uuid() });
export const obterUsuario = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => usuarioPorIdSchema.parse(i))
  .handler(async ({ data }) => {
    const { data: u, error } = await supabaseAdmin
      .from("usuarios")
      .select("id, nome, cargo, papel, email, secretaria_id, secretarias:secretaria_id(nome)")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return { usuario: u };
  });

// ============================================================
// DASHBOARD PREFEITO
// ============================================================
export const dashboardPrefeito = createServerFn({ method: "GET" }).handler(async () => {
  const { data: demandas } = await supabaseAdmin
    .from("demandas")
    .select("status, secretarias:secretaria_atual_id(nome), created_at, updated_at");

  const total = demandas?.length ?? 0;
  const porStatus: Record<string, number> = {};
  const porSecretaria: Record<string, number> = {};
  let somaTempoMs = 0;
  let countResolvidas = 0;

  for (const d of demandas ?? []) {
    porStatus[d.status] = (porStatus[d.status] ?? 0) + 1;
    const secNome = (d.secretarias as { nome?: string } | null)?.nome ?? "Sem secretaria";
    porSecretaria[secNome] = (porSecretaria[secNome] ?? 0) + 1;
    if (d.status === "resolvida") {
      somaTempoMs += new Date(d.updated_at).getTime() - new Date(d.created_at).getTime();
      countResolvidas++;
    }
  }

  const tempoMedioHoras =
    countResolvidas > 0 ? Math.round(somaTempoMs / countResolvidas / 3600000) : null;

  return { total, porStatus, porSecretaria, tempoMedioHoras };
});
