import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Building2,
  MessageSquareText,
  Search,
  UserCircle2,
  Crown,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Copy,
  Play,
  Loader2,
} from "lucide-react";
import { criarDemanda, dashboardPrefeito, listarUsuarios } from "@/lib/ouvidoria.functions";
import { setSessionUserId } from "@/lib/auth-storage";

export const Route = createFileRoute("/demo")({
  component: DemoPage,
  head: () => ({
    meta: [
      { title: "Modo Apresentação — Ouvidoria Digital" },
      { name: "description", content: "Roteiro guiado para apresentar a Ouvidoria Digital ao vivo." },
      { property: "og:title", content: "Modo Apresentação — Ouvidoria Digital" },
      { property: "og:description", content: "Roteiro guiado para apresentar a Ouvidoria Digital ao vivo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

type Usuario = {
  id: string;
  nome: string;
  cargo: string;
  papel: "prefeito" | "secretario";
  secretarias: { nome: string } | null;
};

const CENARIOS = [
  {
    id: "infra",
    titulo: "Buraco grande na Av. Brasil",
    secretariaNome: "Secretaria de Infraestrutura",
    categoria: "Infraestrutura Urbana",
    urgencia: "alta" as const,
    cidadao: { nome: "Carlos Mendes", cpf: "123.456.789-00", contato: "(11) 98765-4321" },
    resumo: "Morador relata cratera na altura do nº 420 da Av. Brasil, causando risco a motoristas e ciclistas.",
    mensagens: [
      { role: "user" as const, content: "Tem um buraco enorme na Av. Brasil, perto do número 420. Quase causou um acidente hoje." },
      { role: "assistant" as const, content: "Entendi, Carlos. Registrei a localização e a urgência alta. Vou encaminhar imediatamente para a Secretaria de Infraestrutura." },
    ],
  },
  {
    id: "saude",
    titulo: "Falta de pediatra no Posto Central",
    secretariaNome: "Secretaria de Saúde",
    categoria: "Atendimento Médico",
    urgencia: "alta" as const,
    cidadao: { nome: "Mariana Silva", cpf: "234.567.890-11", contato: "(11) 97654-3210" },
    resumo: "Mãe informa ausência de pediatra há 3 dias na UBS Central, com crianças aguardando atendimento.",
    mensagens: [
      { role: "user" as const, content: "Estou no Posto Central e avisaram que não tem pediatra desde segunda-feira." },
      { role: "assistant" as const, content: "Obrigado pelo relato, Mariana. Classifiquei como urgência alta e direcionei para a Secretaria de Saúde." },
    ],
  },
  {
    id: "edu",
    titulo: "Quadra da Escola Municipal sem iluminação",
    secretariaNome: "Secretaria de Educação",
    categoria: "Manutenção Escolar",
    urgencia: "media" as const,
    cidadao: { nome: "Roberto Alves", cpf: "345.678.901-22", contato: "(11) 96543-2109" },
    resumo: "Refletores da quadra da Escola Municipal Parque das Flores estão queimados, impedindo atividades no fim da tarde.",
    mensagens: [
      { role: "user" as const, content: "Os refletores da quadra da Escola Parque das Flores queimaram e fica tudo escuro às 17h." },
      { role: "assistant" as const, content: "Certo, Roberto! Encaminhei sua solicitação para a Secretaria de Educação com prioridade média." },
    ],
  },
];

const PASSOS = [
  { num: 1, titulo: "1. Cidadão + IA", desc: "Crie uma demanda real em 1 clique ou abra o chat" },
  { num: 2, titulo: "2. Protocolo", desc: "Acompanhamento transparente pelo cidadão" },
  { num: 3, titulo: "3. Secretário", desc: "Resposta e encaminhamento entre pastas" },
  { num: 4, titulo: "4. Prefeito", desc: "Visão geral, prazos e histórico completo" },
];

function DemoPage() {
  const navigate = useNavigate();
  const criar = useServerFn(criarDemanda);
  const listar = useServerFn(listarUsuarios);
  const buscarDash = useServerFn(dashboardPrefeito);

  const [passo, setPasso] = useState(1);
  const [criandoId, setCriandoId] = useState<string | null>(null);
  const [demandaCriada, setDemandaCriada] = useState<{
    protocolo: string;
    cpf: string;
    titulo: string;
    secretaria: string;
  } | null>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [dash, setDash] = useState<{ total: number; porStatus: Record<string, number>; tempoMedioHoras: number | null } | null>(null);

  useEffect(() => {
    listar().then((r) => setUsuarios(r.usuarios as Usuario[])).catch(() => {});
    buscarDash().then((r) => setDash(r)).catch(() => {});
  }, [listar, buscarDash]);

  async function executarCenario(cenario: (typeof CENARIOS)[number]) {
    setCriandoId(cenario.id);
    try {
      const res = await criar({
        data: {
          cidadao: cenario.cidadao,
          titulo: cenario.titulo,
          resumo: cenario.resumo,
          categoria: cenario.categoria,
          urgencia: cenario.urgencia,
          secretariaNome: cenario.secretariaNome,
          mensagens: cenario.mensagens,
        },
      });
      setDemandaCriada({
        protocolo: res.protocolo,
        cpf: cenario.cidadao.cpf,
        titulo: cenario.titulo,
        secretaria: cenario.secretariaNome,
      });
      toast.success(`Demanda criada! Protocolo ${res.protocolo}`);
      buscarDash().then((r) => setDash(r)).catch(() => {});
      setPasso(2);
    } catch {
      toast.error("Não foi possível criar a demanda de teste agora.");
    } finally {
      setCriandoId(null);
    }
  }

  function entrarComo(u: Usuario) {
    setSessionUserId(u.id);
    navigate({ to: u.papel === "prefeito" ? "/prefeito" : "/secretario" });
  }

  const prefeito = usuarios.find((u) => u.papel === "prefeito");
  const secretarios = usuarios.filter((u) => u.papel === "secretario");
  const secDestaque = demandaCriada
    ? secretarios.find((s) => s.secretarias?.nome.toLowerCase() === demandaCriada.secretaria.toLowerCase())
    : secretarios[0];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">Ouvidoria Digital</p>
              <p className="text-xs text-muted-foreground">Modo Apresentação</p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            {dash && (
              <Badge variant="secondary" className="hidden sm:inline-flex">
                {dash.total} demandas registradas
              </Badge>
            )}
            <Button asChild variant="outline" size="sm">
              <Link to="/">Voltar à tela inicial</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge className="mb-2 gap-1">
              <Play className="h-3 w-3" /> Roteiro ao vivo
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Apresentação do Produto
            </h1>
            <p className="text-sm text-muted-foreground">
              Siga os 4 passos abaixo para mostrar o ciclo completo de uma demanda em tempo real.
            </p>
          </div>
        </div>

        {/* Navegação dos 4 passos */}
        <div className="grid gap-3 sm:grid-cols-4">
          {PASSOS.map((p) => (
            <button
              key={p.num}
              type="button"
              onClick={() => setPasso(p.num)}
              className={`rounded-lg border p-3 text-left transition ${
                passo === p.num
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "bg-card hover:border-primary/40"
              }`}
            >
              <p className="text-sm font-semibold">{p.titulo}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{p.desc}</p>
            </button>
          ))}
        </div>

        {/* Passo 1 */}
        {passo === 1 && (
          <Card className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  1. Atendimento ao Cidadão com IA
                </h2>
                <p className="text-sm text-muted-foreground">
                  Escolha um cenário pronto para gerar uma demanda real agora, ou abra o chat para digitar ao vivo.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link to="/chat">
                  <MessageSquareText className="mr-2 h-4 w-4" />
                  Abrir Chat ao Vivo
                </Link>
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {CENARIOS.map((c) => (
                <Card key={c.id} className="flex flex-col justify-between p-4 bg-muted/30">
                  <div className="space-y-2">
                    <Badge variant="outline">{c.secretariaNome}</Badge>
                    <h3 className="font-semibold text-sm">{c.titulo}</h3>
                    <p className="text-xs text-muted-foreground">{c.resumo}</p>
                  </div>
                  <Button
                    className="mt-4 w-full"
                    size="sm"
                    disabled={criandoId !== null}
                    onClick={() => executarCenario(c)}
                  >
                    {criandoId === c.id ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Criando...</>
                    ) : (
                      <>Simular esta demanda <ArrowRight className="ml-2 h-4 w-4" /></>
                    )}
                  </Button>
                </Card>
              ))}
            </div>
          </Card>
        )}

        {/* Passo 2 */}
        {passo === 2 && (
          <Card className="p-6 space-y-5">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              2. Protocolo e Consulta Pública
            </h2>
            {demandaCriada ? (
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-3">
                <div className="flex items-center gap-2 text-primary font-medium text-sm">
                  <CheckCircle2 className="h-4 w-4" />
                  Demanda registrada e triada automaticamente!
                </div>
                <div className="grid gap-3 sm:grid-cols-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Protocolo</p>
                    <p className="font-mono font-bold">{demandaCriada.protocolo}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">CPF do cidadão</p>
                    <p className="font-mono font-medium">{demandaCriada.cpf}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Secretaria destino</p>
                    <p className="font-medium">{demandaCriada.secretaria}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(demandaCriada.protocolo);
                      toast.success("Protocolo copiado!");
                    }}
                  >
                    <Copy className="mr-2 h-4 w-4" /> Copiar protocolo
                  </Button>
                  <Button asChild size="sm">
                    <Link to="/protocolo">Consultar no portal do cidadão</Link>
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setPasso(3)}>
                    Ir para visão do Secretário <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Volte ao Passo 1 para gerar um protocolo em 1 clique, ou abra a tela de consulta diretamente.
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setPasso(1)}>Voltar ao Passo 1</Button>
                  <Button asChild><Link to="/protocolo">Abrir Consulta de Protocolo</Link></Button>
                </div>
              </div>
            )}
          </Card>
        )}

        {/* Passo 3 */}
        {passo === 3 && (
          <Card className="p-6 space-y-5">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <UserCircle2 className="h-5 w-5 text-primary" />
                3. Painel do Secretário (Acesso em 1 clique)
              </h2>
              <p className="text-sm text-muted-foreground">
                Entre direto na conta de um secretário para mostrar a fila da pasta, responder ao cidadão ou encaminhar para outra secretaria.
              </p>
            </div>

            {secDestaque && (
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Badge className="mb-1">Recomendado para esta demonstração</Badge>
                  <p className="font-semibold">{secDestaque.nome}</p>
                  <p className="text-xs text-muted-foreground">{secDestaque.secretarias?.nome ?? secDestaque.cargo}</p>
                </div>
                <Button onClick={() => entrarComo(secDestaque)}>
                  Entrar como {secDestaque.nome.split(" ")[0]} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}

            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
              {secretarios.slice(0, 6).map((s) => (
                <Button
                  key={s.id}
                  variant="outline"
                  className="h-auto justify-start py-2.5 text-left"
                  onClick={() => entrarComo(s)}
                >
                  <div className="truncate">
                    <p className="text-xs font-semibold truncate">{s.nome}</p>
                    <p className="text-xs text-muted-foreground truncate">{s.secretarias?.nome}</p>
                  </div>
                </Button>
              ))}
            </div>
          </Card>
        )}

        {/* Passo 4 */}
        {passo === 4 && (
          <Card className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  4. Visão do Prefeito e Auditoria Completa
                </h2>
                <p className="text-sm text-muted-foreground">
                  Mostre o painel executivo com totais por secretaria e o tempo exato que cada demanda ficou com cada responsável.
                </p>
              </div>
              {prefeito && (
                <Button onClick={() => entrarComo(prefeito)}>
                  Entrar como Prefeito <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>

            {dash && (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border bg-muted/30 p-4">
                  <p className="text-xs text-muted-foreground">Total de demandas</p>
                  <p className="mt-1 text-2xl font-bold">{dash.total}</p>
                </div>
                <div className="rounded-lg border bg-muted/30 p-4">
                  <p className="text-xs text-muted-foreground">Em aberto</p>
                  <p className="mt-1 text-2xl font-bold">{dash.porStatus["aberta"] ?? 0}</p>
                </div>
                <div className="rounded-lg border bg-muted/30 p-4">
                  <p className="text-xs text-muted-foreground">Resolvidas</p>
                  <p className="mt-1 text-2xl font-bold">{dash.porStatus["resolvida"] ?? 0}</p>
                </div>
              </div>
            )}
          </Card>
        )}
      </main>
    </div>
  );
}