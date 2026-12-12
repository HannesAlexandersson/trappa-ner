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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      dose_logs: {
        Row: {
          craving_level: number | null
          created_at: string
          id: number
          scheduled: string | null
          timestamp: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          craving_level?: number | null
          created_at?: string
          id?: number
          scheduled?: string | null
          timestamp?: string | null
          user_id?: string | null
        }
        Update: {
          craving_level?: number | null
          created_at?: string
          id?: number
          scheduled?: string | null
          timestamp?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dose_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      forum_moderators: {
        Row: {
          user_id: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: []
      }
      forum_replies: {
        Row: {
          author_id: string
          body: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          thread_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          thread_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          thread_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_replies_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_replies_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "forum_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_threads: {
        Row: {
          author_id: string
          body: string
          category_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          category_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          category_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_threads_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_threads_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "forum_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          agred_tos: boolean
          agreed_tos_date: string | null
          email: string | null
          first_name: string | null
          id: string
          language: string | null
          last_name: string | null
          needs_setup: boolean | null
          theme: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agred_tos?: boolean
          agreed_tos_date?: string | null
          email?: string | null
          first_name?: string | null
          id: string
          language?: string | null
          last_name?: string | null
          needs_setup?: boolean | null
          theme?: string
          updated_at?: string | null
        }
        Update: {
          agred_tos?: boolean
          agreed_tos_date?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          language?: string | null
          last_name?: string | null
          needs_setup?: boolean | null
          theme?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      schedule_days: {
        Row: {
          completed: boolean
          created_at: string
          day_index: number | null
          id: number
          interval_minutes: number | null
          plan_id: string | null
          schedule_times: string[] | null
          target_pouches: number | null
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          day_index?: number | null
          id?: number
          interval_minutes?: number | null
          plan_id?: string | null
          schedule_times?: string[] | null
          target_pouches?: number | null
        }
        Update: {
          completed?: boolean
          created_at?: string
          day_index?: number | null
          id?: number
          interval_minutes?: number | null
          plan_id?: string | null
          schedule_times?: string[] | null
          target_pouches?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "schedule_days_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "treatment_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      treatment_plans: {
        Row: {
          aggressiveness: string | null
          awake_hours: number | null
          consumption_type: string
          created_at: string
          end_date: string | null
          gum_strength: number | null
          id: string
          is_active: boolean
          mg_nicotine_per_day: number | null
          patch_strength: number | null
          reduction_rate: number | null
          start_date: string | null
          start_units_per_day: number
          use_gum: boolean | null
          use_patch: boolean | null
          user_id: string
          wake_up_time: string | null
        }
        ComputedFields: never
        Insert: {
          aggressiveness?: string | null
          awake_hours?: number | null
          consumption_type: string
          created_at?: string
          end_date?: string | null
          gum_strength?: number | null
          id?: string
          is_active?: boolean
          mg_nicotine_per_day?: number | null
          patch_strength?: number | null
          reduction_rate?: number | null
          start_date?: string | null
          start_units_per_day: number
          use_gum?: boolean | null
          use_patch?: boolean | null
          user_id: string
          wake_up_time?: string | null
        }
        Update: {
          aggressiveness?: string | null
          awake_hours?: number | null
          consumption_type?: string
          created_at?: string
          end_date?: string | null
          gum_strength?: number | null
          id?: string
          is_active?: boolean
          mg_nicotine_per_day?: number | null
          patch_strength?: number | null
          reduction_rate?: number | null
          start_date?: string | null
          start_units_per_day?: number
          use_gum?: boolean | null
          use_patch?: boolean | null
          user_id?: string
          wake_up_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "treatment_plans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_profiles: {
        Row: {
          awake_hours: number | null
          created_at: string
          id: number
          mg_per_pouch: number | null
          pouches_per_day: number | null
          product_type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          awake_hours?: number | null
          created_at?: string
          id?: number
          mg_per_pouch?: number | null
          pouches_per_day?: number | null
          product_type?: string | null
          user_id?: string | null
        }
        Update: {
          awake_hours?: number | null
          created_at?: string
          id?: number
          mg_per_pouch?: number | null
          pouches_per_day?: number | null
          product_type?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "usage_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_forum_moderator: { Args: { _uid: string }; Returns: boolean }
      soft_delete_forum_reply: {
        Args: { _reply_id: string }
        Returns: undefined
      }
      soft_delete_forum_thread: {
        Args: { _thread_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
