import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Building2, LogOut } from "lucide-react";
import { clearSession } from "@/lib/auth-storage";

export function PainelHeader({
  nome,
  cargo,
  subtitulo,
}: {
  nome: string;
  cargo: string;
  subtitulo?: string;
}) {
  const navigate = useNavigate();
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">Ouvidoria Digital</p>
            {subtitulo && <p className="text-xs text-muted-foreground">{subtitulo}</p>}
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium leading-tight">{nome}</p>
            <p className="text-xs text-muted-foreground">{cargo}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              clearSession();
              navigate({ to: "/login" });
            }}
          >
            <LogOut className="mr-1 h-4 w-4" />
            Sair
          </Button>
        </div>
      </div>
    </header>
  );
}
