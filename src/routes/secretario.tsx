import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { z } from "zod";
import { useEffect, useState, useCallback } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { PainelHeader } from "@/components/PainelHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { StatusBadge, UrgenciaBadge } from "@/components/StatusBadge";
import { Timeline } from "@/components/Timeline";
import { formatDateTime, formatDuration } from "@/lib/format";
import {
  listarDemandas,
  detalheDemanda,
  responderDemanda,
  encaminharDemanda,
  assumirDemanda,
  listarUsuarios,
} from "@/server/ouvidoria.functions";
import { toast } from "sonner";
import { ArrowLeft, Send, UserCheck, Loader2 } from "lucide-react";

const searchSchema = z.object({ id: z.string().optional() });

export const Route = createFileRoute("/secretario")({
  component: SecretarioPage,
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Painel Secretário — Ouvidoria" }] }),
});

function SecretarioPage() {
  const { user, loading } = useCurrentUser("secretario");
  const search = useSearch({ from: "/secretario" });

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PainelHeader
        nome={user.nome}
        cargo={user.cargo}
        subtitulo={user.secretarias?.nome ?? "Painel do Secretário"}
      />
      <main className="mx-auto max-w-6xl px-4 py-6">
        {search.id ? (
          <DetalheDemanda
            demandaId={search.id}
            usuarioId={user.id}
            podeAgir
            isPrefeito={false}
          />
        ) : (
          <ListaDemandas papel="secretario" usuarioId={user.id} />
        )}
      </main>
    </div>
  );
}

