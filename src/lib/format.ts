export function formatDateTime(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDuration(fromIso: string, toIso?: string | null): string {
  const from = new Date(fromIso).getTime();
  const to = toIso ? new Date(toIso).getTime() : Date.now();
  const ms = Math.max(0, to - from);
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ${mins % 60}min`;
  const days = Math.floor(hrs / 24);
  return `${days}d ${hrs % 24}h`;
}

export function statusLabel(s: string): string {
  const map: Record<string, string> = {
    aberta: "Aberta",
    em_andamento: "Em andamento",
    respondida: "Respondida",
    encaminhada: "Encaminhada",
    resolvida: "Resolvida",
  };
  return map[s] ?? s;
}

export function urgenciaLabel(u: string): string {
  return { baixa: "Baixa", media: "Média", alta: "Alta" }[u] ?? u;
}
