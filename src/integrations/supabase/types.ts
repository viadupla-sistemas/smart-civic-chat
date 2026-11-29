export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      demandas: {
        Row: {
          categoria: string | null
          cidadao_contato: string
          cidadao_cpf: string
          cidadao_nome: string
          created_at: string
          id: string
          protocolo: string
          responsavel_atual_id: string | null
          responsavel_desde: string | null
          resumo: string
          secretaria_atual_id: string | null
          status: Database["public"]["Enums"]["demanda_status"]
          titulo: string
          updated_at: string
          urgencia: Database["public"]["Enums"]["urgencia"]
        }
        Insert: {
          categoria?: string | null
          cidadao_contato: string
          cidadao_cpf: string
          cidadao_nome: string
          created_at?: string
          id?: string
          protocolo: string
          responsavel_atual_id?: string | null
          responsavel_desde?: string | null
          resumo: string
          secretaria_atual_id?: string | null
          status?: Database["public"]["Enums"]["demanda_status"]
          titulo: string
          updated_at?: string
          urgencia?: Database["public"]["Enums"]["urgencia"]
        }
        Update: {
          categoria?: string | null
          cidadao_contato?: string
          cidadao_cpf?: string
          cidadao_nome?: string
          created_at?: string
          id?: string
          protocolo?: string
          responsavel_atual_id?: string | null
          responsavel_desde?: string | null
          resumo?: string
          secretaria_atual_id?: string | null
          status?: Database["public"]["Enums"]["demanda_status"]
          titulo?: string
          updated_at?: string
          urgencia?: Database["public"]["Enums"]["urgencia"]
        }
        Relationships: [
          {
            foreignKeyName: "demandas_responsavel_atual_id_fkey"
            columns: ["responsavel_atual_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandas_secretaria_atual_id_fkey"
            columns: ["secretaria_atual_id"]
            isOneToOne: false
            referencedRelation: "secretarias"
            referencedColumns: ["id"]
          },
        ]
      }
      mensagens_chat: {
        Row: {
          conteudo: string
          created_at: string
          demanda_id: string
          id: string
          papel: string
        }
        Insert: {
          conteudo: string
          created_at?: string
          demanda_id: string
          id?: string
          papel: string
        }
        Update: {
          conteudo?: string
          created_at?: string
          demanda_id?: string
          id?: string
          papel?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensagens_chat_demanda_id_fkey"
            columns: ["demanda_id"]
            isOneToOne: false
            referencedRelation: "demandas"
            referencedColumns: ["id"]
          },
        ]
      }
      movimentacoes: {
        Row: {
          created_at: string
          de_secretaria_id: string | null
          de_usuario_id: string | null
          demanda_id: string
          id: string
          metadata: Json | null
          observacao: string | null
          para_secretaria_id: string | null
          para_usuario_id: string | null
          tipo: Database["public"]["Enums"]["movimentacao_tipo"]
        }
        Insert: {
          created_at?: string
          de_secretaria_id?: string | null
          de_usuario_id?: string | null
          demanda_id: string
          id?: string
          metadata?: Json | null
          observacao?: string | null
          para_secretaria_id?: string | null
          para_usuario_id?: string | null
          tipo: Database["public"]["Enums"]["movimentacao_tipo"]
        }
        Update: {
          created_at?: string
          de_secretaria_id?: string | null
          de_usuario_id?: string | null
          demanda_id?: string
          id?: string
          metadata?: Json | null
          observacao?: string | null
          para_secretaria_id?: string | null
          para_usuario_id?: string | null
          tipo?: Database["public"]["Enums"]["movimentacao_tipo"]
        }
        Relationships: [
          {
            foreignKeyName: "movimentacoes_de_secretaria_id_fkey"
            columns: ["de_secretaria_id"]
            isOneToOne: false
            referencedRelation: "secretarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_de_usuario_id_fkey"
            columns: ["de_usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_demanda_id_fkey"
            columns: ["demanda_id"]
            isOneToOne: false
            referencedRelation: "demandas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_para_secretaria_id_fkey"
            columns: ["para_secretaria_id"]
            isOneToOne: false
            referencedRelation: "secretarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_para_usuario_id_fkey"
            columns: ["para_usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      respostas: {
        Row: {
          autor_id: string
          conteudo: string
          created_at: string
          demanda_id: string
          id: string
        }
        Insert: {
          autor_id: string
          conteudo: string
          created_at?: string
          demanda_id: string
          id?: string
        }
        Update: {
          autor_id?: string
          conteudo?: string
          created_at?: string
          demanda_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "respostas_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "respostas_demanda_id_fkey"
            columns: ["demanda_id"]
            isOneToOne: false
            referencedRelation: "demandas"
            referencedColumns: ["id"]
          },
        ]
      }
      secretarias: {
        Row: {
          created_at: string
          descricao: string | null
          id: string
          nome: string
        }
        Insert: {
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
        }
        Relationships: []
      }
      usuarios: {
        Row: {
          cargo: string
          created_at: string
          email: string
          id: string
          nome: string
          papel: Database["public"]["Enums"]["user_role"]
          secretaria_id: string | null
        }
        Insert: {
          cargo: string
          created_at?: string
          email: string
          id?: string
          nome: string
          papel: Database["public"]["Enums"]["user_role"]
          secretaria_id?: string | null
        }
        Update: {
          cargo?: string
          created_at?: string
          email?: string
          id?: string
          nome?: string
          papel?: Database["public"]["Enums"]["user_role"]
          secretaria_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_secretaria_id_fkey"
            columns: ["secretaria_id"]
            isOneToOne: false
            referencedRelation: "secretarias"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      gerar_protocolo: { Args: never; Returns: string }
    }
    Enums: {
      demanda_status:
        | "aberta"
        | "em_andamento"
        | "respondida"
        | "encaminhada"
        | "resolvida"
      movimentacao_tipo:
        | "criada"
        | "classificada_ia"
        | "atribuida"
        | "visualizada"
        | "respondida"
        | "encaminhada"
        | "status_alterado"
        | "resolvida"
      urgencia: "baixa" | "media" | "alta"
      user_role: "prefeito" | "secretario"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      demanda_status: [
        "aberta",
        "em_andamento",
        "respondida",
        "encaminhada",
        "resolvida",
      ],
      movimentacao_tipo: [
        "criada",
        "classificada_ia",
        "atribuida",
        "visualizada",
        "respondida",
        "encaminhada",
        "status_alterado",
        "resolvida",
      ],
      urgencia: ["baixa", "media", "alta"],
      user_role: ["prefeito", "secretario"],
    },
  },
} as const
