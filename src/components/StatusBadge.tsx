import { Badge } from "@/components/ui/badge";
import { statusLabel, urgenciaLabel } from "@/lib/format";

export function StatusBadge({ status }: { status: string }) {
  const variantMap: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
    aberta: "default",
    em_andamento: "secondary",
    respondida: "outline",
    encaminhada: "secondary",
    resolvida: "outline",
  };
  return <Badge variant={variantMap[status] ?? "secondary"}>{statusLabel(status)}</Badge>;
}

export function UrgenciaBadge({ urgencia }: { urgencia: string }) {
  const cls =
    urgencia === "alta"
      ? "bg-destructive text-destructive-foreground"
      : urgencia === "media"
        ? "bg-primary/10 text-primary"
        : "bg-muted text-muted-foreground";
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${cls}`}>
      {urgenciaLabel(urgencia)}
    </span>
  );
}
