import { createFileRoute, Link, useNavigate, type ErrorComponentProps } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Building2, Send, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { chatTriagem, criarDemanda, type ChatMessage } from "@/lib/ouvidoria.functions";

function ChatErrorBoundary({ error, reset }: ErrorComponentProps) {
  const errorMessage = error instanceof Error ? error.message : "";
  return (
    <div className="mx-auto max-w-2xl p-8">
      <Card className="p-6 text-center">
        <h1 className="text-xl font-bold">Tivemos um problema ao processar seu atendimento</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {errorMessage.slice(0, 200) || "Erro inesperado. Tente novamente."}
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Button onClick={reset}>Tentar novamente</Button>
          <Button variant="outline" asChild>
            <Link to="/">Voltar ao início</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}

export const Route = createFileRoute("/chat")({
  component: ChatPage,
  errorComponent: ChatErrorBoundary,
  head: () => ({ meta: [{ title: "Abrir demanda — Ouvidoria Digital" }] }),
});

type Step = "identificacao" | "conversando" | "confirmando" | "criada";

function ChatPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("identificacao");
  const [cidadao, setCidadao] = useState({ nome: "", cpf: "", contato: "" });
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [triagem, setTriagem] = useState<{
    titulo: string;
    resumo: string;
    categoria: string;
    urgencia: "baixa" | "media" | "alta";
    secretariaNome: string;
  } | null>(null);
  const [protocoloFinal, setProtocoloFinal] = useState<string | null>(null);
  const [erroForm, setErroForm] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  function formatarCpf(v: string) {
    const d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  }

  const chatFn = useServerFn(chatTriagem);
  const criarFn = useServerFn(criarDemanda);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function iniciarConversa(e: React.FormEvent) {
    e.preventDefault();
    try {
      console.log("[chat] iniciarConversa", { cidadao });
      const nomeOk = cidadao.nome.trim().length >= 2;
      const cpfOk = cidadao.cpf.trim().length >= 3;
      const contatoOk = cidadao.contato.trim().length >= 3;
      if (!nomeOk || !cpfOk || !contatoOk) {
        const msg = "Preencha nome, CPF e contato (telefone ou e-mail) para continuar.";
        setErroForm(msg);
        toast.error(msg);
        return;
      }
      setErroForm(null);
      const primeiroNome = (cidadao.nome.trim().split(" ")[0] ?? "amigo(a)") || "amigo(a)";
      const initial: ChatMessage = {
        role: "assistant",
        content: `Olá, ${primeiroNome}! Sou o Ouvidor Digital da Prefeitura. Conte-me o que está acontecendo: qual é o problema, onde aconteceu e há quanto tempo?`,
      };
      setMessages([initial]);
      setStep("conversando");
    } catch (err) {
      console.error("[chat] iniciarConversa erro", err);
      setErroForm("Não foi possível iniciar o atendimento. Tente novamente.");
      toast.error("Não foi possível iniciar o atendimento.");
    }
  }

  async function enviar() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const novaLista: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(novaLista);
    setLoading(true);

    try {
      const resp = await chatFn({ data: { cidadao, messages: novaLista } });
      if (resp.error || !resp.result) {
        toast.error(resp.error ?? "Erro ao consultar IA.");
        return;
      }

      if (resp.result.pronto) {
        setTriagem({
          titulo: resp.result.titulo!,
          resumo: resp.result.resumo!,
          categoria: resp.result.categoria!,
          urgencia: resp.result.urgencia!,
          secretariaNome: resp.result.secretariaNome!,
        });
        setMessages([
          ...novaLista,
          {
            role: "assistant",
            content:
              resp.result.proximaPergunta ??
              "Tenho informações suficientes para protocolar sua demanda. Pode confirmar abaixo?",
          },
        ]);
        setStep("confirmando");
      } else {
        setMessages([
          ...novaLista,
          { role: "assistant", content: resp.result.proximaPergunta ?? "Pode me dar mais detalhes?" },
        ]);
      }
    } catch (e) {
      console.error(e);
      toast.error("Falha de comunicação. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  async function protocolar() {
    if (!triagem) return;
    setLoading(true);
    try {
      const resp = await criarFn({
        data: {
          cidadao,
          ...triagem,
          mensagens: messages,
        },
      });
      setProtocoloFinal(resp.protocolo);
      setStep("criada");
    } catch (e) {
      console.error(e);
      toast.error("Erro ao criar protocolo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold">Ouvidoria Digital</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {step === "identificacao" && (
          <Card className="p-6">
            <h1 className="text-xl font-bold">Antes de começarmos</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Precisamos dos seus dados básicos para registrar a demanda. Eles não serão divulgados.
            </p>
            <form onSubmit={iniciarConversa} noValidate className="mt-5 space-y-4">
              <div>
                <Label htmlFor="nome">Nome completo</Label>
                <Input
                  id="nome"
                  value={cidadao.nome}
                  onChange={(e) => setCidadao({ ...cidadao, nome: e.target.value })}
                  maxLength={120}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="cpf">CPF</Label>
                  <Input
                    id="cpf"
                    value={cidadao.cpf}
                    onChange={(e) => setCidadao({ ...cidadao, cpf: formatarCpf(e.target.value) })}
                    placeholder="000.000.000-00"
                    inputMode="numeric"
                    maxLength={14}
                  />
                </div>
                <div>
                  <Label htmlFor="contato">Telefone ou e-mail</Label>
                  <Input
                    id="contato"
                    value={cidadao.contato}
                    onChange={(e) => setCidadao({ ...cidadao, contato: e.target.value })}
                    maxLength={120}
                  />
                </div>
              </div>
              {erroForm && (
                <p className="text-sm text-destructive" role="alert">
                  {erroForm}
                </p>
              )}
              <Button type="submit" className="w-full">
                Começar atendimento
              </Button>
              <p className="text-xs text-muted-foreground">
                Modo demonstração: pode usar dados fictícios.
              </p>
            </form>
          </Card>
        )}

        {(step === "conversando" || step === "confirmando") && (
          <div className="space-y-4">
            <Card className="flex h-[60vh] flex-col">
              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${
                        m.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="rounded-lg bg-muted px-3 py-2 text-sm">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}
              </div>
              {step === "conversando" && (
                <div className="border-t p-3">
                  <div className="flex gap-2">
                    <Textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          enviar();
                        }
                      }}
                      placeholder="Digite sua mensagem..."
                      rows={2}
                      maxLength={2000}
                      disabled={loading}
                    />
                    <Button onClick={enviar} disabled={loading || !input.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </Card>

            {step === "confirmando" && triagem && (
              <Card className="p-5">
                <h2 className="font-semibold">Resumo da sua demanda</h2>
                <div className="mt-3 space-y-2 text-sm">
                  <p>
                    <span className="text-muted-foreground">Título: </span>
                    <strong>{triagem.titulo}</strong>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Resumo: </span>
                    {triagem.resumo}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Badge variant="secondary">{triagem.categoria}</Badge>
                    <Badge variant="outline">Urgência: {triagem.urgencia}</Badge>
                    <Badge>{triagem.secretariaNome}</Badge>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button onClick={protocolar} disabled={loading} className="flex-1">
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Confirmar e protocolar
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setTriagem(null);
                      setStep("conversando");
                    }}
                    disabled={loading}
                  >
                    Continuar conversando
                  </Button>
                </div>
              </Card>
            )}
          </div>
        )}

        {step === "criada" && protocoloFinal && (
          <Card className="p-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
            <h1 className="mt-4 text-2xl font-bold">Demanda protocolada!</h1>
            <p className="mt-2 text-sm text-muted-foreground">Guarde seu número de protocolo:</p>
            <p className="mt-3 rounded-md bg-muted px-4 py-3 font-mono text-2xl font-bold">
              {protocoloFinal}
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Você pode acompanhar o andamento usando este protocolo + seu CPF.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button onClick={() => navigate({ to: "/protocolo" })}>Consultar protocolo</Button>
              <Button variant="outline" onClick={() => navigate({ to: "/" })}>
                Voltar ao início
              </Button>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
