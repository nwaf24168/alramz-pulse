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
      audit_log: {
        Row: {
          action: string | null
          created_at: string
          id: string
          ip: string | null
          payload_diff: Json | null
          resource: string | null
          resource_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          payload_diff?: Json | null
          resource?: string | null
          resource_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          payload_diff?: Json | null
          resource?: string | null
          resource_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      call_logs: {
        Row: {
          agent_name: string | null
          answered: boolean | null
          call_activity_details: string | null
          call_id: string
          call_time: string
          cost: number | null
          created_at: string
          direction: string | null
          from_number: string | null
          id: string
          is_inbound: boolean | null
          ringing: string | null
          ringing_seconds: number | null
          sentiment: string | null
          status: string | null
          summary: string | null
          talking: string | null
          talking_seconds: number | null
          to_party: string | null
          transcription: string | null
        }
        Insert: {
          agent_name?: string | null
          answered?: boolean | null
          call_activity_details?: string | null
          call_id: string
          call_time: string
          cost?: number | null
          created_at?: string
          direction?: string | null
          from_number?: string | null
          id?: string
          is_inbound?: boolean | null
          ringing?: string | null
          ringing_seconds?: number | null
          sentiment?: string | null
          status?: string | null
          summary?: string | null
          talking?: string | null
          talking_seconds?: number | null
          to_party?: string | null
          transcription?: string | null
        }
        Update: {
          agent_name?: string | null
          answered?: boolean | null
          call_activity_details?: string | null
          call_id?: string
          call_time?: string
          cost?: number | null
          created_at?: string
          direction?: string | null
          from_number?: string | null
          id?: string
          is_inbound?: boolean | null
          ringing?: string | null
          ringing_seconds?: number | null
          sentiment?: string | null
          status?: string | null
          summary?: string | null
          talking?: string | null
          talking_seconds?: number | null
          to_party?: string | null
          transcription?: string | null
        }
        Relationships: []
      }
      maintenance_tickets: {
        Row: {
          assigned_by: string | null
          assigned_dt: string | null
          assigned_professional: string | null
          building_name: string | null
          cancellation_reason: string | null
          cancelled_by: string | null
          category: string | null
          city_name: string | null
          closed_dt: string | null
          community_name: string | null
          created_at: string
          creation_dt: string | null
          district_name: string | null
          id: string
          requested_by: string | null
          requested_mobile: string | null
          requested_role: string | null
          scheduled_dt: string | null
          service_rating: number | null
          start_dt: string | null
          status: string | null
          subcategory: string | null
          ticket_id: string
          type: string | null
          unit_name: string | null
        }
        Insert: {
          assigned_by?: string | null
          assigned_dt?: string | null
          assigned_professional?: string | null
          building_name?: string | null
          cancellation_reason?: string | null
          cancelled_by?: string | null
          category?: string | null
          city_name?: string | null
          closed_dt?: string | null
          community_name?: string | null
          created_at?: string
          creation_dt?: string | null
          district_name?: string | null
          id?: string
          requested_by?: string | null
          requested_mobile?: string | null
          requested_role?: string | null
          scheduled_dt?: string | null
          service_rating?: number | null
          start_dt?: string | null
          status?: string | null
          subcategory?: string | null
          ticket_id: string
          type?: string | null
          unit_name?: string | null
        }
        Update: {
          assigned_by?: string | null
          assigned_dt?: string | null
          assigned_professional?: string | null
          building_name?: string | null
          cancellation_reason?: string | null
          cancelled_by?: string | null
          category?: string | null
          city_name?: string | null
          closed_dt?: string | null
          community_name?: string | null
          created_at?: string
          creation_dt?: string | null
          district_name?: string | null
          id?: string
          requested_by?: string | null
          requested_mobile?: string | null
          requested_role?: string | null
          scheduled_dt?: string | null
          service_rating?: number | null
          start_dt?: string | null
          status?: string | null
          subcategory?: string | null
          ticket_id?: string
          type?: string | null
          unit_name?: string | null
        }
        Relationships: []
      }
      manual_entries: {
        Row: {
          created_at: string
          date: string
          employee: string | null
          entered_by: string | null
          id: string
          metric_key: string
          notes: string | null
          project: string | null
          value: number
        }
        Insert: {
          created_at?: string
          date: string
          employee?: string | null
          entered_by?: string | null
          id?: string
          metric_key: string
          notes?: string | null
          project?: string | null
          value: number
        }
        Update: {
          created_at?: string
          date?: string
          employee?: string | null
          entered_by?: string | null
          id?: string
          metric_key?: string
          notes?: string | null
          project?: string | null
          value?: number
        }
        Relationships: []
      }
      nps_after_year_issues: {
        Row: {
          created_at: string
          customer_name: string | null
          customer_number: string | null
          id: string
          issue: string | null
          notes: string | null
          project: string | null
          update_status: string | null
        }
        Insert: {
          created_at?: string
          customer_name?: string | null
          customer_number?: string | null
          id?: string
          issue?: string | null
          notes?: string | null
          project?: string | null
          update_status?: string | null
        }
        Update: {
          created_at?: string
          customer_name?: string | null
          customer_number?: string | null
          id?: string
          issue?: string | null
          notes?: string | null
          project?: string | null
          update_status?: string | null
        }
        Relationships: []
      }
      nps_after_year_responses: {
        Row: {
          contact_ease: number | null
          created_at: string
          csat_facilities: number | null
          csat_maintenance_speed: number | null
          customer_number: string | null
          employee: string | null
          finishing_quality: number | null
          id: string
          improvement_notes: string | null
          last_response_update: string | null
          nps_score: number | null
          project_type: string | null
          response_channel: string | null
          unit_number: string | null
          whatsapp_resent: string | null
        }
        Insert: {
          contact_ease?: number | null
          created_at?: string
          csat_facilities?: number | null
          csat_maintenance_speed?: number | null
          customer_number?: string | null
          employee?: string | null
          finishing_quality?: number | null
          id?: string
          improvement_notes?: string | null
          last_response_update?: string | null
          nps_score?: number | null
          project_type?: string | null
          response_channel?: string | null
          unit_number?: string | null
          whatsapp_resent?: string | null
        }
        Update: {
          contact_ease?: number | null
          created_at?: string
          csat_facilities?: number | null
          csat_maintenance_speed?: number | null
          customer_number?: string | null
          employee?: string | null
          finishing_quality?: number | null
          id?: string
          improvement_notes?: string | null
          last_response_update?: string | null
          nps_score?: number | null
          project_type?: string | null
          response_channel?: string | null
          unit_number?: string | null
          whatsapp_resent?: string | null
        }
        Relationships: []
      }
      nps_new_delivered_units: {
        Row: {
          apartment_number: string | null
          building_number: string | null
          created_at: string
          customer_number: string | null
          delivery_month: string | null
          id: string
          project_name: string | null
          rating: number | null
          update_status: string | null
        }
        Insert: {
          apartment_number?: string | null
          building_number?: string | null
          created_at?: string
          customer_number?: string | null
          delivery_month?: string | null
          id?: string
          project_name?: string | null
          rating?: number | null
          update_status?: string | null
        }
        Update: {
          apartment_number?: string | null
          building_number?: string | null
          created_at?: string
          customer_number?: string | null
          delivery_month?: string | null
          id?: string
          project_name?: string | null
          rating?: number | null
          update_status?: string | null
        }
        Relationships: []
      }
      nps_new_issues: {
        Row: {
          created_at: string
          customer_name: string | null
          customer_number: string | null
          id: string
          issue: string | null
          notes: string | null
          project: string | null
          update_status: string | null
        }
        Insert: {
          created_at?: string
          customer_name?: string | null
          customer_number?: string | null
          id?: string
          issue?: string | null
          notes?: string | null
          project?: string | null
          update_status?: string | null
        }
        Update: {
          created_at?: string
          customer_name?: string | null
          customer_number?: string | null
          id?: string
          issue?: string | null
          notes?: string | null
          project?: string | null
          update_status?: string | null
        }
        Relationships: []
      }
      nps_new_responses: {
        Row: {
          comfort_notes: string | null
          created_at: string
          csat_delivery: number | null
          csat_maintenance: number | null
          customer_number: string | null
          employee: string | null
          id: string
          last_response_update: string | null
          nps_score: number | null
          project_type: string | null
          response_channel: string | null
          unit_number: string | null
        }
        Insert: {
          comfort_notes?: string | null
          created_at?: string
          csat_delivery?: number | null
          csat_maintenance?: number | null
          customer_number?: string | null
          employee?: string | null
          id?: string
          last_response_update?: string | null
          nps_score?: number | null
          project_type?: string | null
          response_channel?: string | null
          unit_number?: string | null
        }
        Update: {
          comfort_notes?: string | null
          created_at?: string
          csat_delivery?: number | null
          csat_maintenance?: number | null
          customer_number?: string | null
          employee?: string | null
          id?: string
          last_response_update?: string | null
          nps_score?: number | null
          project_type?: string | null
          response_channel?: string | null
          unit_number?: string | null
        }
        Relationships: []
      }
      permissions: {
        Row: {
          action: Database["public"]["Enums"]["perm_action"]
          allowed: boolean
          id: string
          resource_key: string
          updated_at: string
          user_id: string
        }
        Insert: {
          action: Database["public"]["Enums"]["perm_action"]
          allowed?: boolean
          id?: string
          resource_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action?: Database["public"]["Enums"]["perm_action"]
          allowed?: boolean
          id?: string
          resource_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      permissions_catalog: {
        Row: {
          created_at: string
          id: string
          parent_resource: string | null
          resource_key: string
          resource_label_ar: string
          resource_type: string
        }
        Insert: {
          created_at?: string
          id?: string
          parent_resource?: string | null
          resource_key: string
          resource_label_ar: string
          resource_type: string
        }
        Update: {
          created_at?: string
          id?: string
          parent_resource?: string | null
          resource_key?: string
          resource_label_ar?: string
          resource_type?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name_ar: string | null
          full_name_en: string | null
          id: string
          is_active: boolean
          last_login: string | null
          theme_preference: string
          updated_at: string
          username: string
          zendesk_assignee_name: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name_ar?: string | null
          full_name_en?: string | null
          id: string
          is_active?: boolean
          last_login?: string | null
          theme_preference?: string
          updated_at?: string
          username: string
          zendesk_assignee_name?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name_ar?: string | null
          full_name_en?: string | null
          id?: string
          is_active?: boolean
          last_login?: string | null
          theme_preference?: string
          updated_at?: string
          username?: string
          zendesk_assignee_name?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          city: string | null
          created_at: string
          district: string | null
          id: string
          name_ar: string
          project_type: string | null
        }
        Insert: {
          city?: string | null
          created_at?: string
          district?: string | null
          id?: string
          name_ar: string
          project_type?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string
          district?: string | null
          id?: string
          name_ar?: string
          project_type?: string | null
        }
        Relationships: []
      }
      roles: {
        Row: {
          created_at: string
          default_permissions_json: Json
          id: string
          label_ar: string
          name: string
        }
        Insert: {
          created_at?: string
          default_permissions_json?: Json
          id?: string
          label_ar: string
          name: string
        }
        Update: {
          created_at?: string
          default_permissions_json?: Json
          id?: string
          label_ar?: string
          name?: string
        }
        Relationships: []
      }
      scheduled_reports: {
        Row: {
          created_at: string
          created_by: string | null
          day_of_week: number | null
          frequency: string | null
          id: string
          last_run_at: string | null
          name: string
          next_run_at: string | null
          prompt_template: string | null
          recipients_emails: string[] | null
          time_of_day: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          day_of_week?: number | null
          frequency?: string | null
          id?: string
          last_run_at?: string | null
          name: string
          next_run_at?: string | null
          prompt_template?: string | null
          recipients_emails?: string[] | null
          time_of_day?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          day_of_week?: number | null
          frequency?: string | null
          id?: string
          last_run_at?: string | null
          name?: string
          next_run_at?: string | null
          prompt_template?: string | null
          recipients_emails?: string[] | null
          time_of_day?: string | null
        }
        Relationships: []
      }
      uploads_log: {
        Row: {
          file_hash: string | null
          file_name: string | null
          id: string
          rows_inserted: number | null
          rows_skipped_duplicates: number | null
          rows_total: number | null
          rows_updated: number | null
          target_table: string | null
          uploaded_at: string
          uploaded_by: string | null
        }
        Insert: {
          file_hash?: string | null
          file_name?: string | null
          id?: string
          rows_inserted?: number | null
          rows_skipped_duplicates?: number | null
          rows_total?: number | null
          rows_updated?: number | null
          target_table?: string | null
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          file_hash?: string | null
          file_name?: string | null
          id?: string
          rows_inserted?: number | null
          rows_skipped_duplicates?: number | null
          rows_total?: number | null
          rows_updated?: number | null
          target_table?: string | null
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      zendesk_tickets: {
        Row: {
          assignee_name: string | null
          created_at: string
          derived_status: string | null
          first_reply_hrs: number | null
          flag_new: number | null
          flag_onhold: number | null
          flag_open: number | null
          flag_pending: number | null
          flag_reassigned: number | null
          flag_reopened: number | null
          flag_solved: number | null
          flag_tickets: number | null
          flag_unreplied: number | null
          flag_unsolved: number | null
          full_resolution_hrs: number | null
          id: string
          raw: Json | null
          requester_name: string | null
          satisfaction_score: number | null
          subject: string | null
          ticket_category: string | null
          ticket_category_confidence: number | null
          ticket_category_source: string | null
          ticket_id: string
        }
        Insert: {
          assignee_name?: string | null
          created_at?: string
          derived_status?: string | null
          first_reply_hrs?: number | null
          flag_new?: number | null
          flag_onhold?: number | null
          flag_open?: number | null
          flag_pending?: number | null
          flag_reassigned?: number | null
          flag_reopened?: number | null
          flag_solved?: number | null
          flag_tickets?: number | null
          flag_unreplied?: number | null
          flag_unsolved?: number | null
          full_resolution_hrs?: number | null
          id?: string
          raw?: Json | null
          requester_name?: string | null
          satisfaction_score?: number | null
          subject?: string | null
          ticket_category?: string | null
          ticket_category_confidence?: number | null
          ticket_category_source?: string | null
          ticket_id: string
        }
        Update: {
          assignee_name?: string | null
          created_at?: string
          derived_status?: string | null
          first_reply_hrs?: number | null
          flag_new?: number | null
          flag_onhold?: number | null
          flag_open?: number | null
          flag_pending?: number | null
          flag_reassigned?: number | null
          flag_reopened?: number | null
          flag_solved?: number | null
          flag_tickets?: number | null
          flag_unreplied?: number | null
          flag_unsolved?: number | null
          full_resolution_hrs?: number | null
          id?: string
          raw?: Json | null
          requester_name?: string | null
          satisfaction_score?: number | null
          subject?: string | null
          ticket_category?: string | null
          ticket_category_confidence?: number | null
          ticket_category_source?: string | null
          ticket_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_system_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "system_admin"
        | "nps_after_year"
        | "maintenance"
        | "customer_service"
        | "social_media"
        | "nps_new"
        | "delivery"
      perm_action: "view" | "create" | "edit" | "delete" | "upload" | "export"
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
      app_role: [
        "system_admin",
        "nps_after_year",
        "maintenance",
        "customer_service",
        "social_media",
        "nps_new",
        "delivery",
      ],
      perm_action: ["view", "create", "edit", "delete", "upload", "export"],
    },
  },
} as const
