export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: "12";
  };
  public: {
    Tables: {
      regulations: {
        Row: {
          id: string;
          organization_id: string | null;
          data_source_id: string | null;
          title: string;
          summary: string | null;
          jurisdiction: string;
          regulator: string;
          risk_level: string;
          category: string | null;
          effective_date: string | null;
          published_date: string;
          source_url: string | null;
          is_read: boolean | null;
          manual_review_required: boolean | null;
          ingested_at: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          data_source_id?: string | null;
          title: string;
          summary?: string | null;
          jurisdiction: string;
          regulator: string;
          risk_level: string;
          category?: string | null;
          effective_date?: string | null;
          published_date?: string;
          source_url?: string | null;
          is_read?: boolean | null;
          manual_review_required?: boolean | null;
          ingested_at?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          data_source_id?: string | null;
          title?: string;
          summary?: string | null;
          jurisdiction?: string;
          regulator?: string;
          risk_level?: string;
          category?: string | null;
          effective_date?: string | null;
          published_date?: string;
          source_url?: string | null;
          is_read?: boolean | null;
          manual_review_required?: boolean | null;
          ingested_at?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      compliance_tasks: {
        Row: {
          id: string;
          organization_id: string | null;
          regulation_id: string | null;
          title: string;
          description: string | null;
          assigned_to: string | null;
          status: string | null;
          due_date: string | null;
          priority: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          regulation_id?: string | null;
          title: string;
          description?: string | null;
          assigned_to?: string | null;
          status?: string | null;
          due_date?: string | null;
          priority?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          regulation_id?: string | null;
          title?: string;
          description?: string | null;
          assigned_to?: string | null;
          status?: string | null;
          due_date?: string | null;
          priority?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      alerts: {
        Row: {
          id: string;
          organization_id: string | null;
          regulation_id: string | null;
          title: string;
          message: string | null;
          is_read: boolean | null;
          severity: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          regulation_id?: string | null;
          title: string;
          message?: string | null;
          is_read?: boolean | null;
          severity?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          regulation_id?: string | null;
          title?: string;
          message?: string | null;
          is_read?: boolean | null;
          severity?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      policies: {
        Row: {
          id: string;
          organization_id: string | null;
          title: string;
          content: string | null;
          version: number | null;
          status: string | null;
          last_updated: string | null;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          title: string;
          content?: string | null;
          version?: number | null;
          status?: string | null;
          last_updated?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          title?: string;
          content?: string | null;
          version?: number | null;
          status?: string | null;
          last_updated?: string | null;
        };
        Relationships: [];
      };
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          plan: string | null;
          jurisdictions: string[] | null;
          sectors: string[] | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          plan?: string | null;
          jurisdictions?: string[] | null;
          sectors?: string[] | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          plan?: string | null;
          jurisdictions?: string[] | null;
          sectors?: string[] | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      organization_members: {
        Row: {
          id: string;
          organization_id: string | null;
          user_id: string | null;
          role: string;
          department: string | null;
          business_unit: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          user_id?: string | null;
          role: string;
          department?: string | null;
          business_unit?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          user_id?: string | null;
          role?: string;
          department?: string | null;
          business_unit?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      business_units: {
        Row: {
          id: string;
          organization_id: string | null;
          name: string;
          description: string | null;
          head_user_id: string | null;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          name: string;
          description?: string | null;
          head_user_id?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          name?: string;
          description?: string | null;
          head_user_id?: string | null;
        };
        Relationships: [];
      };
      regulatory_obligations: {
        Row: {
          id: string;
          regulation_id: string | null;
          obligation_text: string;
          obligation_type: string | null;
          deadline_type: string | null;
          affected_functions: string[] | null;
          extracted_by_ai: boolean | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          regulation_id?: string | null;
          obligation_text: string;
          obligation_type?: string | null;
          deadline_type?: string | null;
          affected_functions?: string[] | null;
          extracted_by_ai?: boolean | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          regulation_id?: string | null;
          obligation_text?: string;
          obligation_type?: string | null;
          deadline_type?: string | null;
          affected_functions?: string[] | null;
          extracted_by_ai?: boolean | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      regulation_mappings: {
        Row: {
          id: string;
          regulation_id: string | null;
          business_unit_id: string | null;
          organization_id: string | null;
          relevance_score: number | null;
          mapped_by: string | null;
          notes: string | null;
        };
        Insert: {
          id?: string;
          regulation_id?: string | null;
          business_unit_id?: string | null;
          organization_id?: string | null;
          relevance_score?: number | null;
          mapped_by?: string | null;
          notes?: string | null;
        };
        Update: {
          id?: string;
          regulation_id?: string | null;
          business_unit_id?: string | null;
          organization_id?: string | null;
          relevance_score?: number | null;
          mapped_by?: string | null;
          notes?: string | null;
        };
        Relationships: [];
      };
      compliance_evidence: {
        Row: {
          id: string;
          task_id: string | null;
          organization_id: string | null;
          uploaded_by: string | null;
          file_name: string | null;
          file_url: string | null;
          evidence_type: string | null;
          notes: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          task_id?: string | null;
          organization_id?: string | null;
          uploaded_by?: string | null;
          file_name?: string | null;
          file_url?: string | null;
          evidence_type?: string | null;
          notes?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          task_id?: string | null;
          organization_id?: string | null;
          uploaded_by?: string | null;
          file_name?: string | null;
          file_url?: string | null;
          evidence_type?: string | null;
          notes?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      attestations: {
        Row: {
          id: string;
          task_id: string | null;
          organization_id: string | null;
          attested_by: string | null;
          attestation_statement: string;
          attested_at: string | null;
          digital_signature: string | null;
        };
        Insert: {
          id?: string;
          task_id?: string | null;
          organization_id?: string | null;
          attested_by?: string | null;
          attestation_statement: string;
          attested_at?: string | null;
          digital_signature?: string | null;
        };
        Update: {
          id?: string;
          task_id?: string | null;
          organization_id?: string | null;
          attested_by?: string | null;
          attestation_statement?: string | null;
          attested_at?: string | null;
          digital_signature?: string | null;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          organization_id: string | null;
          user_id: string | null;
          action: string;
          entity_type: string | null;
          entity_id: string | null;
          metadata: Json | null;
          ip_address: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          user_id?: string | null;
          action: string;
          entity_type?: string | null;
          entity_id?: string | null;
          metadata?: Json | null;
          ip_address?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          user_id?: string | null;
          action?: string;
          entity_type?: string | null;
          entity_id?: string | null;
          metadata?: Json | null;
          ip_address?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      data_sources: {
        Row: {
          id: string;
          name: string;
          jurisdiction: string;
          source_type: string;
          url: string;
          last_fetched_at: string | null;
          fetch_interval_hours: number | null;
          is_active: boolean | null;
          items_fetched_total: number | null;
        };
        Insert: {
          id?: string;
          name: string;
          jurisdiction: string;
          source_type: string;
          url: string;
          last_fetched_at?: string | null;
          fetch_interval_hours?: number | null;
          is_active?: boolean | null;
          items_fetched_total?: number | null;
        };
        Update: {
          id?: string;
          name?: string;
          jurisdiction?: string;
          source_type?: string;
          url?: string;
          last_fetched_at?: string | null;
          fetch_interval_hours?: number | null;
          is_active?: boolean | null;
          items_fetched_total?: number | null;
        };
        Relationships: [];
      };
      regulation_cross_references: {
        Row: {
          id: string;
          regulation_id_a: string | null;
          regulation_id_b: string | null;
          relationship_type: string | null;
          similarity_score: number | null;
          ai_explanation: string | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          regulation_id_a?: string | null;
          regulation_id_b?: string | null;
          relationship_type?: string | null;
          similarity_score?: number | null;
          ai_explanation?: string | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          regulation_id_a?: string | null;
          regulation_id_b?: string | null;
          relationship_type?: string | null;
          similarity_score?: number | null;
          ai_explanation?: string | null;
          created_at?: string | null;
        };
        Relationships: [];
      };
      organization_notification_settings: {
        Row: {
          id: string;
          organization_id: string | null;
          daily_digest_enabled: boolean | null;
          daily_digest_time: string | null;
          urgent_alerts_enabled: boolean | null;
          task_reminders_enabled: boolean | null;
          task_reminder_days: number | null;
          slack_webhook_url: string | null;
          slack_channel_scope: string | null;
          in_app_enabled: boolean | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          daily_digest_enabled?: boolean | null;
          daily_digest_time?: string | null;
          urgent_alerts_enabled?: boolean | null;
          task_reminders_enabled?: boolean | null;
          task_reminder_days?: number | null;
          slack_webhook_url?: string | null;
          slack_channel_scope?: string | null;
          in_app_enabled?: boolean | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          daily_digest_enabled?: boolean | null;
          daily_digest_time?: string | null;
          urgent_alerts_enabled?: boolean | null;
          task_reminders_enabled?: boolean | null;
          task_reminder_days?: number | null;
          slack_webhook_url?: string | null;
          slack_channel_scope?: string | null;
          in_app_enabled?: boolean | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [];
      };
      compliance_costs: {
        Row: {
          id: string;
          organization_id: string | null;
          regulation_id: string | null;
          cost_type: string | null;
          amount_usd: string | null;
          hours_spent: string | null;
          hourly_rate: string | null;
          description: string | null;
          recorded_by: string | null;
          recorded_at: string | null;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          regulation_id?: string | null;
          cost_type?: string | null;
          amount_usd?: string | null;
          hours_spent?: string | null;
          hourly_rate?: string | null;
          description?: string | null;
          recorded_by?: string | null;
          recorded_at?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          regulation_id?: string | null;
          cost_type?: string | null;
          amount_usd?: string | null;
          hours_spent?: string | null;
          hourly_rate?: string | null;
          description?: string | null;
          recorded_by?: string | null;
          recorded_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      compliance_cost_summary: {
        Row: {
          organization_id: string | null;
          total_cost_usd: string | null;
          total_hours: string | null;
          regulations_costed: number | null;
          month: string | null;
        };
      };
    };
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
