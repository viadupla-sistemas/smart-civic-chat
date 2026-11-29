import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MessageSquareText, Search, Building2, ShieldCheck, Play } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [{ title: "Ouvidoria Digital — Prefeitura Municipal" }],
  }),
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">Ouvidoria Digital</p>
              <p className="text-xs text-muted-foreground">Prefeitura Municipal</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button asChild size="sm" variant="outline">
              <Link to="/demo">
                <Play className="mr-1.5 h-3.5 w-3.5" />
                Modo Apresentação
              </Link>
            </Button>
            <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground">
              Acesso interno
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        className="px-4 py-20 text-primary-foreground"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Sua voz na Prefeitura, com atendimento inteligente
          </h1>
          <p className="mt-4 text-lg opacity-90">
            Abra sua demanda em uma conversa simples com nosso Ouvidor Digital. Você recebe um
            número de protocolo e acompanha tudo por aqui.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link to="/chat">
                <MessageSquareText className="mr-2 h-5 w-5" />
                Abrir nova demanda
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 bg-white/10 text-white hover:bg-white/20"
            >
              <Link to="/protocolo">
                <Search className="mr-2 h-5 w-5" />
                Consultar protocolo
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-bold">Como funciona</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: MessageSquareText,
                title: "1. Conte sua demanda",
                desc: "Converse com o Ouvidor Digital. Ele faz perguntas para entender bem o que aconteceu.",
              },
              {
                icon: ShieldCheck,
                title: "2. Triagem automática",
                desc: "Sua demanda é classificada e direcionada para a Secretaria responsável.",
              },
              {
                icon: Search,
                title: "3. Acompanhe pelo protocolo",
                desc: "Você recebe um número de protocolo e pode consultar respostas a qualquer momento.",
              },
            ].map((step, i) => (
              <Card key={i} className="p-6">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <step.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t bg-card px-4 py-6 text-center text-xs text-muted-foreground">
        Ouvidoria Digital · Prefeitura Municipal · MVP demonstração
      </footer>
    </div>
  );
}
