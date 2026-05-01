import { createFileRoute, useSearch } from "@tanstack/react-router";
import { z } from "zod";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { PainelHeader } from "@/components/PainelHeader";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { dashboardPrefeito } from "@/server/ouvidoria.functions";
import { ListaDemandas, DetalheDemanda } from "./secretario";
import { statusLabel } from "@/lib/format";

const searchSchema = z.object({ id: z.string().optional() });

export const Route = createFileRoute("/prefeito")({
  component: PrefeitoPage,
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Painel do Prefeito — Ouvidoria" }] }),
});

function PrefeitoPage() {
  const { user, loading } = useCurrentUser("prefeito");
  const search = useSearch({ from: "/prefeito" });
  const dashFn = useServerFn(dashboardPrefeito);
  const [dash, setDash] = useState<Awaited<ReturnType<typeof dashboardPrefeito>> | null>(null);

  useEffect(() => {
    if (!user || search.id) return;
    dashFn().then(setDash);
  }, [user, dashFn, search.id]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PainelHeader nome={user.nome} cargo={user.cargo} subtitulo="Painel do Prefeito" />
      <main className="mx-auto max-w-6xl px-4 py-6">
        {search.id ? (
          <DetalheDemanda
            demandaId={search.id}
            usuarioId={user.id}
            podeAgir={false}
            isPrefeito
          />
        ) : (
          <>
            {dash && (
              <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total de demandas" value={dash.total} />
                <StatCard label="Abertas" value={dash.porStatus["aberta"] ?? 0} />
                <StatCard label="Em andamento" value={dash.porStatus["em_andamento"] ?? 0} />
                <StatCard label="Resolvidas" value={dash.porStatus["resolvida"] ?? 0} />
              </div>
            )}

            {dash && Object.keys(dash.porSecretaria).length > 0 && (
              <Card className="mb-6 p-5">
                <h3 className="mb-3 font-semibold">Demandas por secretaria</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {Object.entries(dash.porSecretaria)
                    .sort((a, b) => b[1] - a[1])
                    .map(([nome, count]) => (
                      <div
                        key={nome}
                        className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                      >
                        <span>{nome}</span>
                        <span className="font-semibold">{count}</span>
                      </div>
                    ))}
                </div>
                {dash.tempoMedioHoras !== null && (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Tempo médio até resolução: <strong>{dash.tempoMedioHoras}h</strong>
                  </p>
                )}
              </Card>
            )}

            {dash && Object.keys(dash.porStatus).length > 0 && (
              <Card className="mb-6 p-5">
                <h3 className="mb-3 font-semibold">Distribuição por status</h3>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(dash.porStatus).map(([s, c]) => (
                    <div
                      key={s}
                      className="rounded-md border px-3 py-1.5 text-sm"
                    >
                      {statusLabel(s)}: <strong>{c}</strong>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <ListaDemandas papel="prefeito" usuarioId={user.id} />
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-5">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </Card>
  );
}
