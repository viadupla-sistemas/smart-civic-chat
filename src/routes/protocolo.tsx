import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Building2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { consultarProtocolo } from "@/server/ouvidoria.functions";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/protocolo")({
  component: ConsultaPage,
  head: () => ({ meta: [{ title: "Consultar protocolo — Ouvidoria" }] }),
});

function ConsultaPage() {
  const [protocolo, setProtocolo] = useState("");
  const [cpf, setCpf] = useState("");
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<Awaited<
    ReturnType<typeof consultarProtocolo>
  > | null>(null);

  const consulta = useServerFn(consultarProtocolo);

  async function buscar(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResultado(null);
    try {
      const r = await consulta({ data: { protocolo, cpf } });
      if (!r.demanda) {
        toast.error("Protocolo não encontrado ou CPF não confere.");
      }
      setResultado(r);
    } catch {
      toast.error("Erro ao consultar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold">Ouvidoria Digital</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <Card className="p-6">
          <h1 className="text-xl font-bold">Consultar protocolo</h1>
          <form onSubmit={buscar} className="mt-4 space-y-4">
            <div>
              <Label htmlFor="proto">Número do protocolo</Label>
              <Input
                id="proto"
                value={protocolo}
                onChange={(e) => setProtocolo(e.target.value)}
                placeholder="OUV-2026-000001"
                required
              />
            </div>
            <div>
              <Label htmlFor="cpf">Seu CPF</Label>
              <Input
                id="cpf"
                value={cpf}
                onChange={(e) => setCpf(e.target.value)}
                placeholder="000.000.000-00"
                required
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Consultar
            </Button>
          </form>
        </Card>

        {resultado?.demanda && (
          <Card className="mt-4 p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm text-muted-foreground">
                {resultado.demanda.protocolo}
              </span>
              <StatusBadge status={resultado.demanda.status} />
            </div>
            <h2 className="mt-2 text-lg font-bold">{resultado.demanda.titulo}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{resultado.demanda.resumo}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Aberta em {formatDateTime(resultado.demanda.created_at)} ·{" "}
              {(resultado.demanda.secretarias as { nome?: string } | null)?.nome ?? "—"}
            </p>

            <div className="mt-5">
              <h3 className="font-semibold">Respostas</h3>
              {resultado.respostas.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  Sua demanda ainda não foi respondida.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {resultado.respostas.map((r, i) => (
                    <div key={i} className="rounded-md border p-3">
                      <p className="text-sm">{r.conteudo}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {(r.usuarios as { nome?: string; cargo?: string } | null)?.nome} ·{" "}
                        {formatDateTime(r.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
