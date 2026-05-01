import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate } from "@tanstack/react-router";
import { obterUsuario } from "@/server/ouvidoria.functions";
import { getSessionUserId } from "@/lib/auth-storage";

type Usuario = {
  id: string;
  nome: string;
  cargo: string;
  papel: "prefeito" | "secretario";
  email: string;
  secretaria_id: string | null;
  secretarias: { nome: string } | null;
};

export function useCurrentUser(papelEsperado?: "prefeito" | "secretario") {
  const navigate = useNavigate();
  const obter = useServerFn(obterUsuario);
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = getSessionUserId();
    if (!id) {
      navigate({ to: "/login" });
      return;
    }
    obter({ data: { id } })
      .then((r) => {
        if (!r.usuario) {
          navigate({ to: "/login" });
          return;
        }
        if (papelEsperado && r.usuario.papel !== papelEsperado) {
          navigate({ to: r.usuario.papel === "prefeito" ? "/prefeito" : "/secretario" });
          return;
        }
        setUser(r.usuario as Usuario);
      })
      .finally(() => setLoading(false));
  }, [obter, navigate, papelEsperado]);

  return { user, loading };
}
