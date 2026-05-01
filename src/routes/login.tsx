import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Crown, UserCircle2, MessageSquareText } from "lucide-react";
import { listarUsuarios } from "@/server/ouvidoria.functions";
import { setSessionUserId } from "@/lib/auth-storage";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({ meta: [{ title: "Acesso interno — Ouvidoria" }] }),
});

type Usuario = {
  id: string;
  nome: string;
  cargo: string;
  papel: "prefeito" | "secretario";
  email: string;
  secretarias: { nome: string } | null;
};

function LoginPage() {
  const navigate = useNavigate();
  const listar = useServerFn(listarUsuarios);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listar()
      .then((r) => setUsuarios(r.usuarios as Usuario[]))
      .finally(() => setLoading(false));
  }, [listar]);

  function entrar(u: Usuario) {
    setSessionUserId(u.id);
    if (u.papel === "prefeito") navigate({ to: "/prefeito" });
    else navigate({ to: "/secretario" });
  }

  const prefeito = usuarios.find((u) => u.papel === "prefeito");
  const secretarios = usuarios.filter((u) => u.papel === "secretario");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold">Ouvidoria Digital</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold">Acesso interno (demonstração)</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Selecione um perfil abaixo para entrar. No MVP, o login não exige senha.
        </p>

        {loading ? (
          <p className="mt-6 text-sm text-muted-foreground">Carregando...</p>
        ) : (
          <div className="mt-6 space-y-8">
            {prefeito && (
              <section>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Prefeitura
                </h2>
                <Card
                  onClick={() => entrar(prefeito)}
                  className="cursor-pointer p-5 transition hover:border-primary hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Crown className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{prefeito.nome}</p>
                      <p className="text-sm text-muted-foreground">{prefeito.cargo}</p>
                    </div>
                    <Button>Entrar</Button>
                  </div>
                </Card>
              </section>
            )}

            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Secretários
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {secretarios.map((u) => (
                  <Card
                    key={u.id}
                    onClick={() => entrar(u)}
                    className="cursor-pointer p-4 transition hover:border-primary hover:shadow-md"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <UserCircle2 className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">{u.nome}</p>
                        <p className="text-xs text-muted-foreground">{u.cargo}</p>
                        {u.secretarias?.nome && (
                          <p className="mt-1 text-xs text-primary">{u.secretarias.nome}</p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Cidadão
              </h2>
              <Card className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <MessageSquareText className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">Abrir demanda como cidadão</p>
                    <p className="text-sm text-muted-foreground">
                      Vai direto ao chat com o Ouvidor Digital.
                    </p>
                  </div>
                  <Button variant="outline" onClick={() => navigate({ to: "/chat" })}>
                    Ir para o chat
                  </Button>
                </div>
              </Card>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
