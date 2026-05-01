
-- Enums
CREATE TYPE public.user_role AS ENUM ('prefeito', 'secretario');
CREATE TYPE public.demanda_status AS ENUM ('aberta', 'em_andamento', 'respondida', 'encaminhada', 'resolvida');
CREATE TYPE public.urgencia AS ENUM ('baixa', 'media', 'alta');
CREATE TYPE public.movimentacao_tipo AS ENUM (
  'criada', 'classificada_ia', 'atribuida', 'visualizada',
  'respondida', 'encaminhada', 'status_alterado', 'resolvida'
);

-- Secretarias
CREATE TABLE public.secretarias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL UNIQUE,
  descricao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Usuários internos do sistema (prefeito, secretários)
CREATE TABLE public.usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  cargo TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  papel public.user_role NOT NULL,
  secretaria_id UUID REFERENCES public.secretarias(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Demandas
CREATE TABLE public.demandas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocolo TEXT NOT NULL UNIQUE,
  cidadao_nome TEXT NOT NULL,
  cidadao_cpf TEXT NOT NULL,
  cidadao_contato TEXT NOT NULL,
  titulo TEXT NOT NULL,
  resumo TEXT NOT NULL,
  categoria TEXT,
  urgencia public.urgencia NOT NULL DEFAULT 'media',
  status public.demanda_status NOT NULL DEFAULT 'aberta',
  secretaria_atual_id UUID REFERENCES public.secretarias(id) ON DELETE SET NULL,
  responsavel_atual_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  responsavel_desde TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_demandas_secretaria ON public.demandas(secretaria_atual_id);
CREATE INDEX idx_demandas_responsavel ON public.demandas(responsavel_atual_id);
CREATE INDEX idx_demandas_status ON public.demandas(status);

-- Mensagens do chat cidadão <-> IA
CREATE TABLE public.mensagens_chat (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  demanda_id UUID NOT NULL REFERENCES public.demandas(id) ON DELETE CASCADE,
  papel TEXT NOT NULL CHECK (papel IN ('user', 'assistant', 'system')),
  conteudo TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_mensagens_demanda ON public.mensagens_chat(demanda_id);

-- Respostas do secretário ao cidadão
CREATE TABLE public.respostas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  demanda_id UUID NOT NULL REFERENCES public.demandas(id) ON DELETE CASCADE,
  autor_id UUID NOT NULL REFERENCES public.usuarios(id),
  conteudo TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_respostas_demanda ON public.respostas(demanda_id);

-- Movimentações (log/timeline)
CREATE TABLE public.movimentacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  demanda_id UUID NOT NULL REFERENCES public.demandas(id) ON DELETE CASCADE,
  tipo public.movimentacao_tipo NOT NULL,
  de_usuario_id UUID REFERENCES public.usuarios(id),
  para_usuario_id UUID REFERENCES public.usuarios(id),
  de_secretaria_id UUID REFERENCES public.secretarias(id),
  para_secretaria_id UUID REFERENCES public.secretarias(id),
  observacao TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_movimentacoes_demanda ON public.movimentacoes(demanda_id, created_at);

-- Sequência de protocolo
CREATE SEQUENCE public.protocolo_seq START 1;

CREATE OR REPLACE FUNCTION public.gerar_protocolo()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  ano TEXT;
  num BIGINT;
BEGIN
  ano := to_char(now(), 'YYYY');
  num := nextval('public.protocolo_seq');
  RETURN 'OUV-' || ano || '-' || lpad(num::text, 6, '0');
END;
$$;

-- Trigger updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_demandas_updated_at
BEFORE UPDATE ON public.demandas
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS: tabelas habilitadas, mas como o MVP usa "login fake" sem Supabase Auth,
-- as políticas permitem acesso público. Acesso real é controlado via app/server functions.
ALTER TABLE public.secretarias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demandas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensagens_chat ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.respostas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movimentacoes ENABLE ROW LEVEL SECURITY;

-- Políticas abertas para o MVP demo (sem auth real)
CREATE POLICY "demo_all_secretarias" ON public.secretarias FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "demo_all_usuarios" ON public.usuarios FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "demo_all_demandas" ON public.demandas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "demo_all_mensagens" ON public.mensagens_chat FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "demo_all_respostas" ON public.respostas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "demo_all_movimentacoes" ON public.movimentacoes FOR ALL USING (true) WITH CHECK (true);
