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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      authors: {
        Row: {
          created_at: string | null
          email: string | null
          id: string
          institution: string | null
          name: string
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          id?: string
          institution?: string | null
          name: string
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string
          institution?: string | null
          name?: string
        }
        Relationships: []
      }
      citations: {
        Row: {
          cited_paper_id: string
          citing_paper_id: string
        }
        Insert: {
          cited_paper_id: string
          citing_paper_id: string
        }
        Update: {
          cited_paper_id?: string
          citing_paper_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "citations_cited_paper_id_fkey"
            columns: ["cited_paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "citations_citing_paper_id_fkey"
            columns: ["citing_paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
        ]
      }
      keywords: {
        Row: {
          created_at: string | null
          id: string
          keyword: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          keyword: string
        }
        Update: {
          created_at?: string | null
          id?: string
          keyword?: string
        }
        Relationships: []
      }
      methodologies: {
        Row: {
          atomic_species: Database["public"]["Enums"]["atomic_species"] | null
          created_at: string | null
          id: string
          interferometer_type:
            | Database["public"]["Enums"]["interferometer_type"]
            | null
          interrogation_time_ms: number | null
          paper_id: string | null
          sensitivity_rad_per_s: string | null
          setup_details: Json | null
        }
        Insert: {
          atomic_species?: Database["public"]["Enums"]["atomic_species"] | null
          created_at?: string | null
          id?: string
          interferometer_type?:
            | Database["public"]["Enums"]["interferometer_type"]
            | null
          interrogation_time_ms?: number | null
          paper_id?: string | null
          sensitivity_rad_per_s?: string | null
          setup_details?: Json | null
        }
        Update: {
          atomic_species?: Database["public"]["Enums"]["atomic_species"] | null
          created_at?: string | null
          id?: string
          interferometer_type?:
            | Database["public"]["Enums"]["interferometer_type"]
            | null
          interrogation_time_ms?: number | null
          paper_id?: string | null
          sensitivity_rad_per_s?: string | null
          setup_details?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "methodologies_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
        ]
      }
      paper_authors: {
        Row: {
          author_id: string
          author_order: number | null
          paper_id: string
        }
        Insert: {
          author_id: string
          author_order?: number | null
          paper_id: string
        }
        Update: {
          author_id?: string
          author_order?: number | null
          paper_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "paper_authors_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "authors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paper_authors_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
        ]
      }
      paper_keywords: {
        Row: {
          keyword_id: string
          paper_id: string
        }
        Insert: {
          keyword_id: string
          paper_id: string
        }
        Update: {
          keyword_id?: string
          paper_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "paper_keywords_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "keywords"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "paper_keywords_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "papers"
            referencedColumns: ["id"]
          },
        ]
      }
      papers: {
        Row: {
          abstract: string | null
          abstract_translated: string | null
          arxiv_id: string | null
          created_at: string | null
          doi: string | null
          embedding: string | null
          has_dataset: boolean | null
          id: string
          journal: string | null
          language: Database["public"]["Enums"]["language_code"]
          publication_date: string | null
          source_url: string | null
          title: string
          title_translated: string | null
          translation_confidence: number | null
          updated_at: string | null
        }
        Insert: {
          abstract?: string | null
          abstract_translated?: string | null
          arxiv_id?: string | null
          created_at?: string | null
          doi?: string | null
          embedding?: string | null
          has_dataset?: boolean | null
          id?: string
          journal?: string | null
          language?: Database["public"]["Enums"]["language_code"]
          publication_date?: string | null
          source_url?: string | null
          title: string
          title_translated?: string | null
          translation_confidence?: number | null
          updated_at?: string | null
        }
        Update: {
          abstract?: string | null
          abstract_translated?: string | null
          arxiv_id?: string | null
          created_at?: string | null
          doi?: string | null
          embedding?: string | null
          has_dataset?: boolean | null
          id?: string
          journal?: string | null
          language?: Database["public"]["Enums"]["language_code"]
          publication_date?: string | null
          source_url?: string | null
          title?: string
          title_translated?: string | null
          translation_confidence?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      scraping_jobs: {
        Row: {
          completed_at: string | null
          errors: Json | null
          id: string
          papers_found: number | null
          source: string
          started_at: string | null
          status: string | null
        }
        Insert: {
          completed_at?: string | null
          errors?: Json | null
          id?: string
          papers_found?: number | null
          source: string
          started_at?: string | null
          status?: string | null
        }
        Update: {
          completed_at?: string | null
          errors?: Json | null
          id?: string
          papers_found?: number | null
          source?: string
          started_at?: string | null
          status?: string | null
        }
        Relationships: []
      }
      scraping_sources: {
        Row: {
          base_url: string
          config: Json | null
          created_at: string | null
          enabled: boolean | null
          id: string
          last_scraped_at: string | null
          name: string
          papers_count: number | null
        }
        Insert: {
          base_url: string
          config?: Json | null
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          last_scraped_at?: string | null
          name: string
          papers_count?: number | null
        }
        Update: {
          base_url?: string
          config?: Json | null
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          last_scraped_at?: string | null
          name?: string
          papers_count?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      binary_quantize: {
        Args: { "": string } | { "": unknown }
        Returns: unknown
      }
      halfvec_avg: {
        Args: { "": number[] }
        Returns: unknown
      }
      halfvec_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      halfvec_send: {
        Args: { "": unknown }
        Returns: string
      }
      halfvec_typmod_in: {
        Args: { "": unknown[] }
        Returns: number
      }
      hnsw_bit_support: {
        Args: { "": unknown }
        Returns: unknown
      }
      hnsw_halfvec_support: {
        Args: { "": unknown }
        Returns: unknown
      }
      hnsw_sparsevec_support: {
        Args: { "": unknown }
        Returns: unknown
      }
      hnswhandler: {
        Args: { "": unknown }
        Returns: unknown
      }
      ivfflat_bit_support: {
        Args: { "": unknown }
        Returns: unknown
      }
      ivfflat_halfvec_support: {
        Args: { "": unknown }
        Returns: unknown
      }
      ivfflathandler: {
        Args: { "": unknown }
        Returns: unknown
      }
      l2_norm: {
        Args: { "": unknown } | { "": unknown }
        Returns: number
      }
      l2_normalize: {
        Args: { "": string } | { "": unknown } | { "": unknown }
        Returns: unknown
      }
      search_papers: {
        Args: {
          filter_date_from?: string
          filter_date_to?: string
          filter_has_dataset?: boolean
          filter_language?: Database["public"]["Enums"]["language_code"]
          search_query?: string
        }
        Returns: {
          abstract: string
          has_dataset: boolean
          id: string
          journal: string
          language: Database["public"]["Enums"]["language_code"]
          publication_date: string
          title: string
          title_translated: string
        }[]
      }
      search_papers_semantic: {
        Args: {
          match_count?: number
          match_threshold?: number
          query_embedding: string
        }
        Returns: {
          abstract: string
          abstract_translated: string
          has_dataset: boolean
          id: string
          journal: string
          language: Database["public"]["Enums"]["language_code"]
          publication_date: string
          similarity: number
          title: string
          title_translated: string
        }[]
      }
      sparsevec_out: {
        Args: { "": unknown }
        Returns: unknown
      }
      sparsevec_send: {
        Args: { "": unknown }
        Returns: string
      }
      sparsevec_typmod_in: {
        Args: { "": unknown[] }
        Returns: number
      }
      vector_avg: {
        Args: { "": number[] }
        Returns: string
      }
      vector_dims: {
        Args: { "": string } | { "": unknown }
        Returns: number
      }
      vector_norm: {
        Args: { "": string }
        Returns: number
      }
      vector_out: {
        Args: { "": string }
        Returns: unknown
      }
      vector_send: {
        Args: { "": string }
        Returns: string
      }
      vector_typmod_in: {
        Args: { "": unknown[] }
        Returns: number
      }
    }
    Enums: {
      atomic_species:
        | "rubidium_87"
        | "cesium_133"
        | "strontium_87"
        | "ytterbium_171"
        | "potassium_39"
        | "sodium_23"
        | "other"
      interferometer_type:
        | "mach_zehnder"
        | "ramsey_borde"
        | "raman"
        | "bragg"
        | "atom_chip"
        | "other"
      language_code: "en" | "cn" | "jp" | "ru" | "fr" | "de" | "sp" | "kr"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      atomic_species: [
        "rubidium_87",
        "cesium_133",
        "strontium_87",
        "ytterbium_171",
        "potassium_39",
        "sodium_23",
        "other",
      ],
      interferometer_type: [
        "mach_zehnder",
        "ramsey_borde",
        "raman",
        "bragg",
        "atom_chip",
        "other",
      ],
      language_code: ["en", "cn", "jp", "ru", "fr", "de", "sp", "kr"],
    },
  },
} as const
