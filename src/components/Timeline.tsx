import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, formatDuration } from "@/lib/format";
import {
  FileText,
  Sparkles,
  UserCheck,
  Eye,
  MessageSquare,
  Send,
  CheckCircle2,
} from "lucide-react";

type Movimentacao = {
  tipo: string;
  observacao: string | null;
  created_at: string;
  de_usuario?: { nome: string } | null;
  para_usuario?: { nome: string } | null;
  de_secretaria?: { nome: string } | null;
  para_secretaria?: { nome: string } | null;
};

const ICONS: Record<string, typeof FileText> = {
  criada: FileText,
  classificada_ia: Sparkles,
  atribuida: UserCheck,
  visualizada: Eye,
  respondida: MessageSquare,
  encaminhada: Send,
  resolvida: CheckCircle2,
  status_alterado: FileText,
};

const LABELS: Record<string, string> = {
  criada: "Demanda criada",
  classificada_ia: "Triagem da IA",
  atribuida: "Atribuída",
  visualizada: "Visualizada",
  respondida: "Resposta enviada",
  encaminhada: "Encaminhada",
  resolvida: "Resolvida",
  status_alterado: "Status alterado",
};

export function Timeline({ items }: { items: Movimentacao[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">Sem movimentações ainda.</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((m, idx) => {
        const Icon = ICONS[m.tipo] ?? FileText;
        const next = items[idx + 1];
        const duracao = next ? formatDuration(m.created_at, next.created_at) : null;
        return (
          <Card key={idx} className="p-4">
            <div className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{LABELS[m.tipo] ?? m.tipo}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(m.created_at)}
                  </span>
                  {duracao && (
                    <Badge variant="secondary" className="text-xs">
                      ficou {duracao} aqui
                    </Badge>
                  )}
                </div>
                {m.observacao && (
                  <p className="mt-1 text-sm text-muted-foreground">{m.observacao}</p>
                )}
                {(m.de_usuario || m.para_usuario || m.de_secretaria || m.para_secretaria) && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {m.de_usuario?.nome && <>De: {m.de_usuario.nome} </>}
                    {m.para_usuario?.nome && <>→ {m.para_usuario.nome} </>}
                    {m.de_secretaria?.nome && m.para_secretaria?.nome && (
                      <>
                        ({m.de_secretaria.nome} → {m.para_secretaria.nome})
                      </>
                    )}
                  </p>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