// ============================================================
// Lista compartilhada (usada por secretário e prefeito)
// ============================================================
export function ListaDemandas({
  papel,
  usuarioId,
}: {
  papel: "secretario" | "prefeito";
  usuarioId: string;
}) {
  const navigate = useNavigate();
  const listar = useServerFn(listarDemandas);
  type Item = {
    id: string;
    protocolo: string;
    titulo: string;
    status: string;
    urgencia: string;
    categoria: string | null;
    created_at: string;
    responsavel_desde: string | null;
    secretarias: { nome: string } | null;
    responsavel: { nome: string } | null;
  };
  const [demandas, setDemandas] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState<string>("todas");

  useEffect(() => {
    listar({ data: { papel, usuarioId } })
      .then((r) => setDemandas(r.demandas as unknown as Item[]))
      .finally(() => setLoading(false));
  }, [listar, papel, usuarioId]);

  const filtradas =
    filtro === "todas" ? demandas : demandas.filter((d) => d.status === filtro);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Demandas</h1>
        <Tabs value={filtro} onValueChange={setFiltro}>
          <TabsList>
            <TabsTrigger value="todas">Todas</TabsTrigger>
            <TabsTrigger value="aberta">Abertas</TabsTrigger>
            <TabsTrigger value="em_andamento">Em andamento</TabsTrigger>
            <TabsTrigger value="encaminhada">Encaminhadas</TabsTrigger>
            <TabsTrigger value="respondida">Respondidas</TabsTrigger>
            <TabsTrigger value="resolvida">Resolvidas</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Carregando...</p>
      ) : filtradas.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          Nenhuma demanda neste filtro.
        </Card>
      ) : (
        <div className="space-y-3">
          {filtradas.map((d) => (
            <Card
              key={d.id}
              onClick={() =>
                navigate({
                  to: papel === "prefeito" ? "/prefeito" : "/secretario",
                  search: { id: d.id },
                })
              }
              className="cursor-pointer p-4 transition hover:border-primary"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">{d.protocolo}</span>
                <StatusBadge status={d.status} />
                <UrgenciaBadge urgencia={d.urgencia} />
                {d.categoria && (
                  <span className="text-xs text-muted-foreground">· {d.categoria}</span>
                )}
              </div>
              <h3 className="mt-1 font-semibold">{d.titulo}</h3>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span>Aberta em {formatDateTime(d.created_at)}</span>
                {d.secretarias?.nome && <span>· {d.secretarias.nome}</span>}
                {d.responsavel?.nome && <span>· Resp.: {d.responsavel.nome}</span>}
                {d.responsavel_desde && (
                  <span>· há {formatDuration(d.responsavel_desde)} com responsável</span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// Detalhe
// ============================================================
type Detalhe = Awaited<ReturnType<typeof detalheDemanda>>;

export function DetalheDemanda({
  demandaId,
  usuarioId,
  podeAgir,
  isPrefeito,
}: {
  demandaId: string;
  usuarioId: string;
  podeAgir: boolean;
  isPrefeito: boolean;
}) {
  const navigate = useNavigate();
  const detalhe = useServerFn(detalheDemanda);
  const responder = useServerFn(responderDemanda);
  const encaminhar = useServerFn(encaminharDemanda);
  const assumir = useServerFn(assumirDemanda);
  const listarU = useServerFn(listarUsuarios);

  const [data, setData] = useState<Detalhe | null>(null);
  const [loading, setLoading] = useState(true);
  const [resposta, setResposta] = useState("");
  const [marcarResolvida, setMarcarResolvida] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [encDialog, setEncDialog] = useState(false);
  const [destinoId, setDestinoId] = useState("");
  const [motivo, setMotivo] = useState("");
  const [usuariosLista, setUsuariosLista] = useState<
    { id: string; nome: string; cargo: string; secretarias: { nome: string } | null }[]
  >([]);

  const recarregar = useCallback(() => {
    setLoading(true);
    detalhe({ data: { demandaId, usuarioId } })
      .then((r) => setData(r))
      .finally(() => setLoading(false));
  }, [detalhe, demandaId, usuarioId]);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  useEffect(() => {
    listarU().then((r) =>
      setUsuariosLista(
        r.usuarios.filter((u) => u.papel === "secretario" && u.id !== usuarioId) as typeof usuariosLista
      )
    );
  }, [listarU, usuarioId]);

  if (loading || !data) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const d = data.demanda;
  const ehResponsavel = d.responsavel_atual_id === usuarioId;

  async function enviarResposta() {
    if (!resposta.trim()) return;
    setEnviando(true);
    try {
      await responder({
        data: { demandaId, autorId: usuarioId, conteudo: resposta, marcarResolvida },
      });
      toast.success("Resposta enviada.");
      setResposta("");
      setMarcarResolvida(false);
      recarregar();
    } catch {
      toast.error("Erro ao enviar resposta.");
    } finally {
      setEnviando(false);
    }
  }

  async function encaminharAgora() {
    if (!destinoId || !motivo.trim()) {
      toast.error("Selecione o destinatário e informe o motivo.");
      return;
    }
    setEnviando(true);
    try {
      await encaminhar({
        data: { demandaId, deUsuarioId: usuarioId, paraUsuarioId: destinoId, motivo },
      });
      toast.success("Demanda encaminhada.");
      setEncDialog(false);
      setMotivo("");
      setDestinoId("");
      recarregar();
    } catch {
      toast.error("Erro ao encaminhar.");
    } finally {
      setEnviando(false);
    }
  }

  async function assumirAgora() {
    setEnviando(true);
    try {
      await assumir({ data: { demandaId, usuarioId } });
      toast.success("Demanda assumida.");
      recarregar();
    } catch {
      toast.error("Erro ao assumir.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          navigate({ to: isPrefeito ? "/prefeito" : "/secretario", search: { id: undefined } })
        }
        className="mb-4"
      >
        <ArrowLeft className="mr-1 h-4 w-4" /> Voltar
      </Button>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Coluna principal */}
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">{d.protocolo}</span>
              <StatusBadge status={d.status} />
              <UrgenciaBadge urgencia={d.urgencia} />
              {d.categoria && <span className="text-xs text-muted-foreground">· {d.categoria}</span>}
            </div>
            <h1 className="mt-2 text-xl font-bold">{d.titulo}</h1>
            <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{d.resumo}</p>

            <div className="mt-4 grid gap-2 border-t pt-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Cidadão</p>
                <p>{d.cidadao_nome}</p>
                <p className="text-xs text-muted-foreground">CPF {d.cidadao_cpf}</p>
                <p className="text-xs text-muted-foreground">{d.cidadao_contato}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Secretaria atual
                </p>
                <p>
                  {(d.secretarias as { nome?: string } | null)?.nome ?? "—"}
                </p>
                <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">
                  Responsável atual
                </p>
                <p>
                  {(d.responsavel as { nome?: string; cargo?: string } | null)?.nome ?? "Sem responsável"}
                </p>
                {d.responsavel_desde && (
                  <p className="text-xs text-muted-foreground">
                    há {formatDuration(d.responsavel_desde)}
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Tabs defaultValue="timeline">
            <TabsList>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="chat">Chat com IA</TabsTrigger>
              <TabsTrigger value="respostas">Respostas ({data.respostas.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="timeline" className="mt-4">
              <Timeline items={data.movimentacoes as never[]} />
            </TabsContent>

            <TabsContent value="chat" className="mt-4 space-y-2">
              {data.mensagens.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sem transcrição.</p>
              ) : (
                data.mensagens.map((m, i) => (
                  <div
                    key={i}
                    className={`rounded-md border p-3 ${
                      m.papel === "user" ? "bg-muted/50" : "bg-card"
                    }`}
                  >
                    <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">
                      {m.papel === "user" ? "Cidadão" : "Ouvidor IA"}
                    </p>
                    <p className="text-sm whitespace-pre-wrap">{m.conteudo}</p>
                  </div>
                ))
              )}
            </TabsContent>

            <TabsContent value="respostas" className="mt-4 space-y-3">
              {data.respostas.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhuma resposta enviada ainda.</p>
              ) : (
                data.respostas.map((r, i) => (
                  <Card key={i} className="p-3">
                    <p className="text-sm whitespace-pre-wrap">{r.conteudo}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {(r.usuarios as { nome?: string } | null)?.nome} ·{" "}
                      {formatDateTime(r.created_at)}
                    </p>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Coluna lateral - ações */}
        <div className="space-y-4">
          {podeAgir && (
            <Card className="p-5">
              <h3 className="font-semibold">Ações</h3>

              {!ehResponsavel && d.status !== "resolvida" && (
                <Button
                  onClick={assumirAgora}
                  disabled={enviando}
                  variant="outline"
                  className="mt-3 w-full"
                >
                  <UserCheck className="mr-2 h-4 w-4" /> Assumir demanda
                </Button>
              )}

              <div className="mt-3 space-y-2">
                <p className="text-sm font-medium">Responder ao cidadão</p>
                <Textarea
                  value={resposta}
                  onChange={(e) => setResposta(e.target.value)}
                  rows={5}
                  placeholder="Escreva a resposta..."
                  maxLength={4000}
                />
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={marcarResolvida}
                    onChange={(e) => setMarcarResolvida(e.target.checked)}
                  />
                  Marcar como resolvida
                </label>
                <Button
                  onClick={enviarResposta}
                  disabled={enviando || !resposta.trim()}
                  className="w-full"
                >
                  {enviando ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  Enviar resposta
                </Button>
              </div>

              <Button
                variant="outline"
                className="mt-3 w-full"
                onClick={() => setEncDialog(true)}
                disabled={enviando}
              >
                Encaminhar para outro usuário
              </Button>
            </Card>
          )}

          {!podeAgir && (
            <Card className="p-5 text-sm text-muted-foreground">
              Você está visualizando esta demanda no modo somente leitura.
            </Card>
          )}
        </div>
      </div>

      <Dialog open={encDialog} onOpenChange={setEncDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Encaminhar demanda</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Para quem?</label>
              <Select value={destinoId} onValueChange={setDestinoId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o destinatário..." />
                </SelectTrigger>
                <SelectContent>
                  {usuariosLista.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.nome} — {u.secretarias?.nome ?? u.cargo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Motivo</label>
              <Textarea
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Explique brevemente por que está encaminhando."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEncDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={encaminharAgora} disabled={enviando}>
              {enviando && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Encaminhar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
